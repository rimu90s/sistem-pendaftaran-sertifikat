"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getQuestions, requireAdminRole } from "@/lib/data";
import { normalizePhone } from "@/lib/format";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { buildDynamicRegistrationSchema } from "@/lib/validation";

export type ActionState = {
  ok: boolean;
  message: string;
  duplicateRegistration?: boolean;
  fieldErrors?: Record<string, string[] | undefined>;
};

export async function loginAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
  });
  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Email atau password tidak sesuai. Silakan periksa kembali." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Konfigurasi Supabase belum tersedia." };

  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return { ok: false, message: "Email atau password tidak sesuai. Silakan periksa kembali." };
  }

  redirect("/admin");
}

export async function logoutAction() {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function forgotPasswordAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = String(formData.get("email") || "");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Konfigurasi Supabase belum tersedia." };
  const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/admin/reset-password`;
  await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  return {
    ok: true,
    message:
      "Jika email terdaftar sebagai admin, instruksi reset password akan dikirimkan.",
  };
}

export async function resetPasswordAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const password = String(formData.get("password") || "");
  if (password.length < 8) {
    return { ok: false, message: "Password minimal 8 karakter." };
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Konfigurasi Supabase belum tersedia." };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { ok: false, message: "Password tidak dapat diperbarui." };
  redirect("/admin/login");
}

export async function submitRegistrationAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const questions = await getQuestions();
  const answers: Record<string, string> = {};
  for (const question of questions) {
    if (question.field_type !== "schedule") {
      const answerName = `answers.${question.field_key}`;
      answers[question.field_key] =
        question.field_type === "checkbox"
          ? formData.getAll(answerName).map(String).join(", ")
          : String(formData.get(answerName) || "");
    }
  }

  const schema = buildDynamicRegistrationSchema(questions);
  const parsed = schema.safeParse({
    schedule_id: formData.get("schedule_id"),
    service_slot_id: formData.get("service_slot_id"),
    agreement: formData.get("agreement"),
    answers,
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Mohon periksa kembali data pendaftaran.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    redirect("/registration-success/JIW-260826-0021");
  }

  const answerData = parsed.data.answers as Record<string, string>;
  if (!/^\d{6}$/.test(answerData.employee_number?.trim() || "")) {
    return { ok: false, message: "Nomor pegawai wajib diisi tepat 6 digit angka." };
  }
  const normalizedPhone = normalizePhone(answerData.phone || "");
  const payload = {
    p_schedule_id: parsed.data.schedule_id,
    p_service_slot_id: parsed.data.service_slot_id,
    p_full_name: answerData.full_name?.trim(),
    p_employee_number: answerData.employee_number?.trim(),
    p_phone: normalizedPhone,
    p_answers: answerData,
    p_request_ip: null,
    p_change_existing: formData.get("change_existing") === "true",
  };

  const { data, error } = await supabase.rpc("submit_public_registration", payload);
  if (error) {
    if (error.message.includes("already_registered_change_available")) {
      return {
        ok: false,
        duplicateRegistration: true,
        message:
          "Nomor pegawai ini sudah pernah mendaftar. Apakah Anda ingin mengubah jadwal pengambilan ke tanggal dan sesi yang baru dipilih?",
      };
    }
    const message = friendlyRegistrationError(error.message);
    return { ok: false, message };
  }

  redirect(`/registration-success/${encodeURIComponent(String(data))}`);
}

export async function updateRegistrationStatusAction(formData: FormData) {
  await requireAdminRole();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");
  const supabase = createSupabaseAdminClient();
  if (!supabase) redirectWithAdminToast(`/admin/registrations/${id}`, "error", "Konfigurasi Supabase belum tersedia.");
  if (!id || !status) redirectWithAdminToast("/admin/registrations", "error", "Data status tidak lengkap.");
  const { error } = await supabase.from("registrations").update({ status }).eq("id", id).is("deleted_at", null);
  revalidatePath("/admin/registrations");
  revalidatePath(`/admin/registrations/${id}`);
  if (error) redirectWithAdminToast(`/admin/registrations/${id}`, "error", "Status tidak dapat disimpan.");
  redirectWithAdminToast(`/admin/registrations/${id}`, "notice", "Status pendaftaran berhasil disimpan.");
}

export async function deleteRegistrationAction(formData: FormData) {
  await requireAdminRole();
  const id = String(formData.get("id") || "");
  const redirectTo = safeAdminRedirect(String(formData.get("redirect_to") || "/admin/registrations"));
  const supabase = createSupabaseAdminClient();
  if (!supabase) redirectWithAdminToast(redirectTo, "error", "Konfigurasi Supabase belum tersedia.");
  if (!id) redirectWithAdminToast(redirectTo, "error", "Data pendaftaran tidak ditemukan.");

  const { error } = await supabase
    .from("registrations")
    .update({ status: "CANCELLED", deleted_at: new Date().toISOString() })
    .eq("id", id)
    .is("deleted_at", null);

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/registrations");
  revalidatePath(`/admin/registrations/${id}`);
  if (error) redirectWithAdminToast(redirectTo, "error", "Data tes tidak dapat dihapus.");
  redirectWithAdminToast(redirectTo, "notice", "Data tes berhasil dihapus dari dashboard dan daftar pendaftaran.");
}

export async function upsertSettingAction(formData: FormData) {
  await requireAdminRole();
  const supabase = createSupabaseAdminClient();
  if (!supabase) redirectWithAdminToast("/admin/settings", "error", "Konfigurasi Supabase belum tersedia.");
  const keys = Array.from(new Set(Array.from(formData.keys()).filter((key) => key.startsWith("setting."))));
  for (const key of keys) {
    const settingKey = key.replace("setting.", "");
    const { error } = await supabase
      .from("app_settings")
      .update({ value: normalizeSettingValue(settingKey, formData), updated_at: new Date().toISOString() })
      .eq("key", settingKey);
    if (error) redirectWithAdminToast("/admin/settings", "error", `Pengaturan ${settingKey} tidak dapat disimpan.`);
  }
  revalidatePath("/");
  revalidatePath("/admin/settings");
  redirectWithAdminToast("/admin/settings", "notice", "Pengaturan berhasil disimpan.");
}

export async function generateScheduleRangeAction(formData: FormData) {
  await requireAdminRole();
  const supabase = createSupabaseAdminClient();
  if (!supabase) redirectWithAdminToast("/admin/schedules", "error", "Konfigurasi Supabase belum tersedia.");

  const startDate = String(formData.get("start_date") || "");
  const endDate = String(formData.get("end_date") || "");
  const weekdays = formData.getAll("weekdays").map(Number);
  const overwriteExisting = formData.get("overwrite_existing") === "on";
  const status = String(formData.get("status") || "ACTIVE");
  const notes = String(formData.get("notes") || "");
  const morningStart = String(formData.get("morning_start_time") || "09:00");
  const morningEnd = String(formData.get("morning_end_time") || "12:00");
  const afternoonStart = String(formData.get("afternoon_start_time") || "13:00");
  const afternoonEnd = String(formData.get("afternoon_end_time") || "15:00");
  const morningQuota = Number(formData.get("morning_quota") || 15);
  const afternoonQuota = Number(formData.get("afternoon_quota") || 10);

  if (!startDate || !endDate || startDate > endDate || weekdays.length === 0) {
    redirectWithAdminToast("/admin/schedules", "error", "Rentang tanggal dan hari pelayanan wajib diisi dengan benar.");
  }

  const dates = enumerateDates(startDate, endDate).filter((date) => weekdays.includes(date.getDay()));
  let createdOrUpdated = 0;
  for (const date of dates) {
    const scheduleDate = date.toISOString().slice(0, 10);
    const { data: existing } = await supabase
      .from("schedules")
      .select("id")
      .eq("schedule_date", scheduleDate)
      .maybeSingle();

    let scheduleId = existing?.id as string | undefined;
    if (scheduleId && overwriteExisting) {
      const { error } = await supabase
        .from("schedules")
        .update({ status, notes, is_manual_override: true })
        .eq("id", scheduleId);
      if (error) redirectWithAdminToast("/admin/schedules", "error", "Sebagian jadwal tidak dapat diperbarui.");
      createdOrUpdated += 1;
    }

    if (!scheduleId) {
      const { data, error } = await supabase
        .from("schedules")
        .insert({
          schedule_date: scheduleDate,
          status,
          notes,
          is_manual_override: false,
        })
        .select("id")
        .single();
      if (error) redirectWithAdminToast("/admin/schedules", "error", "Sebagian jadwal tidak dapat dibuat.");
      scheduleId = data?.id;
      createdOrUpdated += 1;
    }

    if (scheduleId && (!existing || overwriteExisting)) {
      const { error } = await supabase.from("service_slots").upsert(
        [
          {
            schedule_id: scheduleId,
            slot_code: "MORNING",
            label: "Pagi",
            start_time: morningStart,
            end_time: morningEnd,
            quota: morningQuota,
            is_active: true,
          },
          {
            schedule_id: scheduleId,
            slot_code: "AFTERNOON",
            label: "Siang",
            start_time: afternoonStart,
            end_time: afternoonEnd,
            quota: afternoonQuota,
            is_active: true,
          },
        ],
        { onConflict: "schedule_id,slot_code" },
      );
      if (error) redirectWithAdminToast("/admin/schedules", "error", "Slot pelayanan tidak dapat disimpan.");
    }
  }

  revalidatePath("/admin/schedules");
  revalidatePath("/");
  redirectWithAdminToast("/admin/schedules", "notice", `${createdOrUpdated} jadwal berhasil disimpan.`);
}

export async function saveScheduleAction(formData: FormData) {
  await requireAdminRole();
  const supabase = createSupabaseAdminClient();
  if (!supabase) redirectWithAdminToast("/admin/schedules", "error", "Konfigurasi Supabase belum tersedia.");
  const id = String(formData.get("id") || "");
  const schedule = {
    schedule_date: String(formData.get("schedule_date") || ""),
    status: String(formData.get("status") || "ACTIVE"),
    notes: String(formData.get("notes") || ""),
    is_manual_override: true,
  };
  if (id) {
    const { error } = await supabase.from("schedules").update(schedule).eq("id", id);
    if (error) redirectWithAdminToast("/admin/schedules", "error", "Jadwal tidak dapat diperbarui.");
  } else {
    const { data, error } = await supabase.from("schedules").insert(schedule).select("id").single();
    if (error) redirectWithAdminToast("/admin/schedules", "error", "Jadwal tidak dapat dibuat.");
    if (data?.id) {
      const { error: slotError } = await supabase.from("service_slots").insert([
        {
          schedule_id: data.id,
          slot_code: "MORNING",
          label: "Pagi",
          start_time: formData.get("morning_start_time") || "09:00",
          end_time: formData.get("morning_end_time") || "12:00",
          quota: Number(formData.get("morning_quota") || 15),
        },
        {
          schedule_id: data.id,
          slot_code: "AFTERNOON",
          label: "Siang",
          start_time: formData.get("afternoon_start_time") || "13:00",
          end_time: formData.get("afternoon_end_time") || "15:00",
          quota: Number(formData.get("afternoon_quota") || 10),
        },
      ]);
      if (slotError) redirectWithAdminToast("/admin/schedules", "error", "Slot jadwal tidak dapat dibuat.");
    }
  }
  revalidatePath("/admin/schedules");
  revalidatePath("/");
  redirectWithAdminToast("/admin/schedules", "notice", "Jadwal berhasil disimpan.");
}

export async function saveContentItemAction(formData: FormData) {
  await requireAdminRole();
  const supabase = createSupabaseAdminClient();
  if (!supabase) redirectWithAdminToast("/admin/content", "error", "Konfigurasi Supabase belum tersedia.");
  const id = String(formData.get("id") || "");
  const parentId = String(formData.get("parent_id") || "") || null;
  const item = {
    type: String(formData.get("type") || "TERM"),
    parent_id: parentId === id ? null : parentId,
    content: String(formData.get("content") || ""),
    sort_order: Number(formData.get("sort_order") || 1),
    is_active: formData.get("is_active") === "on",
  };
  const { error } = id
    ? await supabase.from("content_items").update(item).eq("id", id)
    : await supabase.from("content_items").insert(item);
  revalidatePath("/admin/content");
  revalidatePath("/");
  if (error) redirectWithAdminToast("/admin/content", "error", "Ketentuan tidak dapat disimpan.");
  redirectWithAdminToast("/admin/content", "notice", "Ketentuan berhasil disimpan.");
}

export async function setContentItemActiveAction(formData: FormData) {
  await requireAdminRole();
  const supabase = createSupabaseAdminClient();
  if (!supabase) redirectWithAdminToast("/admin/content", "error", "Konfigurasi Supabase belum tersedia.");
  const id = String(formData.get("id") || "");
  if (!id) redirectWithAdminToast("/admin/content", "error", "Data ketentuan tidak ditemukan.");
  const { error } = await supabase
    .from("content_items")
    .update({
      is_active: formData.get("is_active") === "true",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  revalidatePath("/admin/content");
  revalidatePath("/");
  if (error) redirectWithAdminToast("/admin/content", "error", "Status ketentuan tidak dapat disimpan.");
  redirectWithAdminToast("/admin/content", "notice", "Status ketentuan berhasil disimpan.");
}

export async function saveQuestionAction(formData: FormData) {
  await requireAdminRole();
  const supabase = createSupabaseAdminClient();
  if (!supabase) redirectWithAdminToast("/admin/content?tab=questions", "error", "Konfigurasi Supabase belum tersedia.");
  const id = String(formData.get("id") || "");
  const { data: existingQuestion } = id
    ? await supabase
        .from("form_questions")
        .select("id,field_key,field_type,is_system")
        .eq("id", id)
        .maybeSingle()
    : { data: null };
  const isCriticalSystemField =
    Boolean(existingQuestion?.is_system) ||
    CRITICAL_FORM_FIELD_KEYS.includes(String(formData.get("field_key") || ""));
  const question = {
    field_key: isCriticalSystemField
      ? existingQuestion?.field_key || normalizeLegacyFieldKey(String(formData.get("field_key") || ""))
      : normalizeLegacyFieldKey(String(formData.get("field_key") || "")),
    label: String(formData.get("label") || ""),
    field_type: isCriticalSystemField
      ? existingQuestion?.field_type || normalizeFieldType(String(formData.get("field_type") || "text"))
      : normalizeFieldType(String(formData.get("field_type") || "text")),
    placeholder: String(formData.get("placeholder") || ""),
    help_text: String(formData.get("help_text") || ""),
    required: isCriticalSystemField ? true : formData.get("required") === "on",
    min_length: optionalNumber(formData.get("min_length")),
    max_length: optionalNumber(formData.get("max_length")),
    validation_type: String(formData.get("validation_type") || "none"),
    validation_pattern: String(formData.get("validation_pattern") || ""),
    validation_message: String(formData.get("validation_message") || ""),
    sort_order: Number(formData.get("sort_order") || 1),
    is_active: isCriticalSystemField ? true : formData.get("is_active") === "on",
  };
  if (question.field_key === "employee_number") {
    question.min_length = 6;
    question.max_length = 6;
    question.validation_type = "employee_number";
    question.validation_message ||= "Nomor pegawai wajib diisi tepat 6 digit angka.";
  }
  let questionId = id;
  if (id) {
    const { error } = await supabase.from("form_questions").update(question).eq("id", id);
    if (error) redirectWithAdminToast("/admin/content?tab=questions", "error", "Pertanyaan tidak dapat diperbarui.");
  } else {
    const { data, error } = await supabase.from("form_questions").insert(question).select("id").single();
    if (error) redirectWithAdminToast("/admin/content?tab=questions", "error", "Pertanyaan tidak dapat dibuat.");
    questionId = data?.id || "";
  }

  if (questionId) {
    await replaceQuestionOptions(questionId, String(question.field_type), formData);
  }
  revalidatePath("/admin/content");
  revalidatePath("/");
  redirectWithAdminToast("/admin/content?tab=questions", "notice", "Pertanyaan form berhasil disimpan.");
}

export async function setQuestionActiveAction(formData: FormData) {
  await requireAdminRole();
  const supabase = createSupabaseAdminClient();
  if (!supabase) redirectWithAdminToast("/admin/content?tab=questions", "error", "Konfigurasi Supabase belum tersedia.");
  const id = String(formData.get("id") || "");
  if (!id) redirectWithAdminToast("/admin/content?tab=questions", "error", "Data pertanyaan tidak ditemukan.");

  const { data: question } = await supabase
    .from("form_questions")
    .select("is_system,field_key")
    .eq("id", id)
    .maybeSingle();
  if (question?.is_system || CRITICAL_FORM_FIELD_KEYS.includes(String(question?.field_key || ""))) {
    revalidatePath("/admin/content");
    redirectWithAdminToast("/admin/content?tab=questions", "error", "Field sistem tidak boleh dinonaktifkan.");
  }

  const { error } = await supabase
    .from("form_questions")
    .update({
      is_active: formData.get("is_active") === "true",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  revalidatePath("/admin/content");
  revalidatePath("/");
  if (error) redirectWithAdminToast("/admin/content?tab=questions", "error", "Status pertanyaan tidak dapat disimpan.");
  redirectWithAdminToast("/admin/content?tab=questions", "notice", "Status pertanyaan berhasil disimpan.");
}

export async function createAdminUserAction(formData: FormData) {
  await requireAdminRole();
  const supabase = createSupabaseAdminClient();
  if (!supabase) redirectWithAdminToast("/admin/users", "error", "Konfigurasi Supabase belum tersedia.");
  const email = String(formData.get("email") || "");
  const fullName = String(formData.get("full_name") || "");
  const role = String(formData.get("role") || "VIEWER");
  const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/admin/reset-password`;
  const { data, error } = await supabase.auth.admin.inviteUserByEmail(email, { redirectTo });
  if (error) redirectWithAdminToast("/admin/users", "error", "Undangan admin tidak dapat dikirim.");
  if (data.user) {
    const { error: profileError } = await supabase.from("profiles").upsert({
      id: data.user.id,
      full_name: fullName,
      role,
      is_active: true,
    });
    if (profileError) redirectWithAdminToast("/admin/users", "error", "Profil admin tidak dapat disimpan.");
  }
  revalidatePath("/admin/users");
  redirectWithAdminToast("/admin/users", "notice", "Undangan admin berhasil dikirim.");
}

export async function uploadLogoAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdminRole();
  const supabase = createSupabaseAdminClient();
  if (!supabase) return { ok: false, message: "Konfigurasi Supabase belum tersedia." };

  const file = formData.get("logo");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: "Pilih file logo terlebih dahulu." };
  }

  const allowed = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
  if (!allowed.includes(file.type)) {
    return { ok: false, message: "Format logo harus PNG, JPG, WEBP, atau SVG." };
  }
  if (file.size > 2 * 1024 * 1024) {
    return { ok: false, message: "Ukuran logo maksimal 2 MB." };
  }

  const extension = file.name.split(".").pop()?.toLowerCase() || "png";
  const path = `logo-${Date.now()}.${extension}`;
  const { error } = await supabase.storage.from("branding").upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) return { ok: false, message: "Logo tidak dapat di-upload." };

  const { data } = supabase.storage.from("branding").getPublicUrl(path);
  await supabase
    .from("app_settings")
    .update({ value: data.publicUrl, updated_at: new Date().toISOString() })
    .eq("key", "logo_url");

  revalidatePath("/");
  revalidatePath("/admin/settings");
  return { ok: true, message: "Logo berhasil di-upload." };
}

function friendlyRegistrationError(message: string) {
  if (message.includes("duplicate") || message.includes("already_registered")) {
    return "Nomor pegawai tersebut sudah terdaftar. Jadwal hanya dapat diubah apabila status pendaftaran masih aktif.";
  }
  if (message.includes("slot_full")) return "Sesi yang dipilih sudah penuh. Silakan memilih sesi lain.";
  if (message.includes("daily_full")) return "Kuota tanggal yang dipilih sudah penuh.";
  if (message.includes("registration_closed")) return "Pendaftaran sudah ditutup.";
  if (message.includes("invalid_employee_number")) return "Nomor pegawai wajib diisi tepat 6 digit angka.";
  return "Terjadi kendala saat menyimpan pendaftaran. Silakan coba kembali.";
}

function redirectWithAdminToast(path: string, type: "notice" | "error", message: string): never {
  const [basePath, rawQuery = ""] = path.split("?");
  const params = new URLSearchParams(rawQuery);
  params.set(type, message);
  redirect(`${basePath}?${params.toString()}`);
}

function safeAdminRedirect(value: string) {
  if (!value.startsWith("/admin")) return "/admin/registrations";
  if (value.startsWith("//") || value.includes("://")) return "/admin/registrations";
  return value;
}

function optionalNumber(value: FormDataEntryValue | null) {
  if (value === null || value === "") return null;
  return Number(value);
}

const CRITICAL_FORM_FIELD_KEYS = ["full_name", "employee_number", "phone", "schedule"];
const FIELD_TYPES = ["text", "textarea", "tel", "email", "number", "select", "radio", "checkbox", "date", "schedule"];

function normalizeLegacyFieldKey(value: string) {
  const key = value.trim();
  const legacyMap: Record<string, string> = {
    fullName: "full_name",
    employeeNo: "employee_number",
    scheduleId: "schedule",
  };
  return legacyMap[key] || key;
}

function normalizeFieldType(value: string) {
  return FIELD_TYPES.includes(value) ? value : "text";
}

async function replaceQuestionOptions(
  questionId: string,
  fieldType: string,
  formData: FormData,
) {
  if (!["select", "radio", "checkbox"].includes(fieldType)) return;
  const supabase = createSupabaseAdminClient();
  if (!supabase) return;

  const options = String(formData.get("options_text") || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const [rawLabel, rawValue] = line.split("|").map((part) => part.trim());
      const label = rawLabel || rawValue;
      return {
        question_id: questionId,
        label,
        value: rawValue || slugifyOptionValue(label),
        sort_order: index + 1,
        is_active: true,
      };
    });

  await supabase.from("form_question_options").delete().eq("question_id", questionId);
  if (options.length > 0) {
    await supabase.from("form_question_options").insert(options);
  }
}

function slugifyOptionValue(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function normalizeSettingValue(settingKey: string, formData: FormData) {
  if (settingKey === "service_weekdays") {
    return formData.getAll("setting.service_weekdays").map(Number);
  }

  if (["show_remaining_quota", "show_service_hours", "show_terms"].includes(settingKey)) {
    return formData.getAll(`setting.${settingKey}`).includes("true");
  }

  const raw = String(formData.get(`setting.${settingKey}`) || "");
  if (
    [
      "daily_quota",
      "morning_quota",
      "afternoon_quota",
      "near_full_threshold_percent",
    ].includes(settingKey)
  ) {
    return Number(raw);
  }

  if (["registration_open_at", "registration_close_at"].includes(settingKey) && raw) {
    return raw.includes("+") || raw.endsWith("Z") ? raw : `${raw}:00+07:00`;
  }

  return raw;
}

function enumerateDates(startDate: string, endDate: string) {
  const [startYear, startMonth, startDay] = startDate.split("-").map(Number);
  const [endYear, endMonth, endDay] = endDate.split("-").map(Number);
  const cursor = new Date(Date.UTC(startYear, startMonth - 1, startDay));
  const end = new Date(Date.UTC(endYear, endMonth - 1, endDay));
  const dates: Date[] = [];

  while (cursor <= end) {
    dates.push(new Date(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return dates;
}
