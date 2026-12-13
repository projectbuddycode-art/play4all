import { requireOwner } from "@/lib/crm/auth";
import { loadSettings } from "@/lib/crm/settings";
import { whatsappPublicStatus } from "@/lib/whatsapp/config";
import { getBusinessUnits } from "@/lib/crm/queries";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { ReminderRulesForm } from "@/components/admin/ReminderRulesForm";

export default async function SettingsPage() {
  const { user, supabase } = await requireOwner();
  const [settings, units, status, { data: templates }, { data: logs }] = await Promise.all([
    loadSettings(supabase),
    getBusinessUnits(supabase),
    Promise.resolve(whatsappPublicStatus()),
    supabase.from("whatsapp_templates").select("*").order("template_name"),
    supabase.from("automation_logs").select("id, workflow_name, trigger_type, status, created_at").order("created_at", { ascending: false }).limit(12),
  ]);

  return (
    <div>
      <PageHeader title="Settings" description="Business details, WhatsApp connection and your owner account. Secret keys are never shown after they are saved." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Owner account</h2>
          <p className="mt-2 text-sm">{user.email}</p>
          <p className="mt-1 text-sm text-[var(--admin-muted)]">Only this owner can sign in. There is no public sign-up.</p>
        </Card>
        <Card>
          <h2 className="font-semibold">WhatsApp connection</h2>
          <p className="mt-1 text-sm text-[var(--admin-muted)]">Shows whether your business WhatsApp is connected. Secret keys stay hidden.</p>
          <div className="mt-3 flex items-center gap-2">
            <StatusBadge value={status.status} />
            <span className="text-sm text-[var(--admin-muted)]">{status.configured ? "Connected" : "Not connected yet"}</span>
          </div>
          <ul className="mt-4 space-y-1 text-sm">
            <Row label="Message sending permission" ok={status.accessTokenSet} />
            <Row label="Business WhatsApp number" ok={status.phoneNumberIdSet} />
            <Row label="WhatsApp business account" ok={status.businessAccountIdSet} />
            <Row label="Message security key" ok={status.appSecretSet} />
            <Row label="Connection check word" ok={status.verifyTokenSet} />
          </ul>
          <p className="mt-3 text-sm text-[var(--admin-muted)]">
            Incoming WhatsApp messages arrive at a private connection address. The setup person uses: <code className="rounded bg-zinc-100 px-1">/api/webhooks/whatsapp</code>
          </p>
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Business details</h2>
          <ul className="space-y-2 text-sm">
            {units.map((u) => (
              <li key={u.id}>
                <p className="font-medium">{u.name}</p>
                <p className="text-[var(--admin-muted)]">{u.description}</p>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Message templates</h2>
          {(templates ?? []).length === 0 ? (
            <p className="text-sm text-[var(--admin-muted)]">No ready-made replies yet. After WhatsApp approves them, they will appear here.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {(templates ?? []).map((t) => (
                <li key={t.id} className="flex justify-between">
                  <span>
                    {t.template_name} <span className="text-[var(--admin-muted)]">({t.language})</span>
                  </span>
                  <StatusBadge value={t.approval_status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <Card className="mt-4">
        <h2 className="mb-3 font-semibold">Automations</h2>
        <SettingsForm settings={settings} />
      </Card>
      <Card className="mt-4">
        <h2 className="mb-3 font-semibold">Membership reminder rules</h2>
        <ReminderRulesForm rules={settings.membershipReminders} whatsappConfigured={status.configured && status.status !== "test_mode"} />
      </Card>
      <Card className="mt-4">
        <h2 className="mb-3 font-semibold">Recent automation log</h2>
        {(logs ?? []).length === 0 ? (
          <p className="text-sm text-[var(--admin-muted)]">No automation events yet.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {(logs ?? []).map((l) => (
              <li key={l.id} className="flex justify-between gap-3">
                <span>
                  {l.workflow_name} <span className="text-[var(--admin-muted)]">· {l.trigger_type}</span>
                </span>
                <StatusBadge value={l.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function Row({ label, ok }: { label: string; ok: boolean }) {
  return (
    <li className="flex justify-between">
      <span>{label}</span>
      <span className={ok ? "text-emerald-700" : "text-[var(--admin-muted)]"}>{ok ? "Set" : "Missing"}</span>
    </li>
  );
}
