import Link from "next/link";
import { AdminPage } from "@/components/admin/AdminPage";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getRegistrations } from "@/lib/data";
import { displayPhone, formatDateShort } from "@/lib/format";

export default async function RegistrationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const page = Number(params.page || 1);
  const { data, count } = await getRegistrations({
    search: params.search,
    status: params.status,
    date: params.date,
    page,
    limit: 10,
  });

  return (
    <AdminPage>
      <div className="admin-title">
        <h1>Pendaftaran</h1>
        <p>Daftar peserta yang telah melakukan pendaftaran pengambilan Sertifikat Jiwasraya.</p>
      </div>
      <form className="admin-card filter-bar">
        <input className="input" name="search" placeholder="Cari nama atau nomor pegawai..." defaultValue={params.search || ""} />
        <input className="input" name="date" type="date" defaultValue={params.date || ""} />
        <select className="select" name="status" defaultValue={params.status || ""}>
          <option value="">Semua Status</option>
          <option value="REGISTERED">Terdaftar</option>
          <option value="COMPLETED">Selesai</option>
          <option value="CANCELLED">Dibatalkan</option>
          <option value="NO_SHOW">Tidak Hadir</option>
        </select>
        <button className="btn btn-primary" type="submit">Terapkan Filter</button>
        <Link className="btn btn-link" href="/admin/registrations">Reset</Link>
      </form>
      <p>Menampilkan {count} pendaftaran</p>
      <section className="admin-card table-card">
        {data.length === 0 ? (
          <div className="empty-state">Belum ada pendaftaran.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama</th>
                <th>Nomor Pegawai</th>
                <th>Nomor HP</th>
                <th>Tanggal</th>
                <th>Sesi</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((registration) => (
                <tr key={registration.id}>
                  <td>{registration.registration_code}</td>
                  <td>{registration.full_name}</td>
                  <td>{registration.employee_number}</td>
                  <td>{displayPhone(registration.phone)}</td>
                  <td>{registration.schedules?.schedule_date ? formatDateShort(registration.schedules.schedule_date) : "-"}</td>
                  <td>{registration.service_slots?.label || "-"}</td>
                  <td><StatusBadge status={registration.status} /></td>
                  <td><Link href={`/admin/registrations/${registration.id}`}>Detail</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </AdminPage>
  );
}
