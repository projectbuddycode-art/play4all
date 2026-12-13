"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createFollowUpAction } from "@/app/admin/actions";
import { COPY } from "@/lib/crm/copy";
import { useCrm } from "@/lib/crm/context";
import { useToast } from "./Toast";

export function FollowUpForm({
  customerId,
  units,
  leads,
}: {
  customerId: string;
  units: { id: string; name: string }[];
  leads: { id: string; interest: string }[];
}) {
  const toast = useToast();
  const router = useRouter();
  const { mode } = useCrm();
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="mt-4 grid gap-3 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        if (mode === "demo") {
          toast.push(COPY.demo.blocked, "err");
          return;
        }
        setBusy(true);
        const result = await createFollowUpAction({
          customerId,
          title: form.get("title"),
          description: form.get("description"),
          dueAt: form.get("dueAt"),
          businessUnitId: form.get("businessUnitId"),
          leadId: form.get("leadId"),
        });
        setBusy(false);
        if (result.error) toast.push(result.error, "err");
        else {
          toast.push(COPY.toast.callback);
          (e.target as HTMLFormElement).reset();
          router.refresh();
        }
      }}
    >
      <label className="block sm:col-span-2">
        <span className="admin-label">Title</span>
        <input name="title" required className="admin-field" />
      </label>
      <label className="block">
        <span className="admin-label">Due (IST)</span>
        <input name="dueAt" type="datetime-local" required className="admin-field" />
      </label>
      <label className="block">
        <span className="admin-label">Business</span>
        <select name="businessUnitId" className="admin-field">
          <option value="">Not set</option>
          {units.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block sm:col-span-2">
        <span className="admin-label">Lead</span>
        <select name="leadId" className="admin-field">
          <option value="">Not linked</option>
          {leads.map((l) => (
            <option key={l.id} value={l.id}>
              {l.interest}
            </option>
          ))}
        </select>
      </label>
      <label className="block sm:col-span-2">
        <span className="admin-label">Notes</span>
        <textarea name="description" className="admin-field min-h-20" />
      </label>
      <button disabled={busy} className="rounded-full bg-ember px-5 py-2 text-sm font-semibold text-ink disabled:opacity-60">
        {busy ? "Saving…" : "Add follow-up"}
      </button>
    </form>
  );
}
