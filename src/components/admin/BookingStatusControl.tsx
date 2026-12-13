"use client";

import { useRouter } from "next/navigation";
import { BOOKING_STATUSES } from "@/lib/crm/constants";
import { updateBookingAction } from "@/app/admin/actions";
import { COPY } from "@/lib/crm/copy";
import { useCrm } from "@/lib/crm/context";
import { useToast } from "./Toast";
import { ConfirmButton } from "./ConfirmDialog";

export function BookingStatusControl({ id, status, notes }: { id: string; status: string; notes: string }) {
  const toast = useToast();
  const router = useRouter();
  const { mode } = useCrm();

  async function save(next: string) {
    if (mode === "demo") {
      toast.push(COPY.demo.blocked, "err");
      return;
    }
    const result = await updateBookingAction({ id, bookingStatus: next, ownerNotes: notes });
    if (result.error) toast.push(result.error, "err");
    else {
      toast.push(next === "confirmed_by_owner" ? COPY.toast.booking : "Booking updated.");
      router.refresh();
    }
  }

  return (
    <div className="space-y-2">
      <select
        defaultValue={status}
        className="admin-field min-h-8 py-1 text-xs"
        onChange={(e) => {
          if (e.target.value === "confirmed_by_owner") return;
          void save(e.target.value);
        }}
      >
        {BOOKING_STATUSES.filter((s) => s !== "confirmed_by_owner" || status === "confirmed_by_owner").map((s) => (
          <option key={s} value={s}>
            {s.replaceAll("_", " ")}
          </option>
        ))}
      </select>
      {status !== "confirmed_by_owner" && (
        <ConfirmButton
          label="Confirm booking"
          title="Confirm this court booking?"
          body="Only confirm after you have checked availability yourself. This does not check a live court calendar."
          confirmLabel="Confirm as owner"
          tone="default"
          onConfirm={() => save("confirmed_by_owner")}
        />
      )}
    </div>
  );
}
