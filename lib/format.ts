import { format, parseISO } from "date-fns";
import { id } from "date-fns/locale";

export function formatDate(date: string | Date) {
  const value = typeof date === "string" ? parseISO(date) : date;
  return format(value, "EEEE, d MMMM yyyy", { locale: id });
}

export function formatDateShort(date: string | Date) {
  const value = typeof date === "string" ? parseISO(date) : date;
  return format(value, "d MMMM yyyy", { locale: id });
}

export function formatDateTime(date: string | Date) {
  const value = typeof date === "string" ? parseISO(date) : date;
  return `${format(value, "d MMMM yyyy, HH:mm", { locale: id })} WIB`;
}

export function formatTimeRange(start: string, end: string) {
  return `${start.slice(0, 5).replace(":", ".")}–${end.slice(0, 5).replace(":", ".")} WIB`;
}

export function normalizePhone(input: string) {
  const cleaned = input.trim().replace(/[\s().-]/g, "");
  if (/^\+?62\d{8,14}$/.test(cleaned)) {
    return cleaned.replace(/^\+/, "");
  }
  if (/^08\d{8,13}$/.test(cleaned)) {
    return `62${cleaned.slice(1)}`;
  }
  return null;
}

export function displayPhone(phone: string) {
  if (phone.startsWith("62")) return `0${phone.slice(2)}`;
  return phone;
}

export function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    REGISTERED: "Terdaftar",
    COMPLETED: "Selesai",
    CANCELLED: "Dibatalkan",
    NO_SHOW: "Tidak Hadir",
    ACTIVE: "Aktif",
    INACTIVE: "Tidak Aktif",
  };
  return labels[status] || status;
}

export function getScheduleAvailability(
  registered: number,
  quota: number,
  nearFullPercent: number,
  isActive = true,
) {
  if (!isActive) return "disabled";
  if (quota <= 0 || registered >= quota) return "full";
  const remaining = quota - registered;
  if ((remaining / quota) * 100 <= nearFullPercent) return "near-full";
  return "available";
}
