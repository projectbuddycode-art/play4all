import { requireOwner } from "@/lib/crm/auth";
import { parseUnit } from "@/lib/crm/filter";
import { getBusinessUnits, unitIdForFilter } from "@/lib/crm/queries";
import { loadSettings } from "@/lib/crm/settings";
import { one } from "@/lib/crm/rel";
import { whatsappPublicStatus } from "@/lib/whatsapp/config";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { MembershipEditor } from "@/components/admin/MembershipEditor";
import { MembershipRecordsTable } from "@/components/admin/MembershipRecordsTable";

export default async function MembershipsPage({ searchParams }: { searchParams: Promise<{ unit?: string }> }) {
  const { supabase } = await requireOwner();
  const unit = parseUnit((await searchParams).unit);
  const unitId = await unitIdForFilter(supabase, unit);
  const units = await getBusinessUnits(supabase);
  const settings = await loadSettings(supabase);
  const wa = whatsappPublicStatus();
  let q = supabase
    .from("memberships")
    .select("*, customers(id, full_name, phone, marketing_opt_in), business_units(name)")
    .order("created_at", { ascending: false });
  if (unitId) q = q.eq("business_unit_id", unitId);
  const { data } = await q;
  const { data: customers } = await supabase.from("customers").select("id, full_name").order("full_name").limit(100);
  const rows = (data ?? []).map((m) => {
    const customer = one(
      m.customers as { id: string; full_name: string; phone: string; marketing_opt_in: boolean } | { id: string; full_name: string; phone: string; marketing_opt_in: boolean }[] | null,
    );
    const business = one(m.business_units as { name: string } | { name: string }[] | null);
    return {
      id: m.id,
      customer_id: m.customer_id,
      customer_name: customer?.full_name ?? "Unknown",
      phone: customer?.phone ?? "",
      membership_name: m.membership_name,
      amount: m.amount,
      payment_status: m.payment_status,
      start_date: m.start_date,
      expiry_date: m.expiry_date,
      last_notification_at: m.last_notification_at,
      renewed_at: m.renewed_at,
      status: m.status,
      marketing_opt_in: Boolean(customer?.marketing_opt_in),
      business_name: business?.name ?? "",
    };
  });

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
        <MembershipRecordsTable
          rows={rows}
          customerBasePath="/admin"
          whatsappConfigured={wa.configured && !wa.testMode}
          templateName={settings.membershipReminders.templateName}
          templateLanguage={settings.membershipReminders.templateLanguage}
        />
      )}
    </div>
  );
}
