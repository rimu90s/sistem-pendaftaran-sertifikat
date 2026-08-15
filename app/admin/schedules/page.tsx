import { Plus } from "lucide-react";
import { saveScheduleAction } from "@/app/actions";
import { AdminPage } from "@/components/admin/AdminPage";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getSchedules, getSettings } from "@/lib/data";
import { formatDateShort, getScheduleAvailability, formatTimeRange } from "@/lib/format";

export default async function SchedulesPage() {
  const [schedules, settings] = await Promise.all([getSchedules({ includeInactive: true }), getSettings()]);

  return (
    <AdminPage>
      <div className="admin-title">
        <h1>Jadwal Pengambilan</h1>
        <p>Kelola tanggal pelayanan, jam pelayanan, dan kuota peserta pengambilan Sertifikat Jiwasraya.</p>
      </div>
      <div className="table-header">
        <div className="alert">
          Jam pelayanan default: {formatTimeRange(settings.morning_start_time, settings.morning_end_time)} dan {formatTimeRange(settings.afternoon_start_time, settings.afternoon_end_time)}. Kuota default: {settings.daily_quota} peserta per hari
        </div>
        <button className="btn btn-primary" type="button"><Plus size={18} /> Tambah Jadwal</button>
      </div>
      <section className="admin-card modal-like">
        <h2>Tambah Jadwal</h2>
        <p>Tambahkan tanggal pelayanan pengambilan sertifikat.</p>
        <form action={saveScheduleAction} className="form-grid">
          <div className="field">
            <label>Tanggal <span className="required">*</span></label>
            <input className="input" type="date" name="schedule_date" required />
          </div>
          <div className="field">
            <label>Kuota Maksimal <span className="required">*</span></label>
            <input className="input" type="number" name="daily_quota" defaultValue={settings.daily_quota} min={1} />
          </div>
          <div className="admin-form-grid">
            <div className="field">
              <label>Jam Pelayanan Pagi</label>
              <input className="input" type="time" name="morning_start_time" defaultValue={settings.morning_start_time} />
            </div>
            <div className="field">
              <label>sampai</label>
              <input className="input" type="time" name="morning_end_time" defaultValue={settings.morning_end_time} />
            </div>
            <div className="field">
              <label>Kuota Pagi</label>
              <input className="input" type="number" name="morning_quota" defaultValue={settings.morning_quota} min={1} />
            </div>
            <div />
            <div className="field">
              <label>Jam Pelayanan Siang</label>
              <input className="input" type="time" name="afternoon_start_time" defaultValue={settings.afternoon_start_time} />
            </div>
            <div className="field">
              <label>sampai</label>
              <input className="input" type="time" name="afternoon_end_time" defaultValue={settings.afternoon_end_time} />
            </div>
            <div className="field">
              <label>Kuota Siang</label>
              <input className="input" type="number" name="afternoon_quota" defaultValue={settings.afternoon_quota} min={1} />
            </div>
          </div>
          <div className="field">
            <label>Status Jadwal</label>
            <select className="select" name="status" defaultValue="ACTIVE">
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Tidak Aktif</option>
            </select>
          </div>
          <div className="field">
            <label>Catatan</label>
            <textarea className="textarea" name="notes" placeholder="Tambahkan catatan internal jika diperlukan" />
          </div>
          <button className="btn btn-primary" type="submit">Simpan Jadwal</button>
        </form>
      </section>
      <section className="admin-card table-card">
        {schedules.length === 0 ? (
          <div className="empty-state">Belum ada jadwal.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Terdaftar</th>
                <th>Kuota</th>
                <th>Sisa</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map((schedule) => {
                const state = getScheduleAvailability(schedule.registered_count, schedule.quota, settings.near_full_threshold_percent, schedule.status === "ACTIVE");
                return (
                  <tr key={schedule.id}>
                    <td>{formatDateShort(schedule.schedule_date)}</td>
                    <td>{schedule.registered_count}</td>
                    <td>{schedule.quota}</td>
                    <td>{Math.max(schedule.quota - schedule.registered_count, 0)}</td>
                    <td><StatusBadge status={state === "full" ? "Penuh" : state === "near-full" ? "Hampir Penuh" : schedule.status === "ACTIVE" ? "Aktif" : "Tidak Aktif"} tone={state === "full" ? "full" : state === "near-full" ? "near" : schedule.status === "INACTIVE" ? "INACTIVE" : undefined} /></td>
                    <td><button className="btn btn-link" type="button">Edit</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </AdminPage>
  );
}
