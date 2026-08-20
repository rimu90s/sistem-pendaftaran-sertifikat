import { unstable_noStore as noStore } from "next/cache";
import { redirect } from "next/navigation";
import type {
  AdminRole,
  AppSettings,
  ContentItem,
  DashboardData,
  FormQuestion,
  RegistrationDetail,
  RegistrationSummary,
  ScheduleWithSlots,
} from "@/types/app";
import {
  defaultQuestions,
  defaultSettings,
  defaultTerms,
  fallbackSchedules,
} from "@/lib/constants";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { getScheduleAvailability } from "@/lib/format";

type RawSetting = { key: string; value: unknown };

export async function getSettings(): Promise<AppSettings> {
  noStore();
  const supabase = createSupabaseAdminClient();
  if (!supabase) return defaultSettings;

  const { data, error } = await supabase.from("app_settings").select("key,value");
  if (error || !data) return defaultSettings;

  return data.reduce((settings: AppSettings, row: RawSetting) => {
    return { ...settings, [row.key]: row.value };
  }, defaultSettings);
}

export async function getTerms({ includeInactive = false } = {}): Promise<ContentItem[]> {
  noStore();
  const supabase = createSupabaseAdminClient();
  if (!supabase) return defaultTerms.filter((term) => includeInactive || term.is_active);

  let query = supabase
    .from("content_items")
    .select("id,type,parent_id,title,content,sort_order,is_active")
    .eq("type", "TERM")
    .order("parent_id", { nullsFirst: true })
    .order("sort_order", { ascending: true });
  if (!includeInactive) query = query.eq("is_active", true);

  const { data, error } = await query;
  if (error || !data) return defaultTerms.filter((term) => includeInactive || term.is_active);
  return data as ContentItem[];
}

export async function getSuccessDocuments(): Promise<ContentItem[]> {
  noStore();
  const supabase = createSupabaseAdminClient();
  if (!supabase) return defaultTerms.filter((term) => term.parent_id === "term-4");

  const { data, error } = await supabase
    .from("content_items")
    .select("id,type,parent_id,title,content,sort_order,is_active")
    .eq("type", "SUCCESS_DOCUMENT")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  if (error || !data || data.length === 0) {
    return defaultTerms.filter((term) => term.parent_id === "term-4");
  }
  return data as ContentItem[];
}

export async function getQuestions({ includeInactive = false } = {}): Promise<FormQuestion[]> {
  noStore();
  const supabase = createSupabaseAdminClient();
  if (!supabase) return defaultQuestions.filter((question) => includeInactive || question.is_active);

  let query = supabase
    .from("form_questions")
    .select(
      "id,field_key,label,field_type,placeholder,help_text,required,min_length,max_length,validation_type,validation_pattern,validation_message,sort_order,is_active,is_system,form_question_options(id,question_id,label,value,sort_order,is_active)",
    )
    .order("sort_order", { ascending: true });
  if (!includeInactive) query = query.eq("is_active", true);

  const { data, error } = await query;
  if (error || !data) return defaultQuestions.filter((question) => includeInactive || question.is_active);

  return data.map((question) => ({
    ...question,
    options: (question.form_question_options || []).sort(
      (a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order,
    ),
  })) as FormQuestion[];
}

export async function getSchedules({ includeInactive = false } = {}): Promise<ScheduleWithSlots[]> {
  noStore();
  const supabase = createSupabaseAdminClient();
  if (!supabase) return fallbackSchedules.filter((schedule) => includeInactive || schedule.status === "ACTIVE");

  const { data, error } = await supabase
    .from("schedules")
    .select(
      "id,schedule_date,status,notes,is_manual_override,service_slots(id,schedule_id,slot_code,label,start_time,end_time,quota,is_active)",
    )
    .order("schedule_date", { ascending: true });
  if (error || !data) return fallbackSchedules;

  const scheduleIds = data.map((schedule) => schedule.id);
  const counts =
    scheduleIds.length === 0
      ? []
      : (
          await supabase
            .from("registrations")
            .select("schedule_id,service_slot_id,status")
            .in("schedule_id", scheduleIds)
            .in("status", ["REGISTERED", "COMPLETED", "NO_SHOW"])
            .is("deleted_at", null)
        ).data || [];

  const result = data.map((schedule) => {
    const slotCounts = new Map<string, number>();
    let registeredCount = 0;
    for (const registration of counts || []) {
      if (registration.schedule_id === schedule.id) {
        registeredCount += 1;
        slotCounts.set(
          registration.service_slot_id,
          (slotCounts.get(registration.service_slot_id) || 0) + 1,
        );
      }
    }
    const slots = (schedule.service_slots || []).map((slot) => ({
      ...slot,
      registered_count: slotCounts.get(slot.id) || 0,
    }));
    const quota = slots.reduce((sum, slot) => sum + Number(slot.quota || 0), 0);
    return {
      id: schedule.id,
      schedule_date: schedule.schedule_date,
      status: schedule.status,
      notes: schedule.notes,
      is_manual_override: schedule.is_manual_override,
      registered_count: registeredCount,
      quota,
      slots,
    } as ScheduleWithSlots;
  });

  return result.filter((schedule) => includeInactive || schedule.status === "ACTIVE");
}

export async function getRegistrationByCode(code: string): Promise<RegistrationDetail | null> {
  noStore();
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return {
      id: "demo-registration",
      registration_code: code,
      full_name: "Budi Santoso",
      employee_number: "12345",
      phone: "6281234567890",
      status: "REGISTERED",
      registered_at: "2026-08-12T14:32:00+07:00",
      schedule_id: "schedule-2026-08-26",
      service_slot_id: "slot-2026-08-26-morning",
      schedules: { schedule_date: "2026-08-26" },
      service_slots: { label: "Pagi", start_time: "09:00", end_time: "12:00" },
      registration_answers: [],
    };
  }

  const { data, error } = await supabase
    .from("registrations")
    .select(
      "*,schedules(schedule_date),service_slots(label,start_time,end_time),registration_answers(id,field_key,answer_value,form_questions(label))",
    )
    .eq("registration_code", code)
    .is("deleted_at", null)
    .maybeSingle();
  if (error || !data) return null;
  return data as RegistrationDetail;
}

export async function getRegistrations({
  search,
  status,
  date,
  limit = 10,
  page = 1,
}: {
  search?: string;
  status?: string;
  date?: string;
  limit?: number;
  page?: number;
} = {}): Promise<{ data: RegistrationSummary[]; count: number }> {
  noStore();
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    const demo = demoRegistrations();
    return { data: demo.slice((page - 1) * limit, page * limit), count: demo.length };
  }

  let query = supabase
    .from("registrations")
    .select("*,schedules(schedule_date),service_slots(label,start_time,end_time)", {
      count: "exact",
    })
    .is("deleted_at", null)
    .order("registered_at", { ascending: false })
    .range((page - 1) * limit, page * limit - 1);

  if (search) query = query.or(`full_name.ilike.%${search}%,employee_number.ilike.%${search}%`);
  if (status) query = query.eq("status", status);
  if (date) {
    const { data: schedules } = await supabase.from("schedules").select("id").eq("schedule_date", date);
    const ids = (schedules || []).map((item) => item.id);
    if (ids.length === 0) return { data: [], count: 0 };
    if (ids.length > 0) query = query.in("schedule_id", ids);
  }

  const { data, error, count } = await query;
  if (error || !data) return { data: [], count: 0 };
  return { data: data as RegistrationSummary[], count: count || 0 };
}

export async function getRegistrationById(id: string): Promise<RegistrationDetail | null> {
  noStore();
  const supabase = createSupabaseAdminClient();
  if (!supabase) return (await getRegistrationByCode("JIW-260826-0021"));

  const { data, error } = await supabase
    .from("registrations")
    .select(
      "*,schedules(schedule_date),service_slots(label,start_time,end_time),registration_answers(id,field_key,answer_value,form_questions(label))",
    )
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();
  if (error || !data) return null;
  return data as RegistrationDetail;
}

export async function getDashboardData(settingsOverride?: AppSettings): Promise<DashboardData> {
  noStore();
  const [schedules, registrations, settings] = await Promise.all([
    getSchedules({ includeInactive: true }),
    getRegistrations({ limit: 5 }),
    settingsOverride ? Promise.resolve(settingsOverride) : getSettings(),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const todayRegistrations = registrations.data.filter((registration) =>
    registration.registered_at.startsWith(today),
  ).length;

  return {
    totalRegistrations: registrations.count || registrations.data.length,
    todayRegistrations,
    availableSchedules: schedules.filter((schedule) => {
      const state = getScheduleAvailability(
        schedule.registered_count,
        schedule.quota,
        settings.near_full_threshold_percent,
        schedule.status === "ACTIVE",
      );
      return state === "available" || state === "near-full";
    }).length,
    fullSchedules: schedules.filter(
      (schedule) =>
        getScheduleAvailability(
          schedule.registered_count,
          schedule.quota,
          settings.near_full_threshold_percent,
          schedule.status === "ACTIVE",
        ) === "full",
    ).length,
    schedules: schedules.slice(0, 5),
    latestRegistrations: registrations.data,
  };
}

export async function getAdminUsers() {
  noStore();
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return [
      {
        id: "demo-admin",
        full_name: "Administrator",
        role: "ADMIN",
        is_active: true,
        created_at: "2026-08-12T00:00:00+07:00",
      },
    ];
  }
  const { data, error } = await supabase
    .from("profiles")
    .select("id,full_name,role,is_active,created_at,updated_at")
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data;
}

export async function getAuditLogs() {
  noStore();
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return [
      {
        id: "audit-demo",
        actor_email: "admin@example.com",
        action: "LOGIN",
        entity_type: "auth",
        entity_id: null,
        created_at: "2026-08-12T19:30:00+07:00",
      },
    ];
  }
  const { data, error } = await supabase
    .from("audit_logs")
    .select("id,actor_email,action,entity_type,entity_id,created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error || !data) return [];
  return data;
}

export async function getCurrentProfile(): Promise<{
  userId: string;
  email: string;
  role: AdminRole;
  fullName: string;
} | null> {
  noStore();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const admin = createSupabaseAdminClient();
  if (!admin) return null;

  const { data } = await admin
    .from("profiles")
    .select("role,full_name,is_active")
    .eq("id", user.id)
    .maybeSingle();
  if (!data || !data.is_active) return null;

  return {
    userId: user.id,
    email: user.email || "",
    role: data.role as AdminRole,
    fullName: data.full_name || user.email || "Administrator",
  };
}

export async function requireAdmin() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/admin/login");
  return profile;
}

export async function requireAdminRole() {
  const profile = await requireAdmin();
  if (profile.role !== "ADMIN") redirect("/admin?access=denied");
  return profile;
}

export function isRegistrationOpen(settings: AppSettings) {
  if (settings.registration_mode === "force_open") return true;
  if (settings.registration_mode === "force_closed") return false;
  const now = Date.now();
  return (
    now >= new Date(settings.registration_open_at).getTime() &&
    now <= new Date(settings.registration_close_at).getTime()
  );
}

function demoRegistrations(): RegistrationSummary[] {
  const rows = [
    ["JIW-260826-0021", "Budi Santoso", "12345", "6281234567890", "2026-08-26", "REGISTERED"],
    ["JIW-260824-0020", "Siti Aminah", "12346", "6281298765432", "2026-08-24", "REGISTERED"],
    ["JIW-260825-0019", "Ahmad Wijaya", "12347", "6281312345678", "2026-08-25", "COMPLETED"],
    ["JIW-260827-0018", "Rina Wulandari", "12348", "6282112345678", "2026-08-27", "CANCELLED"],
    ["JIW-260828-0017", "Dedi Setiawan", "12349", "6285612345678", "2026-08-28", "NO_SHOW"],
  ];
  return rows.map(([code, name, employee, phone, date, status], index) => ({
    id: `demo-${index}`,
    registration_code: code,
    full_name: name,
    employee_number: employee,
    phone,
    schedule_id: `schedule-${date}`,
    service_slot_id: `slot-${date}-morning`,
    status: status as RegistrationSummary["status"],
    registered_at: "2026-08-12T14:32:00+07:00",
    schedules: { schedule_date: date },
    service_slots: { label: "Pagi", start_time: "09:00", end_time: "12:00" },
  }));
}
