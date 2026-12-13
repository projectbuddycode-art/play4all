import Link from "next/link";
import { requireOwner } from "@/lib/crm/auth";
import { parseUnit } from "@/lib/crm/filter";
import { getBusinessUnits, listLeads, unitIdForFilter } from "@/lib/crm/queries";
import { INTEREST_LABELS, LEAD_SOURCES, LEAD_STATUSES, PAGE_SIZE, SOURCE_LABELS, STATUS_LABELS } from "@/lib/crm/constants";
import { formatIst } from "@/lib/crm/time";
import { LeadForm } from "@/components/admin/LeadForm";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState } from "@/components/admin/EmptyState";
import { LeadStatusControl } from "@/components/admin/LeadStatusControl";
import { EnquiryKanban } from "@/components/admin/Kanban";
import { COPY } from "@/lib/crm/copy";
import { one } from "@/lib/crm/rel";

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ unit?: string; q?: string; status?: string; source?: string; page?: string }>;
}) {
  const { supabase } = await requireOwner();
  const sp = await searchParams;
  const unit = parseUnit(sp.unit);
  const unitId = await unitIdForFilter(supabase, unit);
  const units = await getBusinessUnits(supabase);
  const page = Number(sp.page || "1") || 1;
  const { rows, count } = await listLeads(supabase, {
    unitId,
    q: sp.q,
    status: sp.status,
    source: sp.source,
    page,
  });
  const pages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return (
    <div>
      <PageHeader
        title={COPY.nav.enquiries}
        description={COPY.pages.enquiries}
        actions={<LeadForm units={units} />}
      />

      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={sp.q} placeholder="Search description or interest" className="admin-field max-w-xs min-h-10" />
        <select name="status" defaultValue={sp.status ?? ""} className="admin-field max-w-[10rem] min-h-10">
          <option value="">All statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <select name="source" defaultValue={sp.source ?? ""} className="admin-field max-w-[10rem] min-h-10">
          <option value="">All sources</option>
          {LEAD_SOURCES.map((s) => (
            <option key={s} value={s}>
              {SOURCE_LABELS[s]}
            </option>
          ))}
        </select>
        {sp.unit ? <input type="hidden" name="unit" value={sp.unit} /> : null}
        <button className="rounded-full border border-[var(--admin-line)] bg-white px-4 text-sm font-medium">Filter</button>
      </form>

      {rows.length === 0 ? (
        <EmptyState title="No enquiries yet" body="When someone writes from the website or WhatsApp, they will appear here." />
      ) : (
        <>
        <div className="mb-6">
          <EnquiryKanban
            customerBasePath="/admin"
            rows={rows.map((row) => ({
              id: row.id,
              status: row.status,
              interest: row.interest,
              created_at: row.created_at,
              customer: one(row.customer as { id: string; full_name: string; phone: string } | { id: string; full_name: string; phone: string }[] | null),
            }))}
          />
        </div>
        <div className="overflow-x-auto rounded-2xl border border-[var(--admin-line)] bg-white">
          <table className="w-full min-w-[56rem] text-left text-sm">
            <thead className="border-b border-[var(--admin-line)] bg-zinc-50 text-[0.7rem] tracking-[0.12em] text-[var(--admin-muted)] uppercase">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Business</th>
                <th className="px-4 py-3">Interest</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const customer = one(row.customer as { id: string; full_name: string; phone: string } | { id: string; full_name: string; phone: string }[] | null);
                const unitRow = one(row.business_unit as { name: string } | { name: string }[] | null);
                return (
                  <tr key={row.id} className="border-b border-[var(--admin-line)] last:border-0">
                    <td className="px-4 py-3">
                      <Link href={`/admin/customers/${customer?.id}`} className="font-medium hover:text-ember">
                        {customer?.full_name}
                      </Link>
                      <p className="text-[var(--admin-muted)]">{customer?.phone}</p>
                    </td>
                    <td className="px-4 py-3">{unitRow?.name}</td>
                    <td className="px-4 py-3">{INTEREST_LABELS[row.interest as keyof typeof INTEREST_LABELS] ?? row.interest}</td>
                    <td className="px-4 py-3 capitalize">{row.source.replace("_", " ")}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-2">
                        <StatusBadge value={row.status} label={STATUS_LABELS[row.status as keyof typeof STATUS_LABELS]} />
                        <LeadStatusControl id={row.id} status={row.status} />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--admin-muted)]">{formatIst(row.created_at)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}

      {pages > 1 && (
        <div className="mt-4 flex gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`?page=${p}${sp.q ? `&q=${encodeURIComponent(sp.q)}` : ""}${sp.status ? `&status=${sp.status}` : ""}`}
              className={`grid size-9 place-items-center rounded-full text-sm ${p === page ? "bg-ember text-ink" : "bg-white"}`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
