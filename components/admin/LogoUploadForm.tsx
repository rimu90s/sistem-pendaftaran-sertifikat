"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Upload } from "lucide-react";
import { uploadLogoAction, type ActionState } from "@/app/actions";

const initialState: ActionState = { ok: false, message: "" };

export function LogoUploadForm({ logoUrl }: { logoUrl: string | null }) {
  const [state, action] = useActionState(uploadLogoAction, initialState);
  return (
    <form action={action} className="admin-card" style={{ padding: 18, marginTop: 18 }}>
      <div className="table-header">
        <div>
          <h3>Logo Perusahaan</h3>
          <p>Upload, preview, dan replace logo aktif. Format PNG, JPG, WEBP, atau SVG. Maksimal 2 MB.</p>
        </div>
        {logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt="Logo aktif" style={{ maxWidth: 180, maxHeight: 72, objectFit: "contain" }} />
        )}
      </div>
      <div className="admin-form-grid">
        <div className="field">
          <label>Pilih File Logo</label>
          <input className="input" type="file" name="logo" accept="image/png,image/jpeg,image/webp,image/svg+xml" />
        </div>
        <div className="field" style={{ alignSelf: "end" }}>
          <SubmitLogoButton />
        </div>
      </div>
      {state.message && <div className={`alert ${state.ok ? "success" : "error"}`}>{state.message}</div>}
    </form>
  );
}

function SubmitLogoButton() {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-secondary" type="submit" disabled={pending}>
      <Upload size={18} />
      {pending ? "Meng-upload..." : "Upload / Replace Logo"}
    </button>
  );
}
