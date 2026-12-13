"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ADMISSION_STATUSES } from "@/lib/crm/constants";
import { upsertAcademyBatchAction, upsertAcademyStudentAction } from "@/app/admin/actions";
import { COPY } from "@/lib/crm/copy";
import { useCrm } from "@/lib/crm/context";
import { useToast } from "./Toast";

export function AcademyEditors({
  customers,
  batches,
}: {
  customers: { id: string; full_name: string }[];
  batches: { id: string; batch_name: string }[];
}) {
  const toast = useToast();
  const router = useRouter();
  const { mode } = useCrm();
  const [busy, setBusy] = useState<"s" | "b" | null>(null);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form
        className="rounded-2xl border border-[var(--admin-line)] bg-white p-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          if (mode === "demo") {
            toast.push(COPY.demo.blocked, "err");
            return;
          }
          setBusy("s");
          const result = await upsertAcademyStudentAction({
            customerId: form.get("customerId"),
            studentName: form.get("studentName"),
            guardianName: form.get("guardianName"),
            guardianPhone: form.get("guardianPhone"),
            preferredBatch: form.get("preferredBatch"),
            admissionStatus: form.get("admissionStatus"),
            notes: form.get("notes"),
          });
          setBusy(null);
          if (result.error) toast.push(result.error, "err");
          else {
            toast.push(COPY.toast.academy);
            router.refresh();
          }
        }}
      >
        <h2 className="font-semibold">Add student / enquiry</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label>
            <span className="admin-label">Linked customer</span>
            <select name="customerId" required className="admin-field">
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="admin-label">Student name</span>
            <input name="studentName" required className="admin-field" />
          </label>
          <label>
            <span className="admin-label">Guardian name</span>
            <input name="guardianName" className="admin-field" />
          </label>
          <label>
            <span className="admin-label">Guardian phone</span>
            <input name="guardianPhone" className="admin-field" />
          </label>
          <label>
            <span className="admin-label">Preferred batch</span>
            <input name="preferredBatch" className="admin-field" list="batch-names" />
            <datalist id="batch-names">
              {batches.map((b) => (
                <option key={b.id} value={b.batch_name} />
              ))}
            </datalist>
          </label>
          <label>
            <span className="admin-label">Admission</span>
            <select name="admissionStatus" className="admin-field">
              {ADMISSION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button disabled={busy === "s"} className="mt-3 rounded-full bg-ember px-5 py-2 text-sm font-semibold text-ink">
          Save student
        </button>
      </form>

      <form
        className="rounded-2xl border border-[var(--admin-line)] bg-white p-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          if (mode === "demo") {
            toast.push(COPY.demo.blocked, "err");
            return;
          }
          setBusy("b");
          const result = await upsertAcademyBatchAction({
            batchName: form.get("batchName"),
            days: form.get("days"),
            startTime: form.get("startTime"),
            endTime: form.get("endTime"),
            capacity: form.get("capacity"),
            active: true,
          });
          setBusy(null);
          if (result.error) toast.push(result.error, "err");
          else {
            toast.push("Batch saved.");
            router.refresh();
          }
        }}
      >
        <h2 className="font-semibold">Add batch</h2>
        <div className="mt-3 grid gap-3">
          <label>
            <span className="admin-label">Name</span>
            <input name="batchName" required className="admin-field" />
          </label>
          <label>
            <span className="admin-label">Days</span>
            <input name="days" className="admin-field" placeholder="Monday – Friday" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label>
              <span className="admin-label">Start</span>
              <input type="time" name="startTime" className="admin-field" />
            </label>
            <label>
              <span className="admin-label">End</span>
              <input type="time" name="endTime" className="admin-field" />
            </label>
          </div>
        </div>
        <button disabled={busy === "b"} className="mt-3 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white">
          Save batch
        </button>
      </form>
    </div>
  );
}
