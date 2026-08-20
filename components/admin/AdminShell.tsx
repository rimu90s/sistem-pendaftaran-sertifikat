"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  ClipboardList,
  FileText,
  Grid2X2,
  LogOut,
  Settings,
  Shield,
  User,
  Users,
} from "lucide-react";
import { logoutAction } from "@/app/actions";
import { AdminToast } from "@/components/admin/AdminToast";
import { Brand } from "@/components/ui/Brand";
import type { AppSettings } from "@/types/app";

const nav = [
  { href: "/admin", label: "Dashboard", icon: Grid2X2 },
  { href: "/admin/registrations", label: "Pendaftaran", icon: ClipboardList },
  { href: "/admin/schedules", label: "Jadwal", icon: CalendarDays },
  { href: "/admin/content", label: "Konten", icon: FileText },
  { href: "/admin/settings", label: "Pengaturan", icon: Settings },
  { href: "/admin/users", label: "Pengguna Admin", icon: Users },
  { href: "/admin/audit-log", label: "Log Aktivitas", icon: Shield },
];

export function AdminShell({
  settings,
  profile,
  children,
}: {
  settings: AppSettings;
  profile: { fullName: string; role: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Brand companyName={settings.system_name} logoUrl={settings.logo_url} compact />
        <nav className="admin-nav">
          {nav.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            return (
              <Link className={active ? "active" : ""} href={item.href} key={item.href}>
                <Icon size={24} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="admin-main">
        <div className="admin-topbar">
          <form action={logoutAction}>
            <button className="btn btn-link" type="submit">
              <User size={24} />
              {profile.fullName || "Administrator"} ({profile.role})
              <LogOut size={18} />
            </button>
          </form>
        </div>
        <AdminToast />
        {children}
      </main>
    </div>
  );
}
