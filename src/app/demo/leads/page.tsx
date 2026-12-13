import { parseUnit } from "@/lib/crm/filter";
import { COPY } from "@/lib/crm/copy";
import { INTEREST_LABELS, SOURCE_LABELS, STATUS_LABELS } from "@/lib/crm/constants";
import { formatIst } from "@/lib/crm/time";
import { demoLeads, demoUnits } from "@/lib/demo/data";
import { DEMO_CUSTOMERS } from "@/lib/demo/fixtures";
import { EnquiryKanban } from "@/components/admin/Kanban";
import { EmptyState } from "@/components/admin/EmptyState";
import { LeadForm } from "@/components/admin/LeadForm";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import Link from "next/link";

export default async function DemoLeads({ searchParams }: { searchParams: Promise<{ unit?: string; q?: string }> }) {
  const sp = await searchParams;
  const unit = parseUnit(sp.unit);
  let rows = demoLeads(unit);
  if (sp.q) {
    const q = sp.q.toLowerCase();
    rows = rows.filter((r) => {
      const customer = DEMO_CUSTOMERS.find((c) => c.id === r.customer_id);
      return (
        r.interest.includes(q) ||
        r.description.toLowerCase().includes(q) ||
        (customer?.full_name.toLowerCase().includes(q) ?? false) ||
        (customer?.phone.includes(q) ?? false)
      );
    });
  }
  const withCustomer = rows.map((r) => ({
    ...r,
    customer: DEMO_CUSTOMERS.find((c) => c.id === r.customer_id) ?? null,
    business: demoUnits().find((u) => u.id === r.business_unit_id),
  }));

  return (
    <div>
      <PageHeader title={COPY.nav.enquiries} description={`${COPY.pages.enquiries} Sample records only.`} actions={<LeadForm units={demoUnits()} />} />
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={sp.q} placeholder="Search name, number or interest" className="admin-field max-w-xs min-h-10" />
        {sp.unit ? <input type="hidden" name="unit" value={sp.unit} /> : null}
        <button className="rounded-full border border-[var(--admin-line)] bg-white px-4 text-sm font-medium">Search</button>
      </form>
      {withCustomer.length === 0 ? (
        <EmptyState title="No sample enquiries" body="This demonstration has no matching records." />
      ) : (
        <>
          <EnquiryKanban
            customerBasePath="/demo"
            rows={withCustomer.map((r) => ({
              id: r.id,
              status: r.status,
              interest: r.interest,
              created_at: r.created_at,
              customer: r.customer,
            }))}
          />
          <div className="mt-6 overflow-x-auto rounded-2xl border border-[var(--admin-line)] bg-white">
            <table className="w-full min-w-[48rem] text-left text-sm">
              <thead className="border-b border-[var(--admin-line)] bg-zinc-50 text-[0.7rem] tracking-[0.12em] text-[var(--admin-muted)] uppercase">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Business</th>
                  <th className="px-4 py-3">Interest</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">When</th>
                </tr>
              </thead>
              <tbody>
                {withCustomer.map((r) => (
                  <tr key={r.id} className="border-b border-[var(--admin-line)] last:border-0">
                    <td className="px-4 py-3">
                      <Link href={`/demo/customers/${r.customer_id}`} className="font-medium hover:text-ember">
                        {r.customer?.full_name}
                      </Link>
                      <p className="text-[var(--admin-muted)]">{r.customer?.phone}</p>
                    </td>
                    <td className="px-4 py-3">{r.business?.name}</td>
                    <td className="px-4 py-3">{INTEREST_LABELS[r.interest]}</td>
                    <td className="px-4 py-3">{SOURCE_LABELS[r.source]}</td>
                    <td className="px-4 py-3">
                      <StatusBadge value={r.status} label={STATUS_LABELS[r.status]} />
                    </td>
                    <td className="px-4 py-3 text-[var(--admin-muted)]">{formatIst(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
