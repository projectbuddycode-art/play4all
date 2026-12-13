"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { updateCustomerAction } from "@/app/admin/actions";
import { COPY } from "@/lib/crm/copy";
import { useCrm } from "@/lib/crm/context";
import { useToast } from "./Toast";

export function CustomerNotes({ id, notes, optIn }: { id: string; notes: string; optIn: boolean }) {
  const [value, setValue] = useState(notes);
  const [marketing, setMarketing] = useState(optIn);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const router = useRouter();
  const { mode } = useCrm();
  return (
    <form
      className="mt-4 space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        if (mode === "demo") {
          toast.push(COPY.demo.blocked, "err");
          return;
        }
        setBusy(true);
        const result = await updateCustomerAction({ id, notes: value, marketingOptIn: marketing });
        setBusy(false);
        if (result.error) toast.push(result.error, "err");
        else {
          toast.push("Customer updated.");
          router.refresh();
        }
      }}
    >
      <label className="block">
        <span className="admin-label">Internal notes</span>
        <textarea value={value} onChange={(e) => setValue(e.target.value)} className="admin-field min-h-24" />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
        Marketing WhatsApp opt-in
      </label>
      <button disabled={busy} className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
        Save
      </button>
    </form>
  );
}
