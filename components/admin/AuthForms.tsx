"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Eye, ShieldCheck, XCircle } from "lucide-react";
import {
  forgotPasswordAction,
  loginAction,
  resetPasswordAction,
  type ActionState,
} from "@/app/actions";

const initialState: ActionState = { ok: false, message: "" };

export function LoginForm() {
  const [state, action] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);
  return (
    <form action={action} className="login-form">
      <div className="field">
        <label htmlFor="email">Email</label>
        <input className="input" id="email" name="email" type="email" placeholder="Masukkan email administrator" />
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <div style={{ position: "relative" }}>
          <input
            className="input"
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Masukkan password"
          />
          <button
            className="icon-button"
            type="button"
            aria-label="Tampilkan password"
            onClick={() => setShowPassword((value) => !value)}
            style={{ position: "absolute", right: 8, top: 6 }}
          >
            <Eye size={22} />
          </button>
        </div>
      </div>
      {state.message && (
        <div className={`alert ${state.ok ? "success" : "error"}`}>
          <XCircle />
          {state.message}
        </div>
      )}
      <SubmitButton label="Masuk" />
      <a href="/admin/forgot-password">Lupa Password?</a>
      <div className="alert">
        <ShieldCheck />
        <span>Halaman ini hanya diperuntukkan bagi petugas yang berwenang.</span>
      </div>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPasswordAction, initialState);
  return (
    <form action={action} className="login-form">
      <div className="field">
        <label htmlFor="email">Email</label>
        <input className="input" id="email" name="email" type="email" placeholder="Masukkan email administrator" />
      </div>
      {state.message && <div className={`alert ${state.ok ? "success" : "error"}`}>{state.message}</div>}
      <SubmitButton label="Kirim Instruksi Reset" />
      <a href="/admin/login">Kembali ke login</a>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action] = useActionState(resetPasswordAction, initialState);
  return (
    <form action={action} className="login-form">
      <div className="field">
        <label htmlFor="password">Password Baru</label>
        <input className="input" id="password" name="password" type="password" placeholder="Minimal 8 karakter" />
      </div>
      {state.message && <div className={`alert ${state.ok ? "success" : "error"}`}>{state.message}</div>}
      <SubmitButton label="Simpan Password Baru" />
    </form>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary btn-wide" type="submit" disabled={pending}>
      {pending ? "Memproses..." : label}
    </button>
  );
}
