import { Save } from "lucide-react";
import { LogoUploadForm } from "@/components/admin/LogoUploadForm";
import { upsertSettingAction } from "@/app/actions";
import { AdminPage } from "@/components/admin/AdminPage";
import { getSettings } from "@/lib/data";

export default async function SettingsPage() {
  const settings = await getSettings();
  return (
    <AdminPage>
      <div className="admin-title">
        <h1>Pengaturan</h1>
        <p>Kelola konfigurasi umum dan operasional pendaftaran pengambilan Sertifikat Jiwasraya.</p>
      </div>
      <form action={upsertSettingAction} className="admin-card">
        <section className="form-section">
          <h2>1. Informasi Umum</h2>
          <div className="admin-form-grid">
            <Field label="Judul Aplikasi" name="public_title" value={settings.public_title} />
            <Field label="Nama Perusahaan" name="company_name" value={settings.company_name} />
            <Field label="Nama Sistem" name="system_name" value={settings.system_name} />
            <Field label="Bagian yang Dapat Dihubungi" name="unit_name" value={settings.unit_name} />
            <Field label="Email Kontak" name="contact_email" value={settings.contact_email} />
            <Field label="Nomor Telepon" name="contact_phone" value={settings.contact_phone} />
            <div className="field">
              <label>Subjudul Publik</label>
              <textarea className="textarea" name="setting.public_subtitle" defaultValue={settings.public_subtitle} />
            </div>
            <div className="field">
              <label>URL Logo Aktif</label>
              <input className="input" name="setting.logo_url" defaultValue={settings.logo_url || ""} placeholder="Disimpan otomatis setelah upload logo" readOnly />
              <span className="help">Logo production di-upload melalui Supabase Storage oleh ADMIN.</span>
            </div>
          </div>
          <LogoUploadForm logoUrl={settings.logo_url} />
        </section>
        <section className="form-section">
          <h2>2. Periode & Status Pendaftaran</h2>
          <div className="admin-form-grid">
            <div className="field">
              <label>Status Pendaftaran</label>
              <select className="select" name="setting.registration_mode" defaultValue={settings.registration_mode}>
                <option value="automatic">Otomatis</option>
                <option value="force_open">Paksa Buka</option>
                <option value="force_closed">Paksa Tutup</option>
              </select>
            </div>
            <Field label="Tanggal & Jam Mulai" name="registration_open_at" value={settings.registration_open_at} />
            <Field label="Tanggal & Jam Berakhir" name="registration_close_at" value={settings.registration_close_at} />
            <Field label="Pickup Start Date" name="pickup_start_date" value={settings.pickup_start_date} />
            <Field label="Pickup End Date" name="pickup_end_date" value={settings.pickup_end_date} />
          </div>
        </section>
        <section className="form-section">
          <h2>3. Kuota & Jam Pelayanan</h2>
          <div className="admin-form-grid">
            <NumberField label="Kuota Maksimal per Hari" name="daily_quota" value={settings.daily_quota} />
            <NumberField label="Kuota Pagi" name="morning_quota" value={settings.morning_quota} />
            <Field label="Jam Pelayanan Pagi Mulai" name="morning_start_time" value={settings.morning_start_time} />
            <Field label="Jam Pelayanan Pagi Selesai" name="morning_end_time" value={settings.morning_end_time} />
            <NumberField label="Kuota Siang" name="afternoon_quota" value={settings.afternoon_quota} />
            <Field label="Jam Pelayanan Siang Mulai" name="afternoon_start_time" value={settings.afternoon_start_time} />
            <Field label="Jam Pelayanan Siang Selesai" name="afternoon_end_time" value={settings.afternoon_end_time} />
            <NumberField label="Near-full Threshold (%)" name="near_full_threshold_percent" value={settings.near_full_threshold_percent} />
            <Field label="Prefix Nomor Pendaftaran" name="registration_code_prefix" value={settings.registration_code_prefix} />
          </div>
        </section>
        <section className="form-section">
          <h2>4. Teks Form, Sukses, dan Tutup</h2>
          <div className="admin-form-grid">
            <Field label="Judul Form" name="form_title" value={settings.form_title} />
            <Field label="Pengantar Form" name="form_intro" value={settings.form_intro} />
            <Field label="Teks Tombol Submit" name="submit_button_text" value={settings.submit_button_text} />
            <Field label="Judul Berhasil" name="success_title" value={settings.success_title} />
            <Field label="Pesan Berhasil" name="success_message" value={settings.success_message} />
            <Field label="Instruksi Berhasil" name="success_instruction" value={settings.success_instruction} />
            <Field label="Tombol Kembali" name="success_button_text" value={settings.success_button_text} />
            <Field label="Judul Tutup" name="closed_title" value={settings.closed_title} />
            <Field label="Pesan Tutup" name="closed_message" value={settings.closed_message} />
            <Field label="Kontak Tutup" name="closed_contact" value={settings.closed_contact} />
          </div>
          <div className="field" style={{ marginTop: 18 }}>
            <label>Teks Persetujuan</label>
            <textarea className="textarea" name="setting.agreement_text" defaultValue={settings.agreement_text} />
          </div>
        </section>
        <section className="form-section">
          <button className="btn btn-primary" type="submit"><Save size={18} /> Simpan Pengaturan</button>
        </section>
      </form>
    </AdminPage>
  );
}

function Field({ label, name, value }: { label: string; name: string; value: string }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input className="input" name={`setting.${name}`} defaultValue={value} />
    </div>
  );
}

function NumberField({ label, name, value }: { label: string; name: string; value: number }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input className="input" type="number" min={1} name={`setting.${name}`} defaultValue={value} />
    </div>
  );
}
