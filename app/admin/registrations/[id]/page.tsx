import Link from "next/link";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { deleteRegistrationAction, updateRegistrationStatusAction } from "@/app/actions";
import { AdminPage } from "@/components/admin/AdminPage";
import { ConfirmSubmitButton } from "@/components/ui/ConfirmSubmitButton";
import { PendingSubmitButton } from "@/components/ui/PendingSubmitButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getRegistrationById, getSchedules } from "@/lib/data";
import { displayPhone, formatDateShort, formatDateTime, formatTimeRange } from "@/lib/format";

export default async function RegistrationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [registration, schedules] = await Promise.all([getRegistrationById(id), getSchedules({ includeInactive: true })]);
  const schedule = schedules.find((item) => item.id === registration?.schedule_id);

  return (
    <AdminPage>
      <div className="admin-title">
        <p>Pendaftaran / Detail Pendaftaran</p>
        <h1>Detail Pendaftaran</h1>
        {registration && (
          <p>
            {registration.registration_code} <StatusBadge status={registration.status} />
          </p>
        )}
      </div>
      <p>
        <Link className="btn btn-secondary" href="/admin/registrations"><ArrowLeft size={18} /> Kembali ke Daftar</Link>
      </p>
      {!registration ? (
        <section className="admin-card empty-state">Data pendaftaran tidak ditemukan.</section>
      ) : (
        <>
          <div className="detail-grid">
            <section className="admin-card table-card">
              <h2>Data Peserta</h2>
              <div className="detail-list">
                <span>Nama Lengkap</span><span>:</span><strong>{registration.full_name}</strong>
                <span>Nomor Pegawai</span><span>:</span><strong>{registration.employee_number}</strong>
                <span>Nomor Handphone</span><span>:</span><strong>{displayPhone(registration.phone)}</strong>
                <span>Tanggal Pendaftaran</span><span>:</span><strong>{formatDateTime(registration.registered_at)}</strong>
              </div>
            </section>
            <section className="admin-card table-card">
              <h2>Jadwal Pengambilan</h2>
              <div className="detail-list">
                <span>Tanggal</span><span>:</span><strong>{registration.schedules?.schedule_date ? formatDateShort(registration.schedules.schedule_date) : "-"}</strong>
                <span>Jam Pelayanan</span><span>:</span><strong>{registration.service_slots ? formatTimeRange(registration.service_slots.start_time, registration.service_slots.end_time) : "-"}</strong>
                <span>Status</span><span>:</span><strong><StatusBadge status={registration.status} /></strong>
              </div>
              {schedule && <div className="alert">Kuota tanggal ini: {schedule.registered_count} dari {schedule.quota} peserta terdaftar.</div>}
            </section>
          </div>
          <section className="admin-card table-card">
            <h2>Data Tambahan</h2>
            {registration.registration_answers.length === 0 ? (
              <p className="empty-state">Tidak ada data tambahan.</p>
            ) : (
              <div className="detail-list">
                {registration.registration_answers.map((answer) => (
                  <>
                    <span key={`${answer.id}-label`}>{answer.form_questions?.label || answer.field_key}</span>
                    <span key={`${answer.id}-colon`}>:</span>
                    <strong key={`${answer.id}-value`}>{String(answer.answer_value ?? "-")}</strong>
                  </>
                ))}
              </div>
            )}
          </section>
          <section className="admin-card table-card">
            <div className="table-header">
              <div>
                <h2>Status Pendaftaran</h2>
                <p>Perubahan status akan memengaruhi ketersediaan kuota sesuai ketentuan sistem.</p>
              </div>
              <button className="btn btn-secondary" type="button"><Pencil size={18} /> Edit Data Peserta</button>
            </div>
            <form action={updateRegistrationStatusAction} className="admin-form-grid">
              <input type="hidden" name="id" value={registration.id} />
              <div className="field">
                <label>Status Saat Ini</label>
                <select className="select" name="status" defaultValue={registration.status}>
                  <option value="REGISTERED">Terdaftar</option>
                  <option value="COMPLETED">Selesai</option>
                  <option value="CANCELLED">Dibatalkan</option>
                  <option value="NO_SHOW">Tidak Hadir</option>
                </select>
              </div>
              <div className="field" style={{ alignSelf: "end" }}>
                <PendingSubmitButton pendingText="Menyimpan..." className="btn btn-primary">Simpan Status</PendingSubmitButton>
              </div>
            </form>
          </section>
          <section className="admin-card table-card danger-zone">
            <div>
              <h2>Hapus Data Tes</h2>
              <p>Gunakan hanya untuk data testing. Data akan disembunyikan dari dashboard, daftar pendaftaran, dan perhitungan kuota.</p>
            </div>
            <form action={deleteRegistrationAction}>
              <input type="hidden" name="id" value={registration.id} />
              <input type="hidden" name="redirect_to" value="/admin/registrations" />
              <ConfirmSubmitButton
                className="btn btn-danger"
                message={`Hapus data tes ${registration.registration_code}? Data tidak akan tampil lagi di dashboard dan daftar pendaftaran.`}
              >
                <Trash2 size={18} /> Hapus Data Tes
              </ConfirmSubmitButton>
            </form>
          </section>
        </>
      )}
    </AdminPage>
  );
}
