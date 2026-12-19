"use client";

import React, { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { common } from "@/i18n/ar/common";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** "drawer" slides from the right; used for create and edit forms. */
  variant?: "modal" | "drawer";
  wide?: boolean;
  /** Provide `.dialog__body` / `.dialog__foot` (or a `form.dialog__form` wrapping both). */
  children: React.ReactNode;
}

/** The single overlay used across the app. Native <dialog> gives focus trap, Esc and focus return. */
export function Dialog({ open, onClose, title, description, variant = "modal", wide, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedOnBackdrop = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    const opener = document.activeElement as HTMLElement | null;
    dialog.showModal();
    return () => {
      dialog.close();
      opener?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={`dialog ${variant === "drawer" ? "dialog--drawer" : ""} ${wide ? "dialog--wide" : ""}`}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onClose();
        }
      }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
        if (open && ref.current && !ref.current.open) ref.current.showModal();
      }}
      onMouseDown={(e) => { pressedOnBackdrop.current = e.target === ref.current; }}
      onClick={(e) => { if (pressedOnBackdrop.current && e.target === ref.current) onClose(); }}
    >
      <div className="dialog__head">
        <div className="min-w-0">
          <h2 id={titleId} className="dialog__title">{title}</h2>
          {description && <p className="dialog__desc">{description}</p>}
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label={common.close}>
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
