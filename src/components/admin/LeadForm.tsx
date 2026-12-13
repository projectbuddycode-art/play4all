"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { INTERESTS, LEAD_PRIORITIES, LEAD_SOURCES, LEAD_STATUSES } from "@/lib/crm/constants";
import { createLeadAction } from "@/app/admin/actions";
import { COPY } from "@/lib/crm/copy";
import { useCrm } from "@/lib/crm/context";
import { useToast } from "./Toast";
import { IconPlus } from "./icons";

export function LeadForm({ units }: { units: { id: string; name: string }[] }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const router = useRouter();
  const { mode } = useCrm();

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 items-center gap-2 rounded-full bg-ember px-5 text-sm font-semibold text-ink"
      >
        <IconPlus /> Add Enquiry
      </button>
    );
  }

  return (
    <form
      className="rounded-2xl border border-[var(--admin-line)] bg-white p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        if (mode === "demo") {
          toast.push(COPY.demo.blocked, "err");
          return;
        }
        setBusy(true);
        const result = await createLeadAction({
          fullName: form.get("fullName"),
          phone: form.get("phone"),
          email: form.get("email"),
          businessUnitId: form.get("businessUnitId"),
          interest: form.get("interest"),
          source: form.get("source"),
          status: form.get("status"),
          priority: form.get("priority"),
          description: form.get("description"),
          preferredDate: form.get("preferredDate"),
          preferredTime: form.get("preferredTime"),
        });
        setBusy(false);
        if (result.error) {
          toast.push(result.error, "err");
          return;
        }
        toast.push(COPY.toast.enquiry);
        setOpen(false);
        router.refresh();
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Field name="fullName" label="Name" required />
        <Field name="phone" label="Phone" required placeholder="99207 73308" />
        <Field name="email" label="Email" type="email" />
        <label className="block">
          <span className="admin-label">Business</span>
          <select name="businessUnitId" className="admin-field" required>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </label>
        <Select name="interest" label="Interest" options={INTERESTS} />
        <Select name="source" label="Source" options={LEAD_SOURCES} />
        <Select name="status" label="Status" options={LEAD_STATUSES} />
        <Select name="priority" label="Priority" options={LEAD_PRIORITIES} />
        <Field name="preferredDate" label="Preferred date" type="date" />
        <Field name="preferredTime" label="Preferred time" />
        <label className="block sm:col-span-2">
          <span className="admin-label">Description</span>
          <textarea name="description" className="admin-field min-h-24" />
        </label>
      </div>
      <div className="mt-4 flex gap-2">
        <button type="submit" disabled={busy} className="rounded-full bg-ember px-5 py-2 text-sm font-semibold text-ink disabled:opacity-60">
          {busy ? "Saving…" : "Save lead"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="rounded-full px-4 py-2 text-sm">
          Cancel
        </button>
      </div>
    </form>
  );
}

function Field({ name, label, type = "text", required, placeholder }: { name: string; label: string; type?: string; required?: boolean; placeholder?: string }) {
  return (
    <label className="block">
      <span className="admin-label">{label}</span>
      <input name={name} type={type} required={required} placeholder={placeholder} className="admin-field" />
    </label>
  );
}

function Select({ name, label, options }: { name: string; label: string; options: readonly string[] }) {
  return (
    <label className="block">
      <span className="admin-label">{label}</span>
      <select name={name} className="admin-field">
        {options.map((o) => (
          <option key={o} value={o}>
            {o.replaceAll("-", " ").replaceAll("_", " ")}
          </option>
        ))}
      </select>
    </label>
  );
}
