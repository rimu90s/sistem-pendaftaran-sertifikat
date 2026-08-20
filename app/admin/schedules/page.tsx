import { CalendarDays, Info, Plus, RotateCcw } from "lucide-react";
import { generateScheduleRangeAction, saveScheduleAction } from "@/app/actions";
import { AdminPage } from "@/components/admin/AdminPage";
import { PendingSubmitButton } from "@/components/ui/PendingSubmitButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getSchedules, getSettings } from "@/lib/data";
import { formatDateShort, formatTimeRange, getScheduleAvailability } from "@/lib/format";

const weekdays = [
  { value: 1, label: "Senin" },
  { value: 2, label: "Selasa" },
  { value: 3, label: "Rabu" },
  { value: 4, label: "Kamis" },
  { value: 5, label: "Jumat" },
  { value: 6, label: "Sabtu" },
  { value: 0, label: "Minggu" },
];

export default async function SchedulesPage() {
  const [schedules, settings] = await Promise.all([
    getSchedules({ includeInactive: true }),
    getSettings(),
  ]);

  return (
    <AdminPage>
      <div className="admin-title-row">
        <div className="admin-title">
          <span className="eyebrow">Operasional</span>
          <h1>Jadwal Pengambilan</h1>
          <p>Buat jadwal dari rentang tanggal, atur hari pelayanan, dan pantau kuota pagi/siang.</p>
        </div>
      </div>

      <div className="ops-summary">
        <div className="ops-summary-item">
          <span>Kuota default</span>
          <strong>{settings.daily_quota} / hari</strong>
        </div>
        <div className="ops-summary-item">
          <span>Pagi</span>
          <strong>
            {settings.morning_quota} peserta - {formatTimeRange(settings.morning_start_time, settings.morning_end_time)}
          </strong>
        </div>
        <div className="ops-summary-item">
          <span>Siang</span>
          <strong>
            {settings.afternoon_quota} peserta - {formatTimeRange(settings.afternoon_start_time, settings.afternoon_end_time)}
          </strong>
        </div>
      </div>

      <section className="admin-card form-panel">
        <div className="form-panel-header">
          <div>
            <h2>
              <CalendarDays size={22} /> Buat Jadwal Massal
            </h2>
            <p>Pilih tanggal mulai dan selesai. Sistem hanya membuat jadwal pada hari pelayanan yang dicentang.</p>
          </div>
          <span className="status-badge REGISTERED">Disarankan</span>
        </div>
        <form action={generateScheduleRangeAction} className="form-grid">
          <div className="admin-form-grid three">
            <div className="field">
              <label>Tanggal Mulai <span className="required">*</span></label>
              <input className="input" type="date" name="start_date" defaultValue={settings.pickup_start_date} required />
            </div>
            <div className="field">
              <label>Tanggal Selesai <span className="required">*</span></label>
              <input className="input" type="date" name="end_date" defaultValue={settings.pickup_end_date} required />
            </div>
            <div className="field">
              <label>Status Jadwal</label>
              <select className="select" name="status" defaultValue="ACTIVE">
                <option value="ACTIVE">Aktif</option>
                <option value="INACTIVE">Tidak Aktif</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label>Hari Pelayanan</label>
            <div className="checkbox-grid">
              {weekdays.map((day) => (
                <label className="check-card" key={day.value}>
                  <input
                    type="checkbox"
                    name="weekdays"
                    value={day.value}
                    defaultChecked={settings.service_weekdays.includes(day.value)}
                  />
                  <span>{day.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="admin-form-grid four">
            <div className="field">
              <label>Jam Pagi Mulai</label>
              <input className="input" type="time" name="morning_start_time" defaultValue={timeValue(settings.morning_start_time)} />
            </div>
            <div className="field">
              <label>Jam Pagi Selesai</label>
              <input className="input" type="time" name="morning_end_time" defaultValue={timeValue(settings.morning_end_time)} />
            </div>
            <div className="field">
              <label>Kuota Pagi</label>
              <input className="input" type="number" name="morning_quota" min={1} defaultValue={settings.morning_quota} />
            </div>
            <div className="field">
              <label>Kuota Siang</label>
              <input className="input" type="number" name="afternoon_quota" min={1} defaultValue={settings.afternoon_quota} />
            </div>
            <div className="field">
              <label>Jam Siang Mulai</label>
              <input className="input" type="time" name="afternoon_start_time" defaultValue={timeValue(settings.afternoon_start_time)} />
            </div>
            <div className="field">
              <label>Jam Siang Selesai</label>
              <input className="input" type="time" name="afternoon_end_time" defaultValue={timeValue(settings.afternoon_end_time)} />
            </div>
            <label className="check-card setting-toggle">
              <input type="checkbox" name="overwrite_existing" />
              <span>Timpa jadwal yang sudah ada</span>
            </label>
          </div>

          <div className="field">
            <label>Catatan Internal</label>
            <textarea className="textarea" name="notes" placeholder="Contoh: Jadwal dibuat otomatis dari pengaturan periode pengambilan" />
          </div>

          <div className="action-row">
            <PendingSubmitButton pendingText="Membuat jadwal..." className="btn btn-primary">
              <Plus size={18} /> Buat Jadwal dari Rentang
            </PendingSubmitButton>
            <div className="inline-help">
              <Info size={18} /> Jadwal yang sudah memiliki pendaftar sebaiknya dinonaktifkan, bukan dihapus.
            </div>
          </div>
        </form>
      </section>

      <section className="admin-card form-panel">
        <div className="form-panel-header compact">
          <div>
            <h2>
              <Plus size={20} /> Tambah Satu Tanggal
            </h2>
            <p>Gunakan ini untuk override tanggal tertentu di luar jadwal massal.</p>
          </div>
        </div>
        <form action={saveScheduleAction} className="inline-form">
          <input className="input" type="date" name="schedule_date" required aria-label="Tanggal jadwal" />
          <input className="input" type="number" name="morning_quota" defaultValue={settings.morning_quota} min={1} aria-label="Kuota pagi" />
          <input className="input" type="number" name="afternoon_quota" defaultValue={settings.afternoon_quota} min={1} aria-label="Kuota siang" />
          <input type="hidden" name="morning_start_time" value={timeValue(settings.morning_start_time)} />
          <input type="hidden" name="morning_end_time" value={timeValue(settings.morning_end_time)} />
          <input type="hidden" name="afternoon_start_time" value={timeValue(settings.afternoon_start_time)} />
          <input type="hidden" name="afternoon_end_time" value={timeValue(settings.afternoon_end_time)} />
          <input type="hidden" name="status" value="ACTIVE" />
          <PendingSubmitButton pendingText="Menambahkan..." className="btn btn-secondary">
            <Plus size={18} /> Tambah Tanggal
          </PendingSubmitButton>
        </form>
      </section>

      <section className="admin-card table-card">
        <div className="table-header">
          <div>
            <h2>Daftar Jadwal</h2>
            <p>Kuota dihitung dari slot pagi dan siang. Status penuh mengikuti pendaftaran aktif.</p>
          </div>
          <button className="btn btn-secondary" type="button">
            <RotateCcw size={18} /> Refresh
          </button>
        </div>
        {schedules.length === 0 ? (
          <div className="empty-state">Belum ada jadwal. Buat jadwal massal dari rentang tanggal di atas.</div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Pagi</th>
                  <th>Siang</th>
                  <th>Total</th>
                  <th>Sisa</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {schedules.map((schedule) => {
                  const state = getScheduleAvailability(
                    schedule.registered_count,
                    schedule.quota,
                    settings.near_full_threshold_percent,
                    schedule.status === "ACTIVE",
                  );
                  const morning = schedule.slots.find((slot) => slot.slot_code === "MORNING");
                  const afternoon = schedule.slots.find((slot) => slot.slot_code === "AFTERNOON");
                  return (
                    <tr key={schedule.id}>
                      <td>
                        <strong>{formatDateShort(schedule.schedule_date)}</strong>
                        {schedule.notes && <div className="help">{schedule.notes}</div>}
                      </td>
                      <td>{slotSummary(morning)}</td>
                      <td>{slotSummary(afternoon)}</td>
                      <td>{schedule.registered_count} / {schedule.quota}</td>
                      <td>{Math.max(schedule.quota - schedule.registered_count, 0)}</td>
                      <td>
                        <StatusBadge
                          status={
                            state === "full"
                              ? "Penuh"
                              : state === "near-full"
                                ? "Hampir Penuh"
                                : schedule.status === "ACTIVE"
                                  ? "Aktif"
                                  : "Tidak Aktif"
                          }
                          tone={
                            state === "full"
                              ? "full"
                              : state === "near-full"
                                ? "near"
                                : schedule.status === "INACTIVE"
                                  ? "INACTIVE"
                                  : undefined
                          }
                        />
                      </td>
                      <td><button className="btn btn-link" type="button">Edit</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AdminPage>
  );
}

function timeValue(value: string) {
  return value.slice(0, 5);
}

function slotSummary(slot: { registered_count: number; quota: number; start_time: string; end_time: string } | undefined) {
  if (!slot) return "-";
  return (
    <span>
      <strong>{slot.registered_count} / {slot.quota}</strong>
      <span className="help block">{formatTimeRange(slot.start_time, slot.end_time)}</span>
    </span>
  );
}
