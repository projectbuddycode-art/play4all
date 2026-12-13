"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { copyMembershipReminderAction, notifyMembershipAction } from "@/app/admin/actions";
import { COPY } from "@/lib/crm/copy";
import { useCrm } from "@/lib/crm/context";
import { LIFECYCLE_LABELS, type MembershipLifecycle } from "@/lib/crm/membership-reminders";
import { formatIst } from "@/lib/crm/time";
import { useToast } from "./Toast";
import { StatusBadge } from "./StatusBadge";

export type MembershipNotifyTarget = {
  id: string;
  customer_name: string;
  phone: string;
  expiry_date: string | null;
  preview: string;
  in_window: boolean;
  marketing_opt_in: boolean;
  already_notified: boolean;
  lifecycle: MembershipLifecycle;
};

export function NotifyMembershipButton({
  row,
  whatsappConfigured,
  templateName = "",
  templateLanguage = "en",
}: {
  row: MembershipNotifyTarget;
  whatsappConfigured: boolean;
  templateName?: string;
  templateLanguage?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="text-sm font-semibold text-ember hover:underline" onClick={() => setOpen(true)}>
        Notify Customer
      </button>
      {open ? (
        <NotifyMembershipDialog
          row={row}
          whatsappConfigured={whatsappConfigured}
          templateName={templateName}
          templateLanguage={templateLanguage}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}

export function NotifyMembershipDialog({
  row,
  whatsappConfigured,
  templateName = "",
  templateLanguage = "en",
  onClose,
}: {
  row: MembershipNotifyTarget;
  whatsappConfigured: boolean;
  templateName?: string;
  templateLanguage?: string;
  onClose: () => void;
}) {
  const toast = useToast();
  const router = useRouter();
  const { mode } = useCrm();
  const [body, setBody] = useState(row.preview);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ status: string; at?: string | null; error?: string } | null>(null);

  async function copyText() {
    try {
      await navigator.clipboard.writeText(body);
    } catch {
      /* clipboard may be blocked; still offer the on-screen text */
    }
  }

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/40 p-4">
      <div role="dialog" aria-labelledby="notify-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <h2 id="notify-title" className="text-lg font-semibold">
          Notify {row.customer_name}
        </h2>
        <p className="mt-1 text-sm text-[var(--admin-muted)]">
          WhatsApp / contact: <span className="font-medium text-[var(--admin-ink)]">{row.phone || "No number on file"}</span>
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <StatusBadge value={row.lifecycle} label={LIFECYCLE_LABELS[row.lifecycle]} />
          {row.already_notified ? <StatusBadge value="completed" label="Already reminded" /> : null}
        </div>
        <p className="mt-3 text-sm text-[var(--admin-muted)]">
          {row.in_window
            ? "This customer messaged you in the last 24 hours, so a normal WhatsApp message can be sent."
            : "Outside the 24-hour messaging window. An approved WhatsApp template is required to send."}
        </p>
        {!row.marketing_opt_in ? (
          <p className="mt-2 text-sm text-amber-800">This customer has not agreed to receive marketing messages.</p>
        ) : null}
        {!whatsappConfigured ? (
          <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">WhatsApp setup required. You can still copy the message and send it yourself.</p>
        ) : null}

        <label className="mt-4 block">
          <span className="admin-label">Message preview</span>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} className="admin-field min-h-48" />
        </label>

        {result ? (
          <p className="mt-3 text-sm">
            Last attempt: <strong>{result.status}</strong>
            {result.at ? ` · ${formatIst(result.at)}` : ""}
            {result.error ? ` · ${result.error}` : ""}
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button type="button" className="rounded-full px-4 py-2 text-sm" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="rounded-full border border-[var(--admin-line)] px-4 py-2 text-sm font-semibold"
            onClick={async () => {
              await copyText();
              if (mode === "demo") {
                toast.push("Sample message copied. Nothing was sent.");
                setResult({ status: "copied (sample)" });
                return;
              }
              setBusy(true);
              const copied = await copyMembershipReminderAction({ membershipId: row.id, body });
              setBusy(false);
              if (copied.error) toast.push(copied.error, "err");
              else {
                toast.push(COPY.toast.reminderCopied);
                setResult({ status: "copied" });
                router.refresh();
              }
            }}
          >
            Copy message
          </button>
          <button
            type="button"
            disabled={busy}
            className="rounded-full bg-ember px-4 py-2 text-sm font-semibold text-ink disabled:opacity-60"
            onClick={async () => {
              if (mode === "demo") {
                toast.push(COPY.demo.blocked, "err");
                return;
              }
              setBusy(true);
              const sent = await notifyMembershipAction({
                membershipId: row.id,
                body,
                confirmed: true,
                templateName,
                templateLanguage,
              });
              setBusy(false);
              if (sent.setupRequired) {
                await copyText();
                toast.push(sent.error || "WhatsApp setup required", "err");
                setResult({ status: "not sent", error: sent.error });
                return;
              }
              if (!sent.ok) {
                toast.push(sent.error || "The reminder was not sent.", "err");
                setResult({ status: "failed", error: sent.error });
                return;
              }
              toast.push(COPY.toast.reminder);
              setResult({ status: "sent", at: sent.sentAt });
              router.refresh();
            }}
          >
            Send reminder
          </button>
        </div>
      </div>
    </div>
  );
}
