import { ForgotPasswordForm } from "@/components/admin/AuthForms";
import { Brand } from "@/components/ui/Brand";
import { getSettings } from "@/lib/data";

export default async function ForgotPasswordPage() {
  const settings = await getSettings();
  return (
    <div className="login-page">
      <main>
        <section className="card login-card">
          <div className="login-brand">
            <Brand companyName={settings.company_name} logoUrl={settings.logo_url} hideTextWhenLogo />
          </div>
          <div className="login-title">
            <h1 style={{ fontSize: 42 }}>Reset Password</h1>
            <p>Masukkan email administrator untuk menerima instruksi reset password.</p>
          </div>
          <ForgotPasswordForm />
        </section>
      </main>
      <footer className="public-footer">(c) 2026 {settings.company_name}</footer>
    </div>
  );
}
