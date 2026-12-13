"use client";

import { useRouter } from "next/navigation";
import { completeFollowUpAction, rescheduleFollowUpAction } from "@/app/admin/actions";
import { COPY } from "@/lib/crm/copy";
import { useCrm } from "@/lib/crm/context";
import { toDatetimeLocalIst } from "@/lib/crm/time";
import { useToast } from "./Toast";

export function FollowUpActions({ id, dueAt }: { id: string; dueAt: string }) {
  const toast = useToast();
  const router = useRouter();
  const { mode } = useCrm();
  return (
    <div className="mt-2 flex flex-col items-end gap-2">
      <button
        type="button"
        className="text-sm font-medium text-emerald-700 hover:underline"
        onClick={async () => {
          if (mode === "demo") {
            toast.push(COPY.demo.blocked, "err");
            return;
          }
          const result = await completeFollowUpAction(id);
          if (result.error) toast.push(result.error, "err");
          else {
            toast.push("Marked complete.");
            router.refresh();
          }
        }}
      >
        Mark complete
      </button>
      <form
        className="flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const value = new FormData(e.currentTarget).get("dueAt") as string;
          if (mode === "demo") {
            toast.push(COPY.demo.blocked, "err");
            return;
          }
          const result = await rescheduleFollowUpAction(id, value);
          if (result.error) toast.push(result.error, "err");
          else {
            toast.push("Rescheduled.");
            router.refresh();
          }
        }}
      >
        <input type="datetime-local" name="dueAt" defaultValue={toDatetimeLocalIst(dueAt)} className="admin-field min-h-8 py-1 text-xs" />
        <button className="text-xs font-medium">Reschedule</button>
      </form>
    </div>
  );
}
