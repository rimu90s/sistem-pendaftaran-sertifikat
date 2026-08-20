import { Building2 } from "lucide-react";

export function Brand({
  companyName,
  logoUrl,
  compact = false,
  hideTextWhenLogo = false,
}: {
  companyName: string;
  logoUrl?: string | null;
  compact?: boolean;
  hideTextWhenLogo?: boolean;
}) {
  const showText = !logoUrl || !hideTextWhenLogo;

  return (
    <div className={compact ? "admin-brand" : "brand-row"}>
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="brand-logo" src={logoUrl} alt={`Logo ${companyName}`} />
      ) : (
        <div className="brand-mark" aria-hidden="true">
          <Building2 size={compact ? 30 : 36} strokeWidth={2.4} />
        </div>
      )}
      {showText && <div className={compact ? "admin-brand-name" : "brand-name"}>{companyName}</div>}
    </div>
  );
}
