import { CalendarClock, Clock, FileText, Save, Settings2, ToggleLeft } from "lucide-react";
import { upsertSettingAction } from "@/app/actions";
import { LogoUploadForm } from "@/components/admin/LogoUploadForm";
import { AdminPage } from "@/components/admin/AdminPage";
import { PendingSubmitButton } from "@/components/ui/PendingSubmitButton";
import { getSettings } from "@/lib/data";
import { formatTimeRange } from "@/lib/format";

const weekdays = [
  { value: 1, label: "Senin" },
  { value: 2, label: "Selasa" },
  { value: 3, label: "Rabu" },
  { value: 4, label: "Kamis" },
  { value: 5, label: "Jumat" },
  { value: 6, label: "Sabtu" },
  { value: 0, label: "Minggu" },
];

export default async function SettingsPage() {
  const settings = await getSettings();
  return (
    <AdminPage>
      <div className="admin-title-row">
        <div className="admin-title">
          <span className="eyebrow">Konfigurasi</span>
          <h1>Pengaturan</h1>
          <p>Atur identitas aplikasi, periode pendaftaran, kuota, jam pelayanan, dan teks publik.</p>
        </div>
      </div>

      <div className="ops-summary">
        <div className="ops-summary-item">
          <span>Status</span>
          <strong>{modeLabel(settings.registration_mode)}</strong>
        </div>
        <div className="ops-summary-item">
          <span>Kuota</span>
          <strong>{settings.daily_quota} peserta / hari</strong>
        </div>
        <div className="ops-summary-item">
          <span>Jam Pelayanan</span>
          <strong>
            {formatTimeRange(settings.morning_start_time, settings.morning_end_time)} - {formatTimeRange(settings.afternoon_start_time, settings.afternoon_end_time)}
          </strong>
        </div>
      </div>

      <form action={upsertSettingAction} className="settings-layout">
        <section className="admin-card form-panel">
          <div className="form-panel-header">
            <div>
              <h2><Settings2 size={22} /> Identitas & Tampilan Publik</h2>
              <p>Informasi ini tampil di header, footer, halaman publik, dan halaman login admin.</p>
            </div>
          </div>
          <div className="admin-form-grid two">
            <Field label="Nama Perusahaan" name="company_name" value={settings.company_name} />
            <Field label="Nama Sistem Admin" name="system_name" value={settings.system_name} />
            <Field label="Unit / Bagian Kontak" name="unit_name" value={settings.unit_name} />
            <Field label="Footer Publik" name="public_footer" value={settings.public_footer} />
            <Field label="Email Kontak" name="contact_email" value={settings.contact_email} type="email" />
            <Field label="Nomor Telepon" name="contact_phone" value={settings.contact_phone} />
          </div>
          <div className="field field-spaced">
            <label>Judul Halaman Publik</label>
            <input className="input input-strong" name="setting.public_title" defaultValue={settings.public_title} />
          </div>
          <div className="field">
            <label>Subjudul Halaman Publik</label>
            <textarea className="textarea" name="setting.public_subtitle" defaultValue={settings.public_subtitle} />
          </div>
        </section>

        <section className="admin-card form-panel">
          <div className="form-panel-header">
            <div>
              <h2><ToggleLeft size={22} /> Status & Periode Pendaftaran</h2>
              <p>Pisahkan periode pendaftaran dari periode tanggal pengambilan agar alurnya jelas.</p>
            </div>
          </div>
          <div className="choice-grid">
            <label className="choice-card">
              <input type="radio" name="setting.registration_mode" value="automatic" defaultChecked={settings.registration_mode === "automatic"} />
              <strong>Otomatis</strong>
              <span>Mengikuti tanggal dan jam periode pendaftaran.</span>
            </label>
            <label className="choice-card">
              <input type="radio" name="setting.registration_mode" value="force_open" defaultChecked={settings.registration_mode === "force_open"} />
              <strong>Paksa Buka</strong>
              <span>Formulir selalu tersedia selama testing atau kondisi khusus.</span>
            </label>
            <label className="choice-card">
              <input type="radio" name="setting.registration_mode" value="force_closed" defaultChecked={settings.registration_mode === "force_closed"} />
              <strong>Paksa Tutup</strong>
              <span>Formulir ditutup dan peserta melihat pesan penutupan.</span>
            </label>
          </div>
          <div className="admin-form-grid two field-spaced">
            <Field label="Mulai Pendaftaran" name="registration_open_at" value={toDateTimeLocal(settings.registration_open_at)} type="datetime-local" />
            <Field label="Tutup Pendaftaran" name="registration_close_at" value={toDateTimeLocal(settings.registration_close_at)} type="datetime-local" />
            <Field label="Tanggal Awal Pengambilan" name="pickup_start_date" value={dateValue(settings.pickup_start_date)} type="date" />
            <Field label="Tanggal Akhir Pengambilan" name="pickup_end_date" value={dateValue(settings.pickup_end_date)} type="date" />
          </div>
        </section>

        <section className="admin-card form-panel">
          <div className="form-panel-header">
            <div>
              <h2><Clock size={22} /> Hari, Jam, dan Kuota Pelayanan</h2>
              <p>Nilai ini menjadi default saat admin membuat jadwal massal.</p>
            </div>
          </div>
          <div className="field">
            <label>Hari Pelayanan Default</label>
            <div className="checkbox-grid">
              {weekdays.map((day) => (
                <label className="check-card" key={day.value}>
                  <input
                    type="checkbox"
                    name="setting.service_weekdays"
                    value={day.value}
                    defaultChecked={settings.service_weekdays.includes(day.value)}
                  />
                  <span>{day.label}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="admin-form-grid four field-spaced">
            <NumberField label="Kuota Maksimal per Hari" name="daily_quota" value={settings.daily_quota} />
            <NumberField label="Kuota Pagi" name="morning_quota" value={settings.morning_quota} />
            <NumberField label="Kuota Siang" name="afternoon_quota" value={settings.afternoon_quota} />
            <NumberField label="Batas Hampir Penuh (%)" name="near_full_threshold_percent" value={settings.near_full_threshold_percent} min={1} max={100} />
            <Field label="Pagi Mulai" name="morning_start_time" value={timeValue(settings.morning_start_time)} type="time" />
            <Field label="Pagi Selesai" name="morning_end_time" value={timeValue(settings.morning_end_time)} type="time" />
            <Field label="Siang Mulai" name="afternoon_start_time" value={timeValue(settings.afternoon_start_time)} type="time" />
            <Field label="Siang Selesai" name="afternoon_end_time" value={timeValue(settings.afternoon_end_time)} type="time" />
            <Field label="Prefix Kode Pendaftaran" name="registration_code_prefix" value={settings.registration_code_prefix} />
          </div>
        </section>

        <section className="admin-card form-panel">
          <div className="form-panel-header">
            <div>
              <h2><FileText size={22} /> Teks Form, Berhasil, dan Tutup</h2>
              <p>Gunakan bahasa yang sederhana karena peserta termasuk pengguna umum dan lansia.</p>
            </div>
          </div>
          <div className="admin-form-grid two">
            <Field label="Judul Form" name="form_title" value={settings.form_title} />
            <Field label="Pengantar Form" name="form_intro" value={settings.form_intro} />
            <Field label="Teks Tombol Submit" name="submit_button_text" value={settings.submit_button_text} />
            <Field label="Judul Halaman Berhasil" name="success_title" value={settings.success_title} />
            <Field label="Pesan Berhasil" name="success_message" value={settings.success_message} />
            <Field label="Instruksi Berhasil" name="success_instruction" value={settings.success_instruction} />
            <Field label="Tombol Kembali" name="success_button_text" value={settings.success_button_text} />
            <Field label="Judul Saat Tutup" name="closed_title" value={settings.closed_title} />
            <Field label="Pesan Saat Tutup" name="closed_message" value={settings.closed_message} />
            <Field label="Kontak Saat Tutup" name="closed_contact" value={settings.closed_contact} />
          </div>
          <div className="field field-spaced">
            <label>Teks Persetujuan</label>
            <textarea className="textarea" name="setting.agreement_text" defaultValue={settings.agreement_text} />
          </div>
          <div className="checkbox-grid field-spaced">
            <Toggle name="show_remaining_quota" label="Tampilkan sisa kuota" checked={settings.show_remaining_quota} />
            <Toggle name="show_service_hours" label="Tampilkan jam pelayanan" checked={settings.show_service_hours} />
            <Toggle name="show_terms" label="Tampilkan ketentuan" checked={settings.show_terms} />
          </div>
        </section>

        <div className="sticky-save">
          <span>Periksa kembali tanggal, jam, dan kuota sebelum menyimpan.</span>
          <PendingSubmitButton pendingText="Menyimpan..." className="btn btn-primary"><Save size={18} /> Simpan Pengaturan</PendingSubmitButton>
        </div>
      </form>

      <section className="admin-card form-panel">
        <div className="form-panel-header">
          <div>
            <h2><CalendarClock size={22} /> Logo Perusahaan</h2>
            <p>Upload logo ke Supabase Storage. Logo aktif akan tampil di halaman publik dan admin.</p>
          </div>
        </div>
        <LogoUploadForm logoUrl={settings.logo_url} />
      </section>
    </AdminPage>
  );
}

function Field({
  label,
  name,
  value,
  type = "text",
}: {
  label: string;
  name: string;
  value: string;
  type?: string;
}) {
  return (
    <div className="field">
      <label>{label}</label>
      <input className="input" type={type} name={`setting.${name}`} defaultValue={value} />
    </div>
  );
}

function NumberField({
  label,
  name,
  value,
  min = 1,
  max,
}: {
  label: string;
  name: string;
  value: number;
  min?: number;
  max?: number;
}) {
  return (
    <div className="field">
      <label>{label}</label>
      <input className="input" type="number" min={min} max={max} name={`setting.${name}`} defaultValue={value} />
    </div>
  );
}

function Toggle({ name, label, checked }: { name: string; label: string; checked: boolean }) {
  return (
    <label className="check-card setting-toggle">
      <input type="hidden" name={`setting.${name}`} value="false" />
      <input type="checkbox" name={`setting.${name}`} value="true" defaultChecked={checked} />
      <span>{label}</span>
    </label>
  );
}

function toDateTimeLocal(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (number: number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function dateValue(value: string) {
  return value.slice(0, 10);
}

function timeValue(value: string) {
  return value.slice(0, 5);
}

function modeLabel(mode: string) {
  if (mode === "force_open") return "Paksa Buka";
  if (mode === "force_closed") return "Paksa Tutup";
  return "Otomatis";
}
