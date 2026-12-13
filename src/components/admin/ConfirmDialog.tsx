"use client";

import { useState } from "react";

export function ConfirmButton({
  label,
  title,
  body,
  confirmLabel = "Confirm",
  onConfirm,
  tone = "danger",
  className = "text-sm font-medium text-ember hover:underline",
  disabled = false,
}: {
  label: string;
  title: string;
  body: string;
  confirmLabel?: string;
  tone?: "danger" | "default";
  onConfirm: () => Promise<void> | void;
  className?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <button type="button" className={className} disabled={disabled} onClick={() => setOpen(true)}>
        {label}
      </button>
      {open && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/40 p-4">
          <div role="dialog" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--admin-muted)]">{body}</p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="rounded-full px-4 py-2 text-sm" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                className={`rounded-full px-4 py-2 text-sm font-semibold text-white ${tone === "danger" ? "bg-red-600" : "bg-ember text-ink"}`}
                onClick={async () => {
                  setBusy(true);
                  await onConfirm();
                  setBusy(false);
                  setOpen(false);
                }}
              >
                {confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
