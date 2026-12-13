"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CrmSettings } from "@/lib/crm/types";
import { saveCrmSettingsAction } from "@/app/admin/actions";
import { COPY } from "@/lib/crm/copy";
import { useCrm } from "@/lib/crm/context";
import { useToast } from "./Toast";

export function SettingsForm({ settings }: { settings: CrmSettings }) {
  const toast = useToast();
  const router = useRouter();
  const { mode } = useCrm();
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="grid gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        if (mode === "demo") {
          toast.push(COPY.demo.blocked, "err");
          return;
        }
        setBusy(true);
        const result = await saveCrmSettingsAction({
          websiteEnquiryAck: form.get("websiteEnquiryAck") === "on",
          inboundOwnerNotify: form.get("inboundOwnerNotify") === "on",
          followUpReminders: form.get("followUpReminders") === "on",
          arenaAck: form.get("arenaAck"),
          academyAck: form.get("academyAck"),
        });
        setBusy(false);
        if (result.error) toast.push(result.error, "err");
        else {
          toast.push("Settings saved.");
          router.refresh();
        }
      }}
    >
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="websiteEnquiryAck" defaultChecked={settings.automations.website_enquiry_ack} />
        Website enquiry acknowledgement (requires WhatsApp + opt-in)
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="inboundOwnerNotify" defaultChecked={settings.automations.inbound_owner_notify} />
        Record inbound WhatsApp on the CRM dashboard
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="followUpReminders" defaultChecked={settings.automations.follow_up_reminders} />
        Show follow-up reminders on the dashboard
      </label>
      <label>
        <span className="admin-label">Arena acknowledgement</span>
        <textarea name="arenaAck" defaultValue={settings.acknowledgements.arena} className="admin-field min-h-24" />
      </label>
      <label>
        <span className="admin-label">Academy acknowledgement</span>
        <textarea name="academyAck" defaultValue={settings.acknowledgements.academy} className="admin-field min-h-24" />
      </label>
      <p className="text-sm text-[var(--admin-muted)]">Timezone is Asia/Kolkata. Acknowledgements are not sent unless you enable them and WhatsApp is connected.</p>
      <button disabled={busy} className="w-fit rounded-full bg-ember px-5 py-2 text-sm font-semibold text-ink">
        Save automations
      </button>
    </form>
  );
}
