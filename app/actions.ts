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
      answers[question.field_key] = String(formData.get(`answers.${question.field_key}`) || "");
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
  const normalizedPhone = normalizePhone(answerData.phone || "");
  const payload = {
    p_schedule_id: parsed.data.schedule_id,
    p_service_slot_id: parsed.data.service_slot_id,
    p_full_name: answerData.full_name?.trim(),
    p_employee_number: answerData.employee_number?.trim(),
    p_phone: normalizedPhone,
    p_answers: answerData,
    p_request_ip: null,
  };

  const { data, error } = await supabase.rpc("submit_public_registration", payload);
  if (error) {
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
  if (supabase && id && status) {
    await supabase.from("registrations").update({ status }).eq("id", id);
  }
  revalidatePath("/admin/registrations");
  revalidatePath(`/admin/registrations/${id}`);
}

export async function upsertSettingAction(formData: FormData) {
  await requireAdminRole();
  const supabase = createSupabaseAdminClient();
  if (!supabase) return;
  const keys = Array.from(formData.keys()).filter((key) => key.startsWith("setting."));
  for (const key of keys) {
    const settingKey = key.replace("setting.", "");
    await supabase
      .from("app_settings")
      .update({ value: formData.get(key), updated_at: new Date().toISOString() })
      .eq("key", settingKey);
  }
  revalidatePath("/");
  revalidatePath("/admin/settings");
}

export async function saveScheduleAction(formData: FormData) {
  await requireAdminRole();
  const supabase = createSupabaseAdminClient();
  if (!supabase) return;
  const id = String(formData.get("id") || "");
  const schedule = {
    schedule_date: String(formData.get("schedule_date") || ""),
    status: String(formData.get("status") || "ACTIVE"),
    notes: String(formData.get("notes") || ""),
    is_manual_override: true,
  };
  if (id) {
    await supabase.from("schedules").update(schedule).eq("id", id);
  } else {
    const { data } = await supabase.from("schedules").insert(schedule).select("id").single();
    if (data?.id) {
      await supabase.from("service_slots").insert([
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
    }
  }
  revalidatePath("/admin/schedules");
}

export async function saveContentItemAction(formData: FormData) {
  await requireAdminRole();
  const supabase = createSupabaseAdminClient();
  if (!supabase) return;
  const id = String(formData.get("id") || "");
  const item = {
    type: String(formData.get("type") || "TERM"),
    parent_id: String(formData.get("parent_id") || "") || null,
    content: String(formData.get("content") || ""),
    sort_order: Number(formData.get("sort_order") || 1),
    is_active: formData.get("is_active") === "on",
  };
  if (id) await supabase.from("content_items").update(item).eq("id", id);
  else await supabase.from("content_items").insert(item);
  revalidatePath("/admin/content");
  revalidatePath("/");
}

export async function saveQuestionAction(formData: FormData) {
  await requireAdminRole();
  const supabase = createSupabaseAdminClient();
  if (!supabase) return;
  const id = String(formData.get("id") || "");
  const question = {
    field_key: String(formData.get("field_key") || ""),
    label: String(formData.get("label") || ""),
    field_type: String(formData.get("field_type") || "text"),
    placeholder: String(formData.get("placeholder") || ""),
    help_text: String(formData.get("help_text") || ""),
    required: formData.get("required") === "on",
    min_length: optionalNumber(formData.get("min_length")),
    max_length: optionalNumber(formData.get("max_length")),
    validation_type: String(formData.get("validation_type") || "none"),
    validation_pattern: String(formData.get("validation_pattern") || ""),
    validation_message: String(formData.get("validation_message") || ""),
    sort_order: Number(formData.get("sort_order") || 1),
    is_active: formData.get("is_active") === "on",
  };
  if (id) await supabase.from("form_questions").update(question).eq("id", id);
  else await supabase.from("form_questions").insert(question);
  revalidatePath("/admin/content");
  revalidatePath("/");
}

export async function createAdminUserAction(formData: FormData) {
  await requireAdminRole();
  const supabase = createSupabaseAdminClient();
  if (!supabase) return;
  const email = String(formData.get("email") || "");
  const fullName = String(formData.get("full_name") || "");
  const role = String(formData.get("role") || "VIEWER");
  const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/admin/reset-password`;
  const { data } = await supabase.auth.admin.inviteUserByEmail(email, { redirectTo });
  if (data.user) {
    await supabase.from("profiles").upsert({
      id: data.user.id,
      full_name: fullName,
      role,
      is_active: true,
    });
  }
  revalidatePath("/admin/users");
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
    return "Nomor pegawai tersebut sudah terdaftar. Silakan hubungi Bagian Kepesertaan apabila memerlukan perubahan jadwal.";
  }
  if (message.includes("slot_full")) return "Sesi yang dipilih sudah penuh. Silakan memilih sesi lain.";
  if (message.includes("daily_full")) return "Kuota tanggal yang dipilih sudah penuh.";
  if (message.includes("registration_closed")) return "Pendaftaran sudah ditutup.";
  return "Terjadi kendala saat menyimpan pendaftaran. Silakan coba kembali.";
}

function optionalNumber(value: FormDataEntryValue | null) {
  if (value === null || value === "") return null;
  return Number(value);
}
