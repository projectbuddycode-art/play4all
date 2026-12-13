import { requireOwner } from "@/lib/crm/auth";
import { COPY } from "@/lib/crm/copy";
import { parseUnit } from "@/lib/crm/filter";
import { listMembershipNotifications, listMembershipReminderRows, unitIdForFilter } from "@/lib/crm/queries";
import { loadSettings } from "@/lib/crm/settings";
import { summariseMemberships } from "@/lib/crm/membership-reminders";
import { whatsappPublicStatus } from "@/lib/whatsapp/config";
import { PageHeader } from "@/components/admin/PageHeader";
import { MembershipRemindersBoard } from "@/components/admin/MembershipRemindersBoard";

export default async function MembershipRemindersPage({ searchParams }: { searchParams: Promise<{ unit?: string }> }) {
  const { supabase } = await requireOwner();
  const unit = parseUnit((await searchParams).unit);
  const unitId = await unitIdForFilter(supabase, unit);
  const settings = await loadSettings(supabase);
  const wa = whatsappPublicStatus();
  let rows: Awaited<ReturnType<typeof listMembershipReminderRows>> = [];
  try {
    rows = await listMembershipReminderRows(supabase, unitId);
  } catch {
    rows = [];
  }
  const history = (
    await Promise.all(
      [...new Set(rows.map((row) => row.customer_id))].slice(0, 20).map(async (customerId) => {
        const notes = await listMembershipNotifications(supabase, customerId);
        const name = rows.find((row) => row.customer_id === customerId)?.customer_name;
        return notes.map((note) => ({ ...note, customer_name: name }));
      }),
    )
  )
    .flat()
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));

  return (
    <div>
      <PageHeader title={COPY.nav.reminders} description={COPY.pages.reminders} />
      <MembershipRemindersBoard
        rows={rows}
        rules={settings.membershipReminders}
        whatsappConfigured={wa.configured && !wa.testMode}
        summary={summariseMemberships(rows)}
        history={history}
        customerBasePath="/admin"
      />
    </div>
  );
}
