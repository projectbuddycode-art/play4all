import { requireOwner } from "@/lib/crm/auth";
import { parseUnit } from "@/lib/crm/filter";
import { unitIdForFilter } from "@/lib/crm/queries";
import { one } from "@/lib/crm/rel";
import { whatsappPublicStatus } from "@/lib/whatsapp/config";
import { WhatsAppInbox } from "@/components/admin/whatsapp/Inbox";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";

export default async function WhatsAppPage({
  searchParams,
}: {
  searchParams: Promise<{ unit?: string; c?: string }>;
}) {
  const { supabase } = await requireOwner();
  const sp = await searchParams;
  const unitId = await unitIdForFilter(supabase, parseUnit(sp.unit));
  const status = whatsappPublicStatus();

  let q = supabase
    .from("whatsapp_conversations")
    .select(
      "id, wa_id, unread_count, last_message_at, status, business_unit_id, customer_id, customers(full_name, phone, marketing_opt_in), business_units(name)",
    )
    .order("last_message_at", { ascending: false, nullsFirst: false });
  if (unitId) q = q.eq("business_unit_id", unitId);
  const { data: conversations } = await q;

  const selectedId = sp.c || conversations?.[0]?.id || null;
  let messages: unknown[] = [];
  let lead: { id: string; status: string; interest: string } | null = null;

  if (selectedId) {
    const selected = conversations?.find((c) => c.id === selectedId);
    const { data } = await supabase.from("whatsapp_messages").select("*").eq("conversation_id", selectedId).order("created_at");
    messages = data ?? [];
    if (selected?.customer_id) {
      const { data: latest } = await supabase
        .from("leads")
        .select("id, status, interest")
        .eq("customer_id", selected.customer_id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      lead = latest;
    }
  }

  const { data: templates } = await supabase.from("whatsapp_templates").select("template_name, language, approval_status, category");

  const list = (conversations ?? []).map((c) => ({
    id: c.id,
    wa_id: c.wa_id,
    unread_count: c.unread_count,
    last_message_at: c.last_message_at,
    business_name: one(c.business_units as { name: string } | { name: string }[] | null)?.name ?? null,
    customers: one(
      c.customers as
        | { full_name: string; phone: string; marketing_opt_in: boolean }
        | { full_name: string; phone: string; marketing_opt_in: boolean }[]
        | null,
    ),
  }));

  return (
    <div className="flex h-[calc(100vh-7rem)] flex-col">
      <PageHeader
        title="WhatsApp"
        description="Read customer messages and reply directly from here."
        actions={<StatusBadge value={status.status} />}
      />
      {status.status === "not_configured" && (
        <p className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          WhatsApp is not connected yet. The person who set up this dashboard still needs to connect your business WhatsApp number.
        </p>
      )}
      <WhatsAppInbox
        conversations={list}
        messages={messages as never}
        selectedId={selectedId}
        lead={lead}
        templates={templates ?? []}
        configured={status.configured}
      />
    </div>
  );
}
