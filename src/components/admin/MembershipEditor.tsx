"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MEMBERSHIP_STATUSES, PAYMENT_STATUSES } from "@/lib/crm/constants";
import { upsertMembershipAction } from "@/app/admin/actions";
import { COPY } from "@/lib/crm/copy";
import { useCrm } from "@/lib/crm/context";
import { useToast } from "./Toast";
import { IconPlus } from "./icons";

export function MembershipEditor({
  units,
  customers,
}: {
  units: { id: string; name: string }[];
  customers: { id: string; full_name: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const router = useRouter();
  const { mode } = useCrm();
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex h-11 items-center gap-2 rounded-full bg-ember px-5 text-sm font-semibold text-ink">
        <IconPlus /> Add record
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
        const result = await upsertMembershipAction({
          customerId: form.get("customerId"),
          businessUnitId: form.get("businessUnitId"),
          membershipName: form.get("membershipName"),
          status: form.get("status"),
          paymentStatus: form.get("paymentStatus"),
          amount: form.get("amount"),
          startDate: form.get("startDate"),
          expiryDate: form.get("expiryDate"),
          notes: form.get("notes"),
        });
        setBusy(false);
        if (result.error) toast.push(result.error, "err");
        else {
          toast.push(COPY.toast.member);
          setOpen(false);
          router.refresh();
        }
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          <span className="admin-label">Customer</span>
          <select name="customerId" required className="admin-field">
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.full_name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="admin-label">Business</span>
          <select name="businessUnitId" required className="admin-field">
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="admin-label">Plan name</span>
          <input name="membershipName" className="admin-field" placeholder="Owner-defined" />
        </label>
        <label>
          <span className="admin-label">Amount (₹)</span>
          <input name="amount" className="admin-field" inputMode="decimal" />
        </label>
        <label>
          <span className="admin-label">Status</span>
          <select name="status" className="admin-field">
            {MEMBERSHIP_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="admin-label">Payment</span>
          <select name="paymentStatus" className="admin-field">
            {PAYMENT_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="admin-label">Start</span>
          <input type="date" name="startDate" className="admin-field" />
        </label>
        <label>
          <span className="admin-label">Expiry</span>
          <input type="date" name="expiryDate" className="admin-field" />
        </label>
      </div>
      <div className="mt-3 flex gap-2">
        <button disabled={busy} className="rounded-full bg-ember px-5 py-2 text-sm font-semibold text-ink">
          Save
        </button>
        <button type="button" onClick={() => setOpen(false)} className="text-sm">
          Cancel
        </button>
      </div>
    </form>
  );
}
