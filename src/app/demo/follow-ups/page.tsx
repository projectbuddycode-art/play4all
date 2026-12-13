import { parseUnit } from "@/lib/crm/filter";
import { COPY } from "@/lib/crm/copy";
import { formatIst, istDayBounds } from "@/lib/crm/time";
import { demoFollowUps } from "@/lib/demo/data";
import { DEMO_CUSTOMERS } from "@/lib/demo/fixtures";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { FollowUpActions } from "@/components/admin/FollowUpActions";
import { EmptyState } from "@/components/admin/EmptyState";

export default async function DemoFollowUps({ searchParams }: { searchParams: Promise<{ unit?: string; bucket?: string }> }) {
  const sp = await searchParams;
  const { start, end } = istDayBounds();
  const all = demoFollowUps(parseUnit(sp.unit));
  const bucket = sp.bucket || "open";
  const rows = all.filter((f) => {
    if (bucket === "today") return f.status === "open" && f.due_at >= start && f.due_at <= end;
    if (bucket === "overdue") return f.status === "open" && f.due_at < start;
    if (bucket === "upcoming") return f.status === "open" && f.due_at > end;
    if (bucket === "completed") return f.status === "completed";
    return f.status === "open";
  });
  return (
    <div>
      <PageHeader title={COPY.nav.callbacks} description={COPY.pages.callbacks} />
      <div className="mb-4 flex flex-wrap gap-2">
        {["open", "today", "overdue", "upcoming", "completed"].map((id) => (
          <a key={id} href={`?bucket=${id}${sp.unit ? `&unit=${sp.unit}` : ""}`} className={`rounded-full px-4 py-2 text-sm ${bucket === id ? "bg-ink text-white" : "bg-white"}`}>
            {id === "open" ? "Open" : id === "today" ? "Due today" : id[0].toUpperCase() + id.slice(1)}
          </a>
        ))}
      </div>
      {rows.length === 0 ? (
        <EmptyState title="Nothing in this list" body="This demonstration has no matching call backs for this filter." />
      ) : (
      <ul className="space-y-3">
        {rows.map((f) => {
          const c = DEMO_CUSTOMERS.find((x) => x.id === f.customer_id);
          return (
            <li key={f.id} className="rounded-2xl border border-[var(--admin-line)] bg-white p-4">
              <div className="flex justify-between gap-3">
                <div>
                  <p className="font-semibold">{f.title}</p>
                  <p className="text-sm text-[var(--admin-muted)]">{c?.full_name}</p>
                </div>
                <div className="text-right">
                  <StatusBadge value={f.status} />
                  <p className="mt-1 text-sm text-[var(--admin-muted)]">{formatIst(f.due_at)}</p>
                  <FollowUpActions id={f.id} dueAt={f.due_at} />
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
