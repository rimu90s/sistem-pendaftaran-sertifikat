import { PublicShell } from "@/components/public/PublicShell";
import { RegistrationForm } from "@/components/public/RegistrationForm";
import { ServiceInfo } from "@/components/public/ServiceInfo";
import { TermsCard } from "@/components/public/TermsCard";
import { getQuestions, getSchedules, getSettings, getTerms, isRegistrationOpen } from "@/lib/data";

export default async function PublicRegistrationPage() {
  const [settings, terms, questions, schedules] = await Promise.all([
    getSettings(),
    getTerms(),
    getQuestions(),
    getSchedules(),
  ]);

  const open = isRegistrationOpen(settings);

  return (
    <PublicShell settings={settings}>
      <main className="public-main">
        <div className="container-public">
          <div className="public-title">
            <h1>{settings.public_title}</h1>
            <p>{settings.public_subtitle}</p>
          </div>
          {open ? (
            <>
              <div className="public-flow" aria-label="Alur pendaftaran">
                <div><strong>1</strong><span>Isi data peserta</span></div>
                <div><strong>2</strong><span>Pilih tanggal</span></div>
                <div><strong>3</strong><span>Pilih sesi</span></div>
                <div><strong>4</strong><span>Simpan nomor pendaftaran</span></div>
              </div>
              <ServiceInfo settings={settings} />
              {settings.show_terms && <TermsCard terms={terms} />}
              <RegistrationForm questions={questions} schedules={schedules} settings={settings} />
            </>
          ) : (
            <section className="card section-card success-center">
              <h2>{settings.closed_title}</h2>
              <p>{settings.closed_message}</p>
              <p>{settings.closed_contact}</p>
            </section>
          )}
        </div>
      </main>
    </PublicShell>
  );
}
