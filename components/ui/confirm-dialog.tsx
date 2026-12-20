"use client";

import { useEffect, useId, useRef } from "react";

export function ConfirmDialog({
  open, title, message, confirmLabel, busy, error, onCancel, onConfirm,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  busy: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const messageId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={messageId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xl backdrop:bg-forest/55 sm:p-6"
    >
      <h2 id={titleId} className="break-words text-xl font-bold tracking-tight">{title}</h2>
      <p id={messageId} className="mt-2 break-words text-sm text-muted-foreground">{message}</p>
      {error && <p role="alert" className="mt-3 text-sm text-red-800">{error}</p>}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button ref={cancelRef} type="button" disabled={busy} onClick={onCancel} className="min-h-11 rounded-md border border-border px-4 text-sm font-semibold hover:bg-background disabled:opacity-50">
          Cancel
        </button>
        <button type="button" disabled={busy} onClick={onConfirm} className="min-h-11 rounded-md bg-red-800 px-4 text-sm font-bold text-white hover:bg-red-900 disabled:opacity-50">
          {busy ? "Working..." : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
