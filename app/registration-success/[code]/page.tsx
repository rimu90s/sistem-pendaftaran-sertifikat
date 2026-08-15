import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Check, ClipboardList, Info, UserRound } from "lucide-react";
import { PublicShell } from "@/components/public/PublicShell";
import { getRegistrationByCode, getSettings, getSuccessDocuments } from "@/lib/data";
import { displayPhone, formatDate, formatTimeRange } from "@/lib/format";

export default async function RegistrationSuccessPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const [settings, registration, documents] = await Promise.all([
    getSettings(),
    getRegistrationByCode(decodeURIComponent(code)),
    getSuccessDocuments(),
  ]);

  if (!registration) notFound();

  return (
    <PublicShell settings={settings}>
      <main>
        <section className="card success-shell">
          <div className="success-center">
            <div className="success-icon">
              <Check size={58} />
            </div>
            <h1>{settings.success_title}</h1>
            <p>{settings.success_message}</p>
            <p>{settings.success_instruction}</p>
          </div>

          <div className="code-box">
            <div>Nomor Pendaftaran</div>
            <strong>{registration.registration_code}</strong>
            <p>Nomor ini dapat digunakan sebagai referensi saat pengambilan sertifikat.</p>
          </div>

          <h2>
            <UserRound /> Detail Pendaftaran
          </h2>
          <div className="detail-list">
            <span>Nama Peserta</span>
            <span>:</span>
            <strong>{registration.full_name}</strong>
            <span>Nomor Pegawai</span>
            <span>:</span>
            <strong>{registration.employee_number}</strong>
            <span>Nomor Handphone</span>
            <span>:</span>
            <strong>{displayPhone(registration.phone)}</strong>
          </div>

          <div className="green-panel">
            <h2>
              <CalendarDays /> Jadwal Pengambilan
            </h2>
            <div className="detail-grid">
              <strong>{formatDate(registration.schedules?.schedule_date || "")}</strong>
              <div>
                <strong>Jam Pelayanan</strong>
                <br />
                {registration.service_slots
                  ? formatTimeRange(
                      registration.service_slots.start_time,
                      registration.service_slots.end_time,
                    )
                  : "-"}
              </div>
            </div>
          </div>

          <div className="blue-panel">
            <h2>
              <ClipboardList /> Dokumen yang Perlu Dibawa
            </h2>
            <ul>
              {documents.map((item) => (
                <li key={item.id}>{item.content}</li>
              ))}
            </ul>
            <p>Mohon datang sesuai dengan tanggal dan jam pelayanan yang telah ditentukan.</p>
          </div>

          <div className="alert">
            <Info />
            <span>Pastikan data dan jadwal di atas sudah sesuai. Untuk informasi lebih lanjut, silakan menghubungi {settings.unit_name}.</span>
          </div>

          <p>
            <Link className="btn btn-primary btn-wide" href="/">
              {settings.success_button_text}
            </Link>
          </p>
        </section>
      </main>
    </PublicShell>
  );
}
