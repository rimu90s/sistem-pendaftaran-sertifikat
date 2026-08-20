import Link from "next/link";
import { CalendarCheck, CalendarX, Trash2, UserRound, UsersRound } from "lucide-react";
import { deleteRegistrationAction } from "@/app/actions";
import { AdminPage } from "@/components/admin/AdminPage";
import { StatCard } from "@/components/admin/StatCard";
import { ConfirmSubmitButton } from "@/components/ui/ConfirmSubmitButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getDashboardData, getSettings } from "@/lib/data";
import { formatDateShort, getScheduleAvailability } from "@/lib/format";

export default async function DashboardPage() {
  const settings = await getSettings();
  const dashboard = await getDashboardData(settings);
  return (
    <AdminPage>
      <div className="admin-title">
        <h1>Dashboard</h1>
        <p>Ringkasan pendaftaran pengambilan Sertifikat Jiwasraya.</p>
      </div>
      <div className="stats-grid">
        <StatCard title="Total Pendaftar" value={dashboard.totalRegistrations} subtitle="Seluruh pendaftaran aktif" icon={UsersRound} />
        <StatCard title="Pendaftar Hari Ini" value={dashboard.todayRegistrations} subtitle={formatDateShort(new Date())} icon={UserRound} />
        <StatCard title="Jadwal Tersedia" value={dashboard.availableSchedules} subtitle="Masih memiliki kuota" icon={CalendarCheck} tone="green" />
        <StatCard title="Jadwal Penuh" value={dashboard.fullSchedules} subtitle="Kuota telah terpenuhi" icon={CalendarX} tone="red" />
      </div>

      <section className="admin-card table-card">
        <div className="table-header">
          <div>
            <h2>Ringkasan Jadwal</h2>
            <p>Kondisi kuota pengambilan sertifikat per tanggal.</p>
          </div>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Terdaftar</th>
                <th>Kuota</th>
                <th>Sisa</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.schedules.map((schedule) => {
                const state = getScheduleAvailability(
                  schedule.registered_count,
                  schedule.quota,
                  settings.near_full_threshold_percent,
                  schedule.status === "ACTIVE",
                );
                return (
                  <tr key={schedule.id}>
                    <td>{formatDateShort(schedule.schedule_date)}</td>
                    <td>{schedule.registered_count}</td>
                    <td>{schedule.quota}</td>
                    <td>{Math.max(schedule.quota - schedule.registered_count, 0)}</td>
                    <td>
                      <StatusBadge
                        status={state === "full" ? "Penuh" : state === "near-full" ? "Hampir Penuh" : state === "disabled" ? "Nonaktif" : "Tersedia"}
                        tone={state === "full" ? "full" : state === "near-full" ? "near" : state === "disabled" ? "INACTIVE" : undefined}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-card table-card">
        <div className="table-header">
          <div>
            <h2>Pendaftaran Terbaru</h2>
            <p>Peserta yang baru melakukan pendaftaran.</p>
          </div>
          <Link href="/admin/registrations">Lihat Semua</Link>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>No. Pendaftaran</th>
                <th>Nama</th>
                <th>Nomor Pegawai</th>
                <th>Tanggal Pengambilan</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.latestRegistrations.map((registration) => (
                <tr key={registration.id}>
                  <td>{registration.registration_code}</td>
                  <td>{registration.full_name}</td>
                  <td>{registration.employee_number}</td>
                  <td>{registration.schedules?.schedule_date ? formatDateShort(registration.schedules.schedule_date) : "-"}</td>
                  <td><StatusBadge status={registration.status} /></td>
                  <td>
                    <form action={deleteRegistrationAction}>
                      <input type="hidden" name="id" value={registration.id} />
                      <input type="hidden" name="redirect_to" value="/admin" />
                      <ConfirmSubmitButton message={`Hapus data tes ${registration.registration_code}? Data tidak akan tampil lagi di dashboard dan daftar pendaftaran.`}>
                        <Trash2 size={16} /> Hapus
                      </ConfirmSubmitButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <div className="alert">Periode pendaftaran aktif sampai {formatDateShort(settings.registration_close_at)}.</div>
    </AdminPage>
  );
}
