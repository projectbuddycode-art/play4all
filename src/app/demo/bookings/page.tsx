import { parseUnit } from "@/lib/crm/filter";
import { COPY } from "@/lib/crm/copy";
import { BOOKING_LABELS } from "@/lib/crm/constants";
import { formatIst } from "@/lib/crm/time";
import { demoBookings, demoLeads } from "@/lib/demo/data";
import { DEMO_CUSTOMERS } from "@/lib/demo/fixtures";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { BookingStatusControl } from "@/components/admin/BookingStatusControl";
import { EmptyState } from "@/components/admin/EmptyState";

export default async function DemoBookings({ searchParams }: { searchParams: Promise<{ unit?: string }> }) {
  const unit = parseUnit((await searchParams).unit);
  const rows = demoBookings(unit);
  return (
    <div>
      <PageHeader title={COPY.nav.bookings} description={`${COPY.pages.bookings} Sample records only.`} />
      {rows.length === 0 ? (
        <EmptyState title="No sample bookings" body="This demonstration has no matching court bookings for the selected business." />
      ) : (
      <div className="overflow-x-auto rounded-2xl border border-[var(--admin-line)] bg-white">
        <table className="w-full min-w-[48rem] text-left text-sm">
          <thead className="border-b border-[var(--admin-line)] bg-zinc-50 text-[0.7rem] tracking-[0.12em] text-[var(--admin-muted)] uppercase">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Sport</th>
              <th className="px-4 py-3">Preferred</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const lead = demoLeads("all").find((l) => l.id === row.lead_id);
              const customer = DEMO_CUSTOMERS.find((c) => c.id === lead?.customer_id);
              return (
                <tr key={row.id} className="border-b border-[var(--admin-line)] last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-medium">{customer?.full_name}</p>
                    <p className="text-[var(--admin-muted)]">{customer?.phone}</p>
                    <p className="text-xs text-[var(--admin-muted)]">{formatIst(row.created_at, false)}</p>
                  </td>
                  <td className="px-4 py-3 capitalize">{row.sport.replace("-", " ")}</td>
                  <td className="px-4 py-3">
                    {row.preferred_date || "—"}
                    <span className="block text-[var(--admin-muted)]">{row.preferred_time}</span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge value={row.booking_status} label={BOOKING_LABELS[row.booking_status]} />
                    <div className="mt-2">
                      <BookingStatusControl id={row.id} status={row.booking_status} notes={row.owner_notes} />
                    </div>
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
