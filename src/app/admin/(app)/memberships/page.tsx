import { requireOwner } from "@/lib/crm/auth";
import { parseUnit } from "@/lib/crm/filter";
import { getBusinessUnits, unitIdForFilter } from "@/lib/crm/queries";
import { formatIst } from "@/lib/crm/time";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { MembershipEditor } from "@/components/admin/MembershipEditor";

export default async function MembershipsPage({ searchParams }: { searchParams: Promise<{ unit?: string }> }) {
  const { supabase } = await requireOwner();
  const unit = parseUnit((await searchParams).unit);
  const unitId = await unitIdForFilter(supabase, unit);
  const units = await getBusinessUnits(supabase);
  let q = supabase
    .from("memberships")
    .select("*, customers(full_name, phone)")
    .order("created_at", { ascending: false });
  if (unitId) q = q.eq("business_unit_id", unitId);
  const { data } = await q;
  const rows = data ?? [];
  const { data: customers } = await supabase.from("customers").select("id, full_name").order("full_name").limit(100);

  return (
    <div>
      <PageHeader
        title="Memberships"
        description="See your members and their membership status. Plans and prices are what you enter — nothing is invented."
        actions={<MembershipEditor units={units} customers={customers ?? []} />}
      />
      {rows.length === 0 ? (
        <EmptyState title="No memberships" body="Website membership enquiries and records you add will show here." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--admin-line)] bg-white">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <thead className="border-b border-[var(--admin-line)] bg-zinc-50 text-[0.7rem] tracking-[0.12em] text-[var(--admin-muted)] uppercase">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Dates</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => {
                const customer = m.customers as { full_name?: string; phone?: string } | null;
                return (
                  <tr key={m.id} className="border-b border-[var(--admin-line)] last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-medium">{customer?.full_name}</p>
                      <p className="text-[var(--admin-muted)]">{customer?.phone}</p>
                    </td>
                    <td className="px-4 py-3">{m.membership_name || "—"}</td>
                    <td className="px-4 py-3">{m.amount != null ? `₹${m.amount}` : "—"}</td>
                    <td className="px-4 py-3">
                      <StatusBadge value={m.payment_status} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={m.status} />
                    </td>
                    <td className="px-4 py-3 text-[var(--admin-muted)]">
                      {m.start_date || "—"} → {m.expiry_date || "—"}
                      <span className="block text-xs">{formatIst(m.created_at, false)}</span>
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
