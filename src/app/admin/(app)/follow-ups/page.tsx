import { requireOwner } from "@/lib/crm/auth";
import { parseUnit } from "@/lib/crm/filter";
import { unitIdForFilter } from "@/lib/crm/queries";
import { istDayBounds, formatIst } from "@/lib/crm/time";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { FollowUpActions } from "@/components/admin/FollowUpActions";

export default async function FollowUpsPage({
  searchParams,
}: {
  searchParams: Promise<{ unit?: string; bucket?: string }>;
}) {
  const { supabase } = await requireOwner();
  const sp = await searchParams;
  const unitId = await unitIdForFilter(supabase, parseUnit(sp.unit));
  const { start, end } = istDayBounds();
  let q = supabase
    .from("follow_ups")
    .select("*, customers(full_name, phone)")
    .order("due_at");
  if (unitId) q = q.eq("business_unit_id", unitId);
  const { data } = await q;
  const all = data ?? [];
  const bucket = sp.bucket || "open";
  const rows = all.filter((f) => {
    if (bucket === "today") return f.status === "open" && f.due_at >= start && f.due_at <= end;
    if (bucket === "overdue") return f.status === "open" && f.due_at < start;
    if (bucket === "upcoming") return f.status === "open" && f.due_at > end;
    if (bucket === "completed") return f.status === "completed";
    return f.status === "open";
  });

  const tabs = [
    { id: "open", label: "Open" },
    { id: "today", label: "Due today" },
    { id: "overdue", label: "Overdue" },
    { id: "upcoming", label: "Upcoming" },
    { id: "completed", label: "Completed" },
  ];

  return (
    <div>
      <PageHeader title="Call Backs" description="People you need to call or message again. Times are shown in India time." />
      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <a
            key={t.id}
            href={`?bucket=${t.id}${sp.unit ? `&unit=${sp.unit}` : ""}`}
            className={`rounded-full px-4 py-2 text-sm font-medium ${bucket === t.id ? "bg-ink text-white" : "bg-white"}`}
          >
            {t.label}
          </a>
        ))}
      </div>
      {rows.length === 0 ? (
        <EmptyState title="Nothing in this list" body="Schedule follow-ups from a customer profile. Duplicate identical reminders are blocked." />
      ) : (
        <ul className="space-y-3">
          {rows.map((f) => {
            const c = f.customers as { full_name?: string; phone?: string } | null;
            const overdue = f.status === "open" && f.due_at < start;
            return (
              <li key={f.id} className="rounded-2xl border border-[var(--admin-line)] bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{f.title}</p>
                    <p className="text-sm text-[var(--admin-muted)]">
                      {c?.full_name} · {c?.phone}
                    </p>
                    {f.description ? <p className="mt-1 text-sm">{f.description}</p> : null}
                  </div>
                  <div className="text-right">
                    <StatusBadge value={overdue ? "high" : f.status} label={overdue ? "Overdue" : f.status} />
                    <p className="mt-1 text-sm text-[var(--admin-muted)]">{formatIst(f.due_at)}</p>
                    {f.status === "open" ? <FollowUpActions id={f.id} dueAt={f.due_at} /> : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
