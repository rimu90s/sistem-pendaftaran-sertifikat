import { getStatusLabel } from "@/lib/format";

export function StatusBadge({ status, tone }: { status: string; tone?: string }) {
  return <span className={`status-badge ${tone || status}`}>{getStatusLabel(status)}</span>;
}
