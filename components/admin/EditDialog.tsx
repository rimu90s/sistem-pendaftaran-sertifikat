"use client";

import { useState } from "react";
import { X } from "lucide-react";

export function EditDialog({
  label,
  title,
  wide = false,
  children,
}: {
  label: string;
  title: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button className="btn btn-link" type="button" onClick={() => setOpen(true)}>
        {label}
      </button>
      {open && (
        <div className="edit-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}>
          <div className={`edit-dialog ${wide ? "wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
            <div className="edit-dialog-header">
              <h3>{title}</h3>
              <button className="icon-btn" type="button" aria-label="Tutup jendela edit" onClick={() => setOpen(false)}>
                <X size={20} />
              </button>
            </div>
            {children}
          </div>
        </div>
      )}
    </>
  );
}
