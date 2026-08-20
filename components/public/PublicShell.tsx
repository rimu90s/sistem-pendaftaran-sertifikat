import { Brand } from "@/components/ui/Brand";
import type { AppSettings } from "@/types/app";

export function PublicShell({
  settings,
  children,
}: {
  settings: AppSettings;
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="public-header">
        <div className="container-public">
          <Brand companyName={settings.company_name} logoUrl={settings.logo_url} hideTextWhenLogo />
        </div>
      </header>
      {children}
      <footer className="public-footer">
        <div className="container-public">
          <div>(c) 2026 {settings.company_name}</div>
          <div>{settings.public_footer || settings.unit_name}</div>
        </div>
      </footer>
    </>
  );
}
