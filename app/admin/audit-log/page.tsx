import { AdminPage } from "@/components/admin/AdminPage";
import { getAuditLogs } from "@/lib/data";
import { formatDateTime } from "@/lib/format";

export default async function AuditLogPage() {
  const logs = await getAuditLogs();
  return (
    <AdminPage>
      <div className="admin-title">
        <h1>Log Aktivitas</h1>
        <p>Catatan aktivitas administratif penting pada sistem.</p>
      </div>
      <section className="admin-card table-card">
        {logs.length === 0 ? (
          <div className="empty-state">Belum ada log aktivitas.</div>
        ) : (
          <table className="data-table">
            <thead><tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th>Entitas</th><th>ID Entitas</th></tr></thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>{formatDateTime(log.created_at)}</td>
                  <td>{log.actor_email || "-"}</td>
                  <td>{log.action}</td>
                  <td>{log.entity_type}</td>
                  <td>{log.entity_id || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </AdminPage>
  );
}
