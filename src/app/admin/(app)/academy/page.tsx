import { requireOwner } from "@/lib/crm/auth";
import { site } from "@/config/site";
import { ADMISSION_LABELS } from "@/lib/crm/constants";
import { formatIst } from "@/lib/crm/time";
import { EmptyState } from "@/components/admin/EmptyState";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { AcademyEditors } from "@/components/admin/AcademyEditors";

export default async function AcademyPage() {
  const { supabase } = await requireOwner();
  const [{ data: students }, { data: batches }, { data: customers }] = await Promise.all([
    supabase.from("academy_students").select("*, customers(full_name, phone)").order("created_at", { ascending: false }),
    supabase.from("academy_batches").select("*").order("created_at"),
    supabase.from("customers").select("id, full_name").order("full_name").limit(100),
  ]);

  return (
    <div>
      <PageHeader
        title={site.academy.name}
        description="Manage students, parents and coaching enquiries. Website batch times are still unconfirmed and are not treated as live schedules."
      />
      {!site.academy.scheduleConfirmed && (
        <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Public website batch times are still unconfirmed. Do not treat them as live academy schedules.
        </p>
      )}
      <AcademyEditors customers={customers ?? []} batches={batches ?? []} />
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="mb-3 font-semibold">Students / enquiries</h2>
          {(students ?? []).length === 0 ? (
            <EmptyState title="No academy records" body="Website coaching enquiries will appear here." />
          ) : (
            <ul className="divide-y divide-[var(--admin-line)]">
              {(students ?? []).map((s) => {
                const c = s.customers as { full_name?: string; phone?: string } | null;
                return (
                  <li key={s.id} className="flex flex-wrap items-start justify-between gap-3 py-3 text-sm">
                    <div>
                      <p className="font-medium">{s.student_name}</p>
                      <p className="text-[var(--admin-muted)]">
                        Guardian: {s.guardian_name || c?.full_name || "—"} · {s.guardian_phone || c?.phone}
                      </p>
                      <p className="text-[var(--admin-muted)]">{s.preferred_batch || "No preferred batch"}</p>
                    </div>
                    <div className="text-right">
                      <StatusBadge value={s.admission_status} label={ADMISSION_LABELS[s.admission_status as keyof typeof ADMISSION_LABELS]} />
                      <p className="mt-1 text-xs text-[var(--admin-muted)]">{formatIst(s.created_at, false)}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Batches</h2>
          {(batches ?? []).length === 0 ? (
            <p className="text-sm text-[var(--admin-muted)]">No batches added yet.</p>
          ) : (
            <ul className="space-y-3 text-sm">
              {(batches ?? []).map((b) => (
                <li key={b.id}>
                  <p className="font-medium">{b.batch_name}</p>
                  <p className="text-[var(--admin-muted)]">
                    {b.days} {b.start_time ? `· ${b.start_time}–${b.end_time}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
