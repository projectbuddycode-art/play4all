"use client";

import { useRouter } from "next/navigation";
import { LEAD_STATUSES, STATUS_LABELS } from "@/lib/crm/constants";
import { updateLeadAction } from "@/app/admin/actions";
import { COPY } from "@/lib/crm/copy";
import { useCrm } from "@/lib/crm/context";
import { useToast } from "./Toast";

export function LeadStatusControl({ id, status }: { id: string; status: string }) {
  const toast = useToast();
  const router = useRouter();
  const { mode } = useCrm();
  return (
    <select
      defaultValue={status}
      className="admin-field min-h-8 py-1 text-xs"
      onChange={async (e) => {
        if (mode === "demo") {
          toast.push(COPY.demo.blocked, "err");
          e.target.value = status;
          return;
        }
        const result = await updateLeadAction({ id, status: e.target.value });
        if (result.error) toast.push(result.error, "err");
        else {
          toast.push("Enquiry updated.");
          router.refresh();
        }
      }}
    >
      {LEAD_STATUSES.map((s) => (
        <option key={s} value={s}>
          {STATUS_LABELS[s]}
        </option>
      ))}
    </select>
  );
}
