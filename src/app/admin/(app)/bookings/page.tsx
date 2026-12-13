import { requireOwner } from "@/lib/crm/auth";
import { parseUnit } from "@/lib/crm/filter";
import { unitIdForFilter } from "@/lib/crm/queries";
import { BOOKING_LABELS } from "@/lib/crm/constants";
import { formatIst } from "@/lib/crm/time";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { BookingStatusControl } from "@/components/admin/BookingStatusControl";
import { one } from "@/lib/crm/rel";

export default async function BookingsPage({ searchParams }: { searchParams: Promise<{ unit?: string }> }) {
  const { supabase } = await requireOwner();
  const { unit } = await searchParams;
  const unitId = await unitIdForFilter(supabase, parseUnit(unit));
  let q = supabase
    .from("court_enquiries")
    .select(
      "id, sport, preferred_date, preferred_time, booking_status, owner_notes, created_at, leads!inner(id, business_unit_id, customers(full_name, phone))",
    )
    .order("created_at", { ascending: false });
  if (unitId) q = q.eq("leads.business_unit_id", unitId);
  const { data } = await q;
  const rows = data ?? [];

  return (
    <div>
      <PageHeader
        title="Bookings"
        description="View court enquiries and bookings confirmed by you. You are the only person who can mark a booking as confirmed."
      />
      {rows.length === 0 ? (
        <EmptyState title="No court enquiries" body="Badminton, pickleball and table tennis enquiries from the website or WhatsApp will appear here." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--admin-line)] bg-white">
          <table className="w-full min-w-[52rem] text-left text-sm">
            <thead className="border-b border-[var(--admin-line)] bg-zinc-50 text-[0.7rem] tracking-[0.12em] text-[var(--admin-muted)] uppercase">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Sport</th>
                <th className="px-4 py-3">Preferred</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Notes</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const lead = one(
                  row.leads as
                    | { customers?: { full_name?: string; phone?: string } | { full_name?: string; phone?: string }[] }
                    | { customers?: { full_name?: string; phone?: string } | { full_name?: string; phone?: string }[] }[]
                    | null,
                );
                const customer = one(lead?.customers);
                return (
                  <tr key={row.id} className="border-b border-[var(--admin-line)] last:border-0 align-top">
                    <td className="px-4 py-3">
                      <p className="font-medium">{customer?.full_name}</p>
                      <p className="text-[var(--admin-muted)]">{customer?.phone}</p>
                      <p className="text-xs text-[var(--admin-muted)]">{formatIst(row.created_at, false)}</p>
                    </td>
                    <td className="px-4 py-3 capitalize">{row.sport.replace("-", " ")}</td>
                    <td className="px-4 py-3">
                      {row.preferred_date || "—"}
                      <span className="block text-[var(--admin-muted)]">{row.preferred_time || "Any time"}</span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={row.booking_status} label={BOOKING_LABELS[row.booking_status as keyof typeof BOOKING_LABELS]} />
                      <div className="mt-2">
                        <BookingStatusControl id={row.id} status={row.booking_status} notes={row.owner_notes} />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--admin-muted)]">{row.owner_notes || "—"}</td>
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
