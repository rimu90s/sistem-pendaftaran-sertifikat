import { ResetPasswordForm } from "@/components/admin/AuthForms";
import { Brand } from "@/components/ui/Brand";
import { getSettings } from "@/lib/data";

export default async function ResetPasswordPage() {
  const settings = await getSettings();
  return (
    <div className="login-page">
      <main>
        <section className="card login-card">
          <div className="login-brand">
            <Brand companyName={settings.company_name} logoUrl={settings.logo_url} hideTextWhenLogo />
          </div>
          <div className="login-title">
            <h1 style={{ fontSize: 42 }}>Password Baru</h1>
            <p>Buat password baru untuk akun administrator.</p>
          </div>
          <ResetPasswordForm />
        </section>
      </main>
      <footer className="public-footer">(c) 2026 {settings.company_name}</footer>
    </div>
  );
}
