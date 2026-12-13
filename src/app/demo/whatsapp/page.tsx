import { parseUnit } from "@/lib/crm/filter";
import { COPY } from "@/lib/crm/copy";
import { demoConversations, demoLeads, demoMessages, demoTemplates } from "@/lib/demo/data";
import { WhatsAppInbox } from "@/components/admin/whatsapp/Inbox";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";

export default async function DemoWhatsApp({ searchParams }: { searchParams: Promise<{ unit?: string; c?: string }> }) {
  const sp = await searchParams;
  const conversations = demoConversations(parseUnit(sp.unit));
  const selectedId = sp.c || conversations[0]?.id || null;
  const messages = selectedId ? demoMessages(selectedId) : [];
  const convo = conversations.find((c) => c.id === selectedId);
  const lead = convo ? demoLeads("all").find((l) => l.customer_id === convo.customer_id) ?? null : null;
  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <PageHeader title={COPY.nav.whatsapp} description={COPY.pages.whatsapp} actions={<StatusBadge value="test_mode" label="Sample only" />} />
      <p className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">{COPY.demo.composer}</p>
      <WhatsAppInbox
        conversations={conversations as never}
        messages={messages as never}
        selectedId={selectedId}
        lead={lead ? { id: lead.id, status: lead.status, interest: lead.interest } : null}
        templates={demoTemplates()}
        configured={false}
      />
    </div>
  );
}
