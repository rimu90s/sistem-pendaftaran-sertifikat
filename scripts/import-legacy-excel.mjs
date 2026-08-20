#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import readXlsxFile from "read-excel-file/node";
import { createClient } from "@supabase/supabase-js";

const DEFAULT_FILE = "C:\\Users\\rimu9\\Downloads\\DB - Sistem Pendaftaran Sertifikat.xlsx";
const ROOT = process.cwd();
const USER_ARGS = process.argv.slice(2);
const APPLY = USER_ARGS.includes("--apply");
const IMPORT_AUDIT = USER_ARGS.includes("--audit-log");
const FILE_ARG = USER_ARGS.find((arg) => !arg.startsWith("--"));
const FILE_PATH = path.resolve(FILE_ARG || DEFAULT_FILE);

loadLocalEnv();

const LEGACY_FIELD_KEYS = {
  fullName: "full_name",
  employeeNo: "employee_number",
  scheduleId: "schedule",
};

const SETTING_KEYS = {
  COMPANY_NAME: "company_name",
  COMPANY_LOGO_URL: "logo_url",
  DEPARTMENT_NAME: "unit_name",
  PUBLIC_TITLE: "public_title",
  PUBLIC_SUBTITLE: "public_subtitle",
  REGISTRATION_OPEN_AT: "registration_open_at",
  REGISTRATION_CLOSE_AT: "registration_close_at",
  DEFAULT_QUOTA: "daily_quota",
  MORNING_START: "morning_start_time",
  MORNING_END: "morning_end_time",
  AFTERNOON_START: "afternoon_start_time",
  AFTERNOON_END: "afternoon_end_time",
  REGISTRATION_PREFIX: "registration_code_prefix",
  SYSTEM_NAME: "system_name",
  FORM_TITLE: "form_title",
  FORM_INTRO: "form_intro",
  SUBMIT_BUTTON_TEXT: "submit_button_text",
  DECLARATION_TEXT: "agreement_text",
  PICKUP_START_DATE: "pickup_start_date",
  PICKUP_END_DATE: "pickup_end_date",
  SERVICE_DAYS: "service_weekdays",
  SHOW_REMAINING_SLOTS: "show_remaining_quota",
  CLOSED_TITLE: "closed_title",
  CLOSED_MESSAGE: "closed_message",
  CONTACT_TEXT: "closed_contact",
  SUCCESS_TITLE: "success_title",
  SUCCESS_MESSAGE: "success_message",
  SUCCESS_INSTRUCTION: "success_instruction",
  BACK_BUTTON_TEXT: "success_button_text",
  FOOTER_TEXT: "public_footer",
  MORNING_QUOTA: "morning_quota",
  AFTERNOON_QUOTA: "afternoon_quota",
};

const STATUS_MAP = {
  Terdaftar: "REGISTERED",
  Selesai: "COMPLETED",
  Dibatalkan: "CANCELLED",
  "Tidak Hadir": "NO_SHOW",
  REGISTERED: "REGISTERED",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  NO_SHOW: "NO_SHOW",
};

main().catch((error) => {
  console.error("Import gagal:", error.message);
  process.exit(1);
});

async function main() {
  if (!fs.existsSync(FILE_PATH)) {
    throw new Error(`File Excel tidak ditemukan: ${FILE_PATH}`);
  }

  const workbook = await readXlsxFile(FILE_PATH);
  const sheets = Object.fromEntries(
    workbook.map((sheet) => [sheet.sheet.toUpperCase(), rowsToObjects(sheet.data)]),
  );

  const settings = sheets.SETTINGS || [];
  const schedules = sheets.SCHEDULES || [];
  const registrations = sheets.REGISTRATIONS || [];
  const contents = sheets.CONTENT || [];
  const questions = sheets.QUESTIONS || [];
  const auditLogs = sheets.AUDIT_LOG || [];
  const admins = sheets.ADMINS || [];

  console.log("Legacy Excel:", FILE_PATH);
  console.log(APPLY ? "Mode: APPLY ke Supabase" : "Mode: DRY-RUN, tidak mengubah Supabase");
  console.table({
    settings: settings.length,
    schedules: schedules.length,
    registrations: registrations.length,
    content: contents.length,
    questions: questions.length,
    audit_log: auditLogs.length,
    admins_ignored: admins.length,
  });

  const mappedRegistrations = mapRegistrations(registrations);
  const validRegistrations = validateRegistrations(mappedRegistrations);
  const dedupedRegistrations = dedupeRegistrations(validRegistrations.valid);
  const plans = {
    settings: mapSettings(settings),
    schedules: mapSchedules(schedules, settings),
    content: mapContent(contents),
    questions: mapQuestions(questions),
    registrations: dedupedRegistrations.unique,
    invalidRegistrations: validRegistrations.invalid,
    duplicateRegistrations: dedupedRegistrations.duplicates,
    auditLogs: mapAuditLogs(auditLogs),
  };

  printPreview(plans);

  if (!APPLY) {
    console.log("\nDry-run selesai. Jalankan ulang dengan --apply setelah preview sudah sesuai.");
    return;
  }

  const supabase = makeSupabaseClient();
  await importSettings(supabase, plans.settings);
  const scheduleMap = await importSchedulesAndSlots(supabase, plans.schedules);
  const questionMap = await importQuestions(supabase, plans.questions);
  await importContent(supabase, plans.content);
  await importRegistrations(supabase, plans.registrations, scheduleMap, questionMap);
  if (IMPORT_AUDIT) {
    await importAuditLogs(supabase, plans.auditLogs);
  }

  console.log("\nImport selesai.");
  console.log("Catatan: admin lama tidak diimpor. Buat ulang admin melalui Supabase Auth/admin invite.");
}

function rowsToObjects(rows) {
  const [headers = [], ...body] = rows;
  return body
    .filter((row) => row.some((value) => value !== null && value !== undefined && value !== ""))
    .map((row) =>
      Object.fromEntries(headers.map((header, index) => [String(header || "").trim(), row[index] ?? null])),
    );
}

function mapSettings(rows) {
  return rows
    .map((row) => {
      const legacyKey = String(row.Key || "").trim();
      const key = SETTING_KEYS[legacyKey];
      if (!key) return null;
      return { key, value: normalizeSettingValue(key, row.Value) };
    })
    .filter(Boolean);
}

function mapSchedules(rows, settingsRows) {
  const settings = Object.fromEntries(settingsRows.map((row) => [String(row.Key || ""), row.Value]));
  const defaultMorningQuota = toInteger(settings.MORNING_QUOTA, 15);
  const defaultAfternoonQuota = toInteger(settings.AFTERNOON_QUOTA, 10);
  return rows
    .map((row) => {
      const scheduleDate = toDateString(row.Date);
      if (!scheduleDate) return null;
      return {
        legacy_id: stringOrNull(row.ScheduleID),
        schedule_date: scheduleDate,
        status: normalizeScheduleStatus(row.Status),
        notes: stringOrNull(row.Note),
        is_manual_override: true,
        slots: [
          {
            slot_code: "MORNING",
            label: "Pagi",
            start_time: toTimeString(row.MorningStart) || "09:00",
            end_time: toTimeString(row.MorningEnd) || "12:00",
            quota: toInteger(row.MorningQuota, defaultMorningQuota),
            is_active: true,
          },
          {
            slot_code: "AFTERNOON",
            label: "Siang",
            start_time: toTimeString(row.AfternoonStart) || "13:00",
            end_time: toTimeString(row.AfternoonEnd) || "15:00",
            quota: toInteger(row.AfternoonQuota, defaultAfternoonQuota),
            is_active: true,
          },
        ],
      };
    })
    .filter(Boolean);
}

function mapContent(rows) {
  const idMap = new Map();
  rows.forEach((row) => idMap.set(String(row.ContentID || ""), crypto.randomUUID()));
  return rows.map((row) => ({
    id: idMap.get(String(row.ContentID || "")),
    legacy_id: String(row.ContentID || ""),
    type: "TERM",
    parent_id: row.ParentID ? idMap.get(String(row.ParentID)) || null : null,
    content: String(row.ContentText || "").trim(),
    sort_order: toInteger(row.SortOrder, 1),
    is_active: toBoolean(row.Active, true),
  })).filter((row) => row.content);
}

function mapQuestions(rows) {
  return rows.map((row) => {
    const fieldKey = normalizeFieldKey(row.FieldKey);
    const fieldType = normalizeFieldType(row.Type);
    return {
      legacy_id: stringOrNull(row.QuestionID),
      field_key: fieldKey,
      label: String(row.Label || "").trim(),
      field_type: fieldType,
      placeholder: stringOrNull(row.Placeholder),
      help_text: stringOrNull(row.HelpText),
      required: toBoolean(row.Required, false) || ["full_name", "employee_number", "phone", "schedule"].includes(fieldKey),
      min_length: fieldKey === "employee_number" ? 6 : nullableInteger(row.MinLength),
      max_length: fieldKey === "employee_number" ? 6 : nullableInteger(row.MaxLength),
      validation_type: normalizeValidationType(row.ValidationType, fieldKey),
      validation_pattern: stringOrNull(row.Pattern),
      validation_message: stringOrNull(row.ErrorMessage),
      sort_order: toInteger(row.SortOrder, 1),
      is_active: toBoolean(row.Active, true),
      is_system: ["full_name", "employee_number", "phone", "schedule"].includes(fieldKey),
      options: parseOptions(row.OptionsJSON),
    };
  }).filter((row) => row.field_key && row.label);
}

function mapRegistrations(rows) {
  return rows.map((row) => {
    const answers = parseJson(row.AnswersJSON) || {};
    const fullName = stringOrNull(row.FullName) || answers.fullName || answers.full_name || "";
    const employeeNumber = normalizeIdentifier(row.EmployeeNo || answers.employeeNo || answers.employee_number);
    const phone = normalizeIdentifier(row.Phone || answers.phone);
    const slot = normalizeSlot(row.ServiceSlot || answers.serviceSlot);
    return {
      legacy_schedule_id: stringOrNull(row.ScheduleID || answers.scheduleId),
      registration_code: String(row.RegistrationNo || "").trim(),
      full_name: String(fullName || "").trim(),
      employee_number: employeeNumber,
      phone,
      pickup_date: toDateString(row.PickupDate),
      status: STATUS_MAP[String(row.Status || "").trim()] || "REGISTERED",
      registered_at: toTimestamp(row.CreatedAt),
      updated_at: toTimestamp(row.UpdatedAt),
      cancelled_at: toTimestamp(row.CancelledAt),
      slot_code: slot,
      answers: normalizeAnswerKeys({
        ...answers,
        fullName,
        employeeNo: employeeNumber,
        phone,
      }),
    };
  }).filter((row) => row.registration_code && row.full_name && row.employee_number && row.pickup_date);
}

function mapAuditLogs(rows) {
  return rows.map((row) => ({
    actor_email: String(row.Actor || "legacy-import").trim(),
    action: String(row.Action || "LEGACY").trim(),
    entity_type: String(row.Entity || "legacy").trim(),
    entity_id: stringOrNull(row.EntityID),
    new_value: parseJson(row.DetailJSON) || {},
    created_at: toTimestamp(row.Timestamp) || new Date().toISOString(),
  }));
}

async function importSettings(supabase, settings) {
  for (const setting of settings) {
    await throwOnError(
      supabase
        .from("app_settings")
        .update({ value: setting.value, updated_at: new Date().toISOString() })
        .eq("key", setting.key),
      `setting ${setting.key}`,
    );
  }
}

async function importSchedulesAndSlots(supabase, schedules) {
  const scheduleMap = new Map();
  for (const schedule of schedules) {
    const { data } = await throwOnError(
      supabase
        .from("schedules")
        .upsert(
          {
            schedule_date: schedule.schedule_date,
            status: schedule.status,
            notes: schedule.notes,
            is_manual_override: schedule.is_manual_override,
          },
          { onConflict: "schedule_date" },
        )
        .select("id,schedule_date")
        .single(),
      `schedule ${schedule.schedule_date}`,
    );
    scheduleMap.set(schedule.schedule_date, data.id);
    if (schedule.legacy_id) scheduleMap.set(schedule.legacy_id, data.id);

    await throwOnError(
      supabase.from("service_slots").upsert(
        schedule.slots.map((slot) => ({ ...slot, schedule_id: data.id })),
        { onConflict: "schedule_id,slot_code" },
      ),
      `slots ${schedule.schedule_date}`,
    );
  }

  const { data: slots } = await throwOnError(
    supabase.from("service_slots").select("id,schedule_id,slot_code"),
    "slot lookup",
  );
  const byScheduleAndSlot = new Map(slots.map((slot) => [`${slot.schedule_id}:${slot.slot_code}`, slot.id]));
  return { scheduleMap, byScheduleAndSlot };
}

async function importQuestions(supabase, questions) {
  const questionMap = new Map();
  for (const question of questions) {
    const { options, legacy_id, ...payload } = question;
    const { data } = await throwOnError(
      supabase
        .from("form_questions")
        .upsert(payload, { onConflict: "field_key" })
        .select("id,field_key")
        .single(),
      `question ${question.field_key}`,
    );
    questionMap.set(question.field_key, data.id);
    if (legacy_id) questionMap.set(legacy_id, data.id);

    await throwOnError(
      supabase.from("form_question_options").delete().eq("question_id", data.id),
      `delete options ${question.field_key}`,
    );
    if (options.length > 0) {
      await throwOnError(
        supabase.from("form_question_options").insert(options.map((option) => ({ ...option, question_id: data.id }))),
        `options ${question.field_key}`,
      );
    }
  }
  return questionMap;
}

async function importContent(supabase, content) {
  if (content.length === 0) return;
  await throwOnError(supabase.from("content_items").delete().eq("type", "TERM"), "replace content");
  await throwOnError(
    supabase.from("content_items").insert(
      content.map((item) => {
        const row = { ...item };
        delete row.legacy_id;
        return row;
      }),
    ),
    "insert content",
  );
}

async function importRegistrations(supabase, registrations, scheduleLookup, questionMap) {
  for (const registration of registrations) {
    const scheduleId =
      scheduleLookup.scheduleMap.get(registration.legacy_schedule_id) ||
      scheduleLookup.scheduleMap.get(registration.pickup_date);
    if (!scheduleId) {
      console.warn(`Lewati ${registration.registration_code}: jadwal tidak ditemukan.`);
      continue;
    }
    const serviceSlotId = scheduleLookup.byScheduleAndSlot.get(`${scheduleId}:${registration.slot_code}`);
    if (!serviceSlotId) {
      console.warn(`Lewati ${registration.registration_code}: slot ${registration.slot_code} tidak ditemukan.`);
      continue;
    }

    const payload = {
      registration_code: registration.registration_code,
      employee_number: registration.employee_number,
      full_name: registration.full_name,
      phone: registration.phone,
      schedule_id: scheduleId,
      service_slot_id: serviceSlotId,
      status: registration.status,
      registered_at: registration.registered_at || new Date().toISOString(),
      updated_at: registration.updated_at || registration.registered_at || new Date().toISOString(),
    };
    const { data } = await throwOnError(
      supabase
        .from("registrations")
        .upsert(payload, { onConflict: "employee_number" })
        .select("id")
        .single(),
      `registration ${registration.registration_code}`,
    );

    await throwOnError(
      supabase.from("registration_answers").delete().eq("registration_id", data.id),
      `delete answers ${registration.registration_code}`,
    );
    const answers = Object.entries(registration.answers)
      .filter(([key]) => key !== "schedule")
      .map(([key, value]) => ({
        registration_id: data.id,
        question_id: questionMap.get(key) || null,
        field_key: key,
        answer_value: value === undefined || value === null ? null : value,
      }));
    if (answers.length > 0) {
      await throwOnError(supabase.from("registration_answers").insert(answers), `answers ${registration.registration_code}`);
    }
  }
}

async function importAuditLogs(supabase, logs) {
  if (logs.length === 0) return;
  await throwOnError(supabase.from("audit_logs").insert(logs), "audit logs");
}

function printPreview(plans) {
  console.log("\nPreview setting:", plans.settings.slice(0, 8));
  console.log("Registrasi siap import:", plans.registrations.length);
  if (plans.invalidRegistrations.length > 0) {
    console.warn("Registrasi tidak valid yang akan dilewati:", plans.invalidRegistrations);
  }
  if (plans.duplicateRegistrations.length > 0) {
    console.warn("Duplikat nomor pegawai yang akan dilewati:", plans.duplicateRegistrations);
  }
  console.log("Preview jadwal:", plans.schedules.slice(0, 3).map((row) => ({
    date: row.schedule_date,
    status: row.status,
    morning: row.slots[0].quota,
    afternoon: row.slots[1].quota,
  })));
  console.log("Preview registrasi:", plans.registrations.slice(0, 5).map((row) => ({
    code: row.registration_code,
    employee: row.employee_number,
    date: row.pickup_date,
    slot: row.slot_code,
  })));
}

function validateRegistrations(registrations) {
  const valid = [];
  const invalid = [];
  for (const registration of registrations) {
    if (!/^\d{6}$/.test(registration.employee_number)) {
      invalid.push({
        employee_number: registration.employee_number,
        skipped_code: registration.registration_code,
        reason: "Nomor pegawai harus tepat 6 digit angka",
      });
      continue;
    }
    valid.push(registration);
  }
  return { valid, invalid };
}

function dedupeRegistrations(registrations) {
  const seen = new Set();
  const unique = [];
  const duplicates = [];
  for (const registration of registrations) {
    const key = registration.employee_number;
    if (seen.has(key)) {
      duplicates.push({
        employee_number: key,
        skipped_code: registration.registration_code,
        skipped_date: registration.pickup_date,
      });
      continue;
    }
    seen.add(key);
    unique.push(registration);
  }
  return { unique, duplicates };
}

function makeSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SECRET_KEY wajib ada di .env.local atau environment.");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function throwOnError(query, label) {
  const result = await query;
  if (result.error) throw new Error(`${label}: ${result.error.message}`);
  return result;
}

function normalizeSettingValue(key, value) {
  if (key === "service_weekdays") {
    return String(value || "1,2,3,4,5").split(",").map((item) => Number(item.trim())).filter(Number.isFinite);
  }
  if (["daily_quota", "morning_quota", "afternoon_quota", "near_full_threshold_percent"].includes(key)) {
    return toInteger(value, 0);
  }
  if (["show_remaining_quota", "show_service_hours", "show_terms"].includes(key)) {
    return toBoolean(value, true);
  }
  if (key.endsWith("_date")) return toDateString(value);
  return value === null || value === undefined ? "" : String(value);
}

function normalizeFieldKey(value) {
  const raw = String(value || "").trim();
  return LEGACY_FIELD_KEYS[raw] || raw.replace(/[A-Z]/g, (char) => `_${char.toLowerCase()}`).replace(/^_/, "");
}

function normalizeAnswerKeys(answers) {
  return Object.fromEntries(Object.entries(answers).map(([key, value]) => [normalizeFieldKey(key), value]));
}

function normalizeFieldType(value) {
  const type = String(value || "text").toLowerCase();
  return ["text", "textarea", "tel", "email", "number", "select", "radio", "checkbox", "date", "schedule"].includes(type) ? type : "text";
}

function normalizeValidationType(value, fieldKey) {
  const type = String(value || "").toLowerCase();
  if (["none", "person_name", "employee_number", "phone_id", "email", "numeric", "alphanumeric", "custom_regex"].includes(type)) return type;
  if (fieldKey === "full_name") return "person_name";
  if (fieldKey === "employee_number") return "employee_number";
  if (fieldKey === "phone") return "phone_id";
  return "none";
}

function normalizeScheduleStatus(value) {
  return String(value || "ACTIVE").toUpperCase() === "ACTIVE" ? "ACTIVE" : "INACTIVE";
}

function normalizeSlot(value) {
  const raw = String(value || "").toUpperCase();
  if (raw.includes("AFTERNOON") || raw.includes("SIANG")) return "AFTERNOON";
  return "MORNING";
}

function toBoolean(value, fallback = false) {
  if (value === true || value === false) return value;
  if (value === null || value === undefined || value === "") return fallback;
  return ["true", "1", "yes", "ya", "aktif", "active"].includes(String(value).trim().toLowerCase());
}

function toInteger(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.trunc(number) : fallback;
}

function nullableInteger(value) {
  if (value === null || value === undefined || value === "") return null;
  return toInteger(value, null);
}

function normalizeIdentifier(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return Number.isInteger(value) ? String(value) : String(Math.trunc(value));
  return String(value).trim();
}

function stringOrNull(value) {
  if (value === null || value === undefined || value === "") return null;
  return String(value).trim();
}

function toDateString(value) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const raw = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
  return null;
}

function toTimeString(value) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString().slice(11, 16);
  const raw = String(value).trim();
  return /^\d{2}:\d{2}/.test(raw) ? raw.slice(0, 5) : null;
}

function toTimestamp(value) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  const raw = String(value).trim();
  if (!raw) return null;
  return raw.includes("+") || raw.endsWith("Z") ? raw : `${raw}+07:00`;
}

function parseJson(value) {
  if (!value || typeof value !== "string") return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function parseOptions(value) {
  const parsed = parseJson(value);
  if (!Array.isArray(parsed)) return [];
  return parsed.map((option, index) => {
    const label = typeof option === "string" ? option : option.label || option.value;
    const optionValue = typeof option === "string" ? option : option.value || label;
    return {
      label: String(label),
      value: String(optionValue),
      sort_order: index + 1,
      is_active: true,
    };
  });
}

function loadLocalEnv() {
  for (const file of [".env.local", ".env"]) {
    const fullPath = path.join(ROOT, file);
    if (!fs.existsSync(fullPath)) continue;
    const lines = fs.readFileSync(fullPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)\s*$/);
      if (!match) continue;
      const [, key, rawValue] = match;
      if (process.env[key]) continue;
      process.env[key] = rawValue.replace(/^['"]|['"]$/g, "");
    }
  }
}
