"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

export function AdminToast() {
  const searchParams = useSearchParams();
  const notice = searchParams.get("notice");
  const error = searchParams.get("error");
  const message = error || notice;
  const messageKey = `${error ? "error" : "notice"}:${message || ""}`;
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);
  const visible = Boolean(message) && dismissedKey !== messageKey;

  useEffect(() => {
    if (message) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      const timer = window.setTimeout(() => setDismissedKey(messageKey), 5200);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [message, messageKey]);

  if (!visible) return null;

  const isError = Boolean(error);
  return (
    <div className={`admin-toast ${isError ? "error" : "success"}`} role="status" aria-live="polite">
      {isError ? <AlertCircle size={22} /> : <CheckCircle2 size={22} />}
      <span>{message}</span>
      <button aria-label="Tutup notifikasi" className="icon-btn toast-close" onClick={() => setDismissedKey(messageKey)} type="button">
        <X size={18} />
      </button>
    </div>
  );
}
