"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveReminderRulesAction } from "@/app/admin/actions";
import { COPY } from "@/lib/crm/copy";
import { useCrm } from "@/lib/crm/context";
import type { ReminderRules } from "@/lib/crm/membership-reminders";
import { useToast } from "./Toast";

export function ReminderRulesForm({
  rules,
  whatsappConfigured,
}: {
  rules: ReminderRules;
  whatsappConfigured: boolean;
}) {
  const toast = useToast();
  const router = useRouter();
  const { mode } = useCrm();
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="grid gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        if (mode === "demo") {
          toast.push(COPY.demo.blocked, "err");
          return;
        }
        setBusy(true);
        const result = await saveReminderRulesAction({
          days7: form.get("days7") === "on",
          days3: form.get("days3") === "on",
          onExpiry: form.get("onExpiry") === "on",
          afterExpiry: form.get("afterExpiry") === "on",
          autoSend: form.get("autoSend") === "on",
          autoSendConfirmed: form.get("autoSendConfirmed") === "on",
          templateName: String(form.get("templateName") ?? ""),
          templateLanguage: String(form.get("templateLanguage") ?? "en"),
        });
        setBusy(false);
        if (result.error) toast.push(result.error, "err");
        else {
          toast.push("Reminder rules saved.");
          router.refresh();
        }
      }}
    >
      <p className="text-sm text-[var(--admin-muted)]">Choose when a membership should appear as due for a reminder. Messages are never sent in the background until you confirm a send here.</p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="days7" defaultChecked={rules.days7} />
        7 days before expiry
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="days3" defaultChecked={rules.days3} />
        3 days before expiry
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="onExpiry" defaultChecked={rules.onExpiry} />
        On the expiry date
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="afterExpiry" defaultChecked={rules.afterExpiry} />
        After expiry (optional)
      </label>
      <label>
        <span className="admin-label">Approved WhatsApp template name</span>
        <input name="templateName" defaultValue={rules.templateName} className="admin-field" placeholder="membership_expiry_reminder" />
      </label>
      <label>
        <span className="admin-label">Template language</span>
        <input name="templateLanguage" defaultValue={rules.templateLanguage || "en"} className="admin-field max-w-[8rem]" />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="autoSend" defaultChecked={rules.autoSend} disabled={!whatsappConfigured} />
        Enable automatic reminder sending
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="autoSendConfirmed" defaultChecked={rules.autoSendConfirmed} className="mt-1" disabled={!whatsappConfigured} />
        <span>I confirm WhatsApp templates, customer consent and credentials are correctly configured. Automatic sending still requires you to confirm each batch from Membership Reminders.</span>
      </label>
      {!whatsappConfigured ? <p className="text-sm text-amber-800">WhatsApp setup required before automatic sending can be turned on.</p> : null}
      <button disabled={busy} className="w-fit rounded-full bg-ember px-5 py-2 text-sm font-semibold text-ink">
        Save reminder rules
      </button>
    </form>
  );
}
