import { AdminShell } from "@/components/admin/AdminShell";
import { getSettings, requireAdmin } from "@/lib/data";

export async function AdminPage({ children }: { children: React.ReactNode }) {
  const [settings, profile] = await Promise.all([getSettings(), requireAdmin()]);
  return (
    <AdminShell settings={settings} profile={profile}>
      {children}
    </AdminShell>
  );
}
