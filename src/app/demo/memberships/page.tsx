import { parseUnit } from "@/lib/crm/filter";
import { COPY } from "@/lib/crm/copy";
import { demoCustomers, demoMemberships, demoUnits } from "@/lib/demo/data";
import { PageHeader } from "@/components/admin/PageHeader";
import { MembershipEditor } from "@/components/admin/MembershipEditor";
import { MembershipRecordsTable } from "@/components/admin/MembershipRecordsTable";
import { EmptyState } from "@/components/admin/EmptyState";

export default async function DemoMemberships({ searchParams }: { searchParams: Promise<{ unit?: string }> }) {
  const unit = parseUnit((await searchParams).unit);
  const memberships = demoMemberships(unit);
  const customers = demoCustomers();
  const units = demoUnits();
  const rows = memberships.map((m) => {
    const c = customers.find((x) => x.id === m.customer_id);
    const business = units.find((u) => u.id === m.business_unit_id);
    return {
      id: m.id,
      customer_id: m.customer_id,
      customer_name: c?.full_name ?? "Unknown",
      phone: c?.phone ?? "",
      membership_name: m.membership_name,
      amount: m.amount,
      payment_status: m.payment_status,
      start_date: m.start_date,
      expiry_date: m.expiry_date,
      last_notification_at: m.last_notification_at,
      renewed_at: m.renewed_at,
      status: m.status,
      marketing_opt_in: Boolean(c?.marketing_opt_in),
      business_name: business?.name ?? "",
    };
  });

  return (
    <div>
      <PageHeader title={COPY.nav.memberships} description={`${COPY.pages.memberships} Sample amounts only.`} actions={<MembershipEditor units={units} customers={customers} />} />
      {rows.length === 0 ? (
        <EmptyState title="No sample memberships" body="This demonstration has no matching memberships for the selected business." />
      ) : (
        <MembershipRecordsTable rows={rows} customerBasePath="/demo" whatsappConfigured={false} />
      )}
    </div>
  );
}
