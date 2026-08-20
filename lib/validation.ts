import { z } from "zod";
import type { FormQuestion } from "@/types/app";
import { normalizePhone } from "@/lib/format";

const nameRegex = /^[\p{L}\p{M}'.,\-\s]+$/u;

export function buildDynamicRegistrationSchema(questions: FormQuestion[]) {
  const shape: Record<string, z.ZodTypeAny> = {};

  for (const question of questions.filter((item) => item.is_active)) {
    if (question.field_type === "schedule") continue;

    let schema = z.string().trim();
    if (question.required) {
      schema = schema.min(1, question.validation_message || `${question.label} wajib diisi.`);
    } else {
      shape[question.field_key] = schema.optional().or(z.literal(""));
      continue;
    }

    if (question.min_length) schema = schema.min(question.min_length);
    if (question.max_length) schema = schema.max(question.max_length);

    if (question.validation_type === "person_name") {
      schema = schema.refine((value: string) => value === "" || nameRegex.test(value), {
        message: question.validation_message || "Nama hanya boleh berisi karakter nama yang wajar.",
      });
    }

    if (question.validation_type === "employee_number") {
      schema = schema.refine((value: string) => value === "" || /^\d{6}$/.test(value), {
        message: question.validation_message || "Nomor pegawai wajib diisi tepat 6 digit angka.",
      });
    }

    if (question.validation_type === "phone_id") {
      schema = schema.refine((value: string) => value === "" || normalizePhone(value) !== null, {
        message: question.validation_message || "Nomor handphone tidak valid.",
      });
    }

    if (question.validation_type === "email") {
      schema = schema.refine((value: string) => value === "" || z.string().email().safeParse(value).success, {
        message: question.validation_message || "Email tidak valid.",
      });
    }

    if (question.validation_type === "numeric") {
      schema = schema.refine((value: string) => value === "" || /^\d+$/.test(value), {
        message: question.validation_message || "Hanya angka yang diperbolehkan.",
      });
    }

    if (question.validation_type === "alphanumeric") {
      schema = schema.refine((value: string) => value === "" || /^[A-Za-z0-9]+$/.test(value), {
        message: question.validation_message || "Hanya huruf dan angka yang diperbolehkan.",
      });
    }

    if (question.validation_type === "custom_regex" && question.validation_pattern) {
      const regex = new RegExp(question.validation_pattern);
      schema = schema.refine((value: string) => value === "" || regex.test(value), {
        message: question.validation_message || "Format tidak sesuai.",
      });
    }

    shape[question.field_key] = schema;
  }

  return z.object({
    schedule_id: z.string().uuid("Pilih tanggal pengambilan."),
    service_slot_id: z.string().uuid("Pilih sesi pelayanan."),
    agreement: z.literal("on", {
      message: "Anda harus menyetujui ketentuan.",
    }),
    answers: z.object(shape),
  });
}
