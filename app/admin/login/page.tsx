import { LoginForm } from "@/components/admin/AuthForms";
import { Brand } from "@/components/ui/Brand";
import { getSettings } from "@/lib/data";

export default async function AdminLoginPage() {
  const settings = await getSettings();
  return (
    <div className="login-page">
      <main>
        <section className="card login-card">
          <div className="login-brand">
            <Brand companyName={settings.company_name} logoUrl={settings.logo_url} hideTextWhenLogo />
          </div>
          <div className="login-title">
            <p>{settings.system_name}</p>
            <h1>Admin</h1>
            <h2>{settings.public_title}</h2>
            <p>Silakan masuk menggunakan akun administrator yang telah diberikan.</p>
          </div>
          <LoginForm />
        </section>
      </main>
      <footer className="public-footer">
        (c) 2026 {settings.company_name}
        <br />
        {settings.unit_name}
      </footer>
    </div>
  );
}
