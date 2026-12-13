import { parseUnit } from "@/lib/crm/filter";
import { COPY } from "@/lib/crm/copy";
import { demoMemberships, demoCustomers, demoUnits } from "@/lib/demo/data";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { MembershipEditor } from "@/components/admin/MembershipEditor";
import { EmptyState } from "@/components/admin/EmptyState";

export default async function DemoMemberships({ searchParams }: { searchParams: Promise<{ unit?: string }> }) {
  const unit = parseUnit((await searchParams).unit);
  const rows = demoMemberships(unit);
  return (
    <div>
      <PageHeader title={COPY.nav.memberships} description={`${COPY.pages.memberships} Sample amounts only.`} actions={<MembershipEditor units={demoUnits()} customers={demoCustomers()} />} />
      {rows.length === 0 ? (
        <EmptyState title="No sample memberships" body="This demonstration has no matching memberships for the selected business." />
      ) : (
      <div className="overflow-x-auto rounded-2xl border border-[var(--admin-line)] bg-white">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-[var(--admin-line)] bg-zinc-50 text-[0.7rem] tracking-[0.12em] text-[var(--admin-muted)] uppercase">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => {
              const c = demoCustomers().find((x) => x.id === m.customer_id);
              return (
                <tr key={m.id} className="border-b border-[var(--admin-line)] last:border-0">
                  <td className="px-4 py-3">{c?.full_name}</td>
                  <td className="px-4 py-3">{m.membership_name || "—"}</td>
                  <td className="px-4 py-3">{m.amount != null ? `₹${m.amount}` : "—"}</td>
                  <td className="px-4 py-3">
                    <StatusBadge value={m.payment_status} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge value={m.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
}
