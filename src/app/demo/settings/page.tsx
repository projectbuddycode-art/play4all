import { COPY } from "@/lib/crm/copy";
import { DEFAULT_SETTINGS } from "@/lib/crm/settings";
import { demoUnits } from "@/lib/demo/data";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { ReminderRulesForm } from "@/components/admin/ReminderRulesForm";

export default function DemoSettings() {
  return (
    <div>
      <PageHeader title={COPY.nav.settings} description="This demonstration cannot change real settings or send messages." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Business details</h2>
          <p className="mt-2 text-sm text-[var(--admin-muted)]">Your two businesses, shown as sample names only.</p>
          <ul className="mt-3 space-y-2 text-sm">
            {demoUnits().map((u) => (
              <li key={u.id}>
                <p className="font-medium">{u.name}</p>
                <p className="text-[var(--admin-muted)]">{u.description}</p>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="font-semibold">WhatsApp connection</h2>
          <p className="mt-2 text-sm text-[var(--admin-muted)]">In the real dashboard this shows whether your WhatsApp business number is connected. Sample view: not connected.</p>
        </Card>
        <Card>
          <h2 className="font-semibold">Message templates</h2>
          <p className="mt-2 text-sm text-[var(--admin-muted)]">Ready-made replies you can send after WhatsApp approves them. None are sent from this demonstration.</p>
        </Card>
        <Card>
          <h2 className="font-semibold">Owner account</h2>
          <p className="mt-2 text-sm text-[var(--admin-muted)]">The real dashboard is locked to one owner email. This preview does not sign anyone in.</p>
        </Card>
      </div>
      <Card className="mt-4">
        <h2 className="mb-3 font-semibold">Data and security</h2>
        <p className="mb-4 text-sm text-[var(--admin-muted)]">Saving is turned off here so nothing in the live business can change.</p>
        <SettingsForm settings={DEFAULT_SETTINGS} />
      </Card>
      <Card className="mt-4">
        <h2 className="mb-3 font-semibold">Membership reminder rules</h2>
        <p className="mb-4 text-sm text-[var(--admin-muted)]">Sample switches only. Saving and sending are turned off here.</p>
        <ReminderRulesForm rules={DEFAULT_SETTINGS.membershipReminders} whatsappConfigured={false} />
      </Card>
    </div>
  );
}
