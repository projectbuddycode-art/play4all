import type { SupabaseClient } from "@supabase/supabase-js";
import { findOrCreateCustomer } from "@/lib/crm/enquiry";
import { isCourtInterest } from "@/lib/crm/constants";
import { phoneFromWaId } from "@/lib/crm/phone";
import { loadSettings } from "@/lib/crm/settings";
import { isOptOutText } from "./crypto";
import { classifyInbound } from "./automation";

type MetaChange = {
  value?: {
    messaging_product?: string;
    metadata?: { phone_number_id?: string };
    contacts?: { profile?: { name?: string }; wa_id?: string }[];
    messages?: MetaMessage[];
    statuses?: MetaStatus[];
  };
};

type MetaMessage = {
  id: string;
  from: string;
  timestamp: string;
  type: string;
  text?: { body?: string };
  button?: { text?: string };
  interactive?: { button_reply?: { title?: string }; list_reply?: { title?: string } };
};

type MetaStatus = {
  id: string;
  status: string;
  timestamp: string;
  errors?: { title?: string; message?: string }[];
};

function messageBody(msg: MetaMessage) {
  if (msg.text?.body) return msg.text.body;
  if (msg.button?.text) return msg.button.text;
  if (msg.interactive?.button_reply?.title) return msg.interactive.button_reply.title;
  if (msg.interactive?.list_reply?.title) return msg.interactive.list_reply.title;
  return `[${msg.type} message]`;
}

async function markEvent(
  supabase: SupabaseClient,
  eventKey: string,
  eventType: string,
  payload: unknown,
  status: string,
  error?: string,
) {
  await supabase.from("whatsapp_webhook_events").upsert(
    {
      event_key: eventKey,
      event_type: eventType,
      payload,
      processing_status: status,
      processed_at: new Date().toISOString(),
      error_details: error ?? null,
    },
    { onConflict: "event_key" },
  );
}

export async function processWhatsAppPayload(supabase: SupabaseClient, payload: unknown) {
  if (!payload || typeof payload !== "object") return { processed: 0 };
  const root = payload as { object?: string; entry?: { changes?: MetaChange[] }[] };
  if (root.object !== "whatsapp_business_account" || !Array.isArray(root.entry)) {
    return { processed: 0 };
  }

  let processed = 0;
  for (const entry of root.entry) {
    for (const change of entry.changes ?? []) {
      const value = change.value;
      if (!value) continue;
      for (const msg of value.messages ?? []) {
        await processInbound(supabase, msg, value.contacts?.[0]?.profile?.name);
        processed += 1;
      }
      for (const status of value.statuses ?? []) {
        await processStatus(supabase, status);
        processed += 1;
      }
    }
  }
  return { processed };
}

async function processInbound(supabase: SupabaseClient, msg: MetaMessage, profileName?: string) {
  const eventKey = `in:${msg.id}`;
  const { data: existing } = await supabase
    .from("whatsapp_webhook_events")
    .select("id, processing_status")
    .eq("event_key", eventKey)
    .maybeSingle();
  if (existing?.processing_status === "processed") {
    await markEvent(supabase, eventKey, "inbound", msg, "duplicate");
    return;
  }

  try {
    const body = messageBody(msg);
    const phone = phoneFromWaId(msg.from);
    const name = profileName?.trim() || (phone ? phone.display : msg.from);
    const customer = await findOrCreateCustomer(supabase, {
      name,
      phone: msg.from,
      source: "whatsapp",
    });

    if (isOptOutText(body)) {
      await supabase
        .from("customers")
        .update({
          marketing_opt_in: false,
          marketing_opt_in_source: "whatsapp_stop",
        })
        .eq("id", customer.id);
    }

    const classification = await classifyInbound(body);
    const { data: unit } = await supabase
      .from("business_units")
      .select("id")
      .eq("slug", classification.slug)
      .maybeSingle();

    const { data: conversation } = await supabase
      .from("whatsapp_conversations")
      .upsert(
        {
          customer_id: customer.id,
          business_unit_id: unit?.id ?? null,
          wa_id: msg.from,
          status: "open",
          last_message_at: new Date(Number(msg.timestamp) * 1000).toISOString(),
        },
        { onConflict: "wa_id" },
      )
      .select("id, unread_count")
      .single();

    if (!conversation) throw new Error("Could not upsert conversation.");

    await supabase.from("whatsapp_messages").upsert(
      {
        conversation_id: conversation.id,
        meta_message_id: msg.id,
        direction: "in",
        message_type: msg.type || "text",
        body,
        status: "received",
        sent_at: new Date(Number(msg.timestamp) * 1000).toISOString(),
      },
      { onConflict: "meta_message_id" },
    );

    await supabase
      .from("whatsapp_conversations")
      .update({ unread_count: (conversation.unread_count ?? 0) + 1 })
      .eq("id", conversation.id);

    const { data: openLead } = await supabase
      .from("leads")
      .select("id")
      .eq("customer_id", customer.id)
      .in("status", ["new", "contacted", "interested"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    let leadId = openLead?.id as string | undefined;
    if (!leadId && unit?.id) {
      const { data: lead } = await supabase
        .from("leads")
        .insert({
          customer_id: customer.id,
          business_unit_id: unit.id,
          interest: classification.interest,
          source: "whatsapp",
          status: "new",
          description: body.slice(0, 500),
        })
        .select("id")
        .single();
      leadId = lead?.id;
      if (leadId && isCourtInterest(classification.interest)) {
        await supabase.from("court_enquiries").insert({
          lead_id: leadId,
          sport: classification.interest,
          booking_status: "new",
          owner_notes: "Created from inbound WhatsApp.",
        });
      }
      if (leadId && classification.interest === "membership") {
        await supabase.from("memberships").insert({
          customer_id: customer.id,
          business_unit_id: unit.id,
          status: "pending",
          payment_status: "unpaid",
          notes: "Created from inbound WhatsApp.",
        });
      }
      if (leadId && classification.interest === "academy") {
        await supabase.from("academy_students").insert({
          customer_id: customer.id,
          student_name: name,
          guardian_name: name,
          guardian_phone: phone?.display ?? msg.from,
          admission_status: "new_enquiry",
          notes: "Created from inbound WhatsApp.",
        });
      }
    }

    if (leadId) {
      await supabase.from("lead_activities").insert({
        lead_id: leadId,
        activity_type: "whatsapp",
        description: "Inbound WhatsApp message.",
        metadata: { preview: body.slice(0, 140) },
      });
    }

    const settings = await loadSettings(supabase);
    if (settings.automations.inbound_owner_notify) {
      await supabase.from("automation_logs").insert({
        workflow_name: "inbound_owner_notify",
        trigger_type: "whatsapp_inbound",
        status: "queued",
        details: { conversation_id: conversation.id, customer_id: customer.id },
      });
    }

    await markEvent(supabase, eventKey, "inbound", msg, "processed");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Inbound processing failed.";
    await markEvent(supabase, eventKey, "inbound", msg, "error", message);
  }
}

async function processStatus(supabase: SupabaseClient, status: MetaStatus) {
  const eventKey = `st:${status.id}:${status.status}`;
  const { data: existing } = await supabase
    .from("whatsapp_webhook_events")
    .select("processing_status")
    .eq("event_key", eventKey)
    .maybeSingle();
  if (existing?.processing_status === "processed") {
    await markEvent(supabase, eventKey, "status", status, "duplicate");
    return;
  }

  try {
    const stamp = new Date(Number(status.timestamp) * 1000).toISOString();
    const patch: Record<string, unknown> = { status: status.status };
    if (status.status === "sent") patch.sent_at = stamp;
    if (status.status === "delivered") patch.delivered_at = stamp;
    if (status.status === "read") patch.read_at = stamp;
    if (status.status === "failed") {
      patch.error_details = status.errors?.[0]?.title || status.errors?.[0]?.message || "Delivery failed.";
    }
    await supabase.from("whatsapp_messages").update(patch).eq("meta_message_id", status.id);
    await markEvent(supabase, eventKey, "status", status, "processed");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Status processing failed.";
    await markEvent(supabase, eventKey, "status", status, "error", message);
  }
}
