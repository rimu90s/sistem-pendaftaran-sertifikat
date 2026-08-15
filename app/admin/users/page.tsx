import { createAdminUserAction } from "@/app/actions";
import { AdminPage } from "@/components/admin/AdminPage";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getAdminUsers } from "@/lib/data";
import { formatDateShort } from "@/lib/format";

export default async function UsersPage() {
  const users = await getAdminUsers();
  return (
    <AdminPage>
      <div className="admin-title">
        <h1>Pengguna Admin</h1>
        <p>Kelola pengguna dashboard dan hak akses ADMIN atau VIEWER.</p>
      </div>
      <section className="admin-card modal-like">
        <h2>Tambah Pengguna</h2>
        <form action={createAdminUserAction} className="form-grid">
          <div className="admin-form-grid">
            <div className="field"><label>Nama Lengkap</label><input className="input" name="full_name" required /></div>
            <div className="field"><label>Email</label><input className="input" type="email" name="email" required /></div>
            <div className="field">
              <label>Role</label>
              <select className="select" name="role" defaultValue="VIEWER">
                <option value="ADMIN">ADMIN</option>
                <option value="VIEWER">VIEWER</option>
              </select>
            </div>
          </div>
          <button className="btn btn-primary" type="submit">Kirim Undangan</button>
        </form>
      </section>
      <section className="admin-card table-card">
        <table className="data-table">
          <thead><tr><th>Nama</th><th>Role</th><th>Status</th><th>Dibuat</th><th>Aksi</th></tr></thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.full_name || "-"}</td>
                <td>{user.role}</td>
                <td><StatusBadge status={user.is_active ? "Aktif" : "Tidak Aktif"} tone={user.is_active ? undefined : "INACTIVE"} /></td>
                <td>{user.created_at ? formatDateShort(user.created_at) : "-"}</td>
                <td><button className="btn btn-link" type="button">Reset Password</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AdminPage>
  );
}
