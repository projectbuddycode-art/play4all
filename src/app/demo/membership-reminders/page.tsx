import { COPY } from "@/lib/crm/copy";
import { parseUnit } from "@/lib/crm/filter";
import { DEFAULT_SETTINGS } from "@/lib/crm/settings";
import { summariseMemberships } from "@/lib/crm/membership-reminders";
import { demoCustomers, demoMembershipNotifications, demoReminderRows } from "@/lib/demo/data";
import { PageHeader } from "@/components/admin/PageHeader";
import { MembershipRemindersBoard } from "@/components/admin/MembershipRemindersBoard";

export default async function DemoMembershipRemindersPage({ searchParams }: { searchParams: Promise<{ unit?: string }> }) {
  const unit = parseUnit((await searchParams).unit);
  const rows = demoReminderRows(unit);
  const customers = demoCustomers();
  const history = demoMembershipNotifications().map((note) => ({
    ...note,
    customer_name: customers.find((c) => c.id === note.customer_id)?.full_name,
  }));

  return (
    <div>
      <PageHeader title={COPY.nav.reminders} description={`${COPY.pages.reminders} Sample records only. Nothing is sent.`} />
      <MembershipRemindersBoard
        rows={rows}
        rules={DEFAULT_SETTINGS.membershipReminders}
        whatsappConfigured={false}
        summary={summariseMemberships(rows)}
        history={history}
        customerBasePath="/demo"
      />
    </div>
  );
}
