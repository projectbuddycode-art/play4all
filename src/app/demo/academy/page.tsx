import { COPY } from "@/lib/crm/copy";
import { ADMISSION_LABELS } from "@/lib/crm/constants";
import { demoBatches, demoCustomers, demoStudents } from "@/lib/demo/data";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { AcademyEditors } from "@/components/admin/AcademyEditors";

export default function DemoAcademy() {
  const students = demoStudents("academy");
  const batches = demoBatches();
  return (
    <div>
      <PageHeader title={COPY.nav.academy} description={`${COPY.pages.academy} Sample records only.`} />
      <AcademyEditors customers={demoCustomers()} batches={batches} />
      <Card className="mt-6">
        <h2 className="mb-3 font-semibold">Batches</h2>
        <p className="mb-3 text-sm text-[var(--admin-muted)]">Training groups and their usual times. Sample only.</p>
        <ul className="divide-y divide-[var(--admin-line)]">
          {batches.map((b) => (
            <li key={b.id} className="py-3 text-sm">
              <p className="font-medium">{b.batch_name}</p>
              <p className="text-[var(--admin-muted)]">
                {b.days} · {b.start_time}–{b.end_time} · {b.capacity} places
              </p>
            </li>
          ))}
        </ul>
      </Card>
      <Card className="mt-6">
        <h2 className="mb-3 font-semibold">Students / enquiries</h2>
        <ul className="divide-y divide-[var(--admin-line)]">
          {students.map((s) => (
            <li key={s.id} className="flex justify-between py-3 text-sm">
              <div>
                <p className="font-medium">{s.student_name}</p>
                <p className="text-[var(--admin-muted)]">Parent: {s.guardian_name || "—"}</p>
              </div>
              <StatusBadge value={s.admission_status} label={ADMISSION_LABELS[s.admission_status]} />
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
