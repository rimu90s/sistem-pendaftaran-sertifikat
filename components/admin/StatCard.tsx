import type { LucideIcon } from "lucide-react";

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = "blue",
}: {
  title: string;
  value: number;
  subtitle: string;
  icon: LucideIcon;
  tone?: "blue" | "green" | "red";
}) {
  return (
    <div className="admin-card stat-card">
      <div>
        <div style={{ color: "var(--blue)", fontWeight: 750 }}>{title}</div>
        <strong>{value}</strong>
        <div style={{ color: "var(--muted)" }}>{subtitle}</div>
      </div>
      <span className={`info-icon ${tone}`}>
        <Icon size={32} />
      </span>
    </div>
  );
}
