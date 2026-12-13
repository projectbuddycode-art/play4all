"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/crm/auth";
import { findOrCreateCustomer } from "@/lib/crm/enquiry";
import { isCourtInterest } from "@/lib/crm/constants";
import { fromDatetimeLocalIst } from "@/lib/crm/time";
import { loadSettings, saveSettings, type CrmSettings } from "@/lib/crm/settings";
import { normalizeCrmPhone } from "@/lib/crm/phone";
import {
  academyBatchSchema,
  academyStudentSchema,
  bookingUpdateSchema,
  customerUpdateSchema,
  followUpSchema,
  leadCreateSchema,
  leadUpdateSchema,
  membershipSchema,
  outboundTemplateSchema,
  outboundTextSchema,
  settingsSchema,
} from "@/lib/validation/crm";
import { sendTemplateMessage, sendTextMessage, extractMessageId } from "@/lib/whatsapp/client";
import { withinCustomerServiceWindow } from "@/lib/whatsapp/window";
import { whatsappEnv } from "@/lib/whatsapp/config";

function revalidateCrm() {
  revalidatePath("/admin");
  revalidatePath("/admin/leads");
  revalidatePath("/admin/customers");
  revalidatePath("/admin/bookings");
  revalidatePath("/admin/memberships");
  revalidatePath("/admin/academy");
  revalidatePath("/admin/follow-ups");
  revalidatePath("/admin/whatsapp");
  revalidatePath("/admin/settings");
}

export async function createLeadAction(input: unknown) {
  const { supabase } = await requireOwner();
  const parsed = leadCreateSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid lead." };

  const customer = await findOrCreateCustomer(supabase, {
    name: parsed.data.fullName,
    phone: parsed.data.phone,
    email: parsed.data.email || undefined,
    source: parsed.data.source,
  });

  const { data: lead, error } = await supabase
    .from("leads")
    .insert({
      customer_id: customer.id,
      business_unit_id: parsed.data.businessUnitId,
      interest: parsed.data.interest,
      source: parsed.data.source,
      status: parsed.data.status,
      priority: parsed.data.priority,
      description: parsed.data.description,
    })
    .select("id")
    .single();
  if (error || !lead) return { error: error?.message ?? "Could not create lead." };

  await supabase.from("lead_activities").insert({
    lead_id: lead.id,
    activity_type: "created",
    description: "Lead created by owner.",
  });

  if (isCourtInterest(parsed.data.interest)) {
    await supabase.from("court_enquiries").insert({
      lead_id: lead.id,
      sport: parsed.data.interest,
      preferred_date: parsed.data.preferredDate || null,
      preferred_time: parsed.data.preferredTime || null,
    });
  }
  revalidateCrm();
  return { ok: true, id: lead.id as string };
}

export async function updateLeadAction(input: unknown) {
  const { supabase } = await requireOwner();
  const parsed = leadUpdateSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid update." };

  const { data: current } = await supabase.from("leads").select("*").eq("id", parsed.data.id).single();
  if (!current) return { error: "Lead not found." };

  const patch: Record<string, unknown> = {};
  if (parsed.data.interest) patch.interest = parsed.data.interest;
  if (parsed.data.priority) patch.priority = parsed.data.priority;
  if (parsed.data.description !== undefined) patch.description = parsed.data.description;
  if (parsed.data.businessUnitId) patch.business_unit_id = parsed.data.businessUnitId;
  if (parsed.data.status && parsed.data.status !== current.status) {
    patch.status = parsed.data.status;
    patch.converted_at = parsed.data.status === "converted" ? new Date().toISOString() : null;
    await supabase.from("lead_activities").insert({
      lead_id: parsed.data.id,
      activity_type: "status_change",
      description: `Status changed from ${current.status} to ${parsed.data.status}.`,
    });
  }

  const { error } = await supabase.from("leads").update(patch).eq("id", parsed.data.id);
  if (error) return { error: error.message };
  revalidateCrm();
  return { ok: true };
}

export async function addLeadNoteAction(leadId: string, note: string) {
  const { supabase } = await requireOwner();
  const text = note.trim();
  if (!text) return { error: "Note cannot be empty." };
  const { data: lead } = await supabase.from("leads").select("id, description").eq("id", leadId).single();
  if (!lead) return { error: "Lead not found." };
  await supabase.from("leads").update({ description: [lead.description, text].filter(Boolean).join("\n\n") }).eq("id", leadId);
  await supabase.from("lead_activities").insert({
    lead_id: leadId,
    activity_type: "note",
    description: text,
  });
  revalidateCrm();
  return { ok: true };
}

export async function updateCustomerAction(input: unknown) {
  const { supabase } = await requireOwner();
  const parsed = customerUpdateSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid customer." };
  const patch: Record<string, unknown> = {};
  if (parsed.data.fullName) patch.full_name = parsed.data.fullName;
  if (parsed.data.phone) {
    const phone = normalizeCrmPhone(parsed.data.phone);
    if (!phone) return { error: "Invalid phone." };
    patch.phone = phone.display;
    patch.normalized_phone = phone.e164;
  }
  if (parsed.data.email !== undefined) patch.email = parsed.data.email || null;
  if (parsed.data.notes !== undefined) patch.notes = parsed.data.notes;
  if (parsed.data.marketingOptIn !== undefined) {
    patch.marketing_opt_in = parsed.data.marketingOptIn;
    patch.marketing_opt_in_at = parsed.data.marketingOptIn ? new Date().toISOString() : null;
    patch.marketing_opt_in_source = parsed.data.marketingOptIn ? "owner" : "owner_removed";
  }
  const { error } = await supabase.from("customers").update(patch).eq("id", parsed.data.id);
  if (error) return { error: error.message };
  revalidateCrm();
  return { ok: true };
}

export async function createFollowUpAction(input: unknown) {
  const { supabase } = await requireOwner();
  const parsed = followUpSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid follow-up." };
  const dueAt = fromDatetimeLocalIst(parsed.data.dueAt);
  if (!dueAt) return { error: "Invalid due date." };

  const { data: open } = await supabase
    .from("follow_ups")
    .select("id")
    .eq("customer_id", parsed.data.customerId)
    .eq("status", "open")
    .eq("title", parsed.data.title)
    .eq("due_at", dueAt)
    .maybeSingle();
  if (open) return { error: "An identical follow-up already exists." };

  const { error } = await supabase.from("follow_ups").insert({
    customer_id: parsed.data.customerId,
    lead_id: parsed.data.leadId || null,
    business_unit_id: parsed.data.businessUnitId || null,
    title: parsed.data.title,
    description: parsed.data.description,
    due_at: dueAt,
    status: "open",
  });
  if (error) return { error: error.message };
  if (parsed.data.leadId) {
    await supabase.from("lead_activities").insert({
      lead_id: parsed.data.leadId,
      activity_type: "follow_up",
      description: `Follow-up scheduled: ${parsed.data.title}`,
    });
  }
  revalidateCrm();
  return { ok: true };
}

export async function completeFollowUpAction(id: string) {
  const { supabase } = await requireOwner();
  const { error } = await supabase
    .from("follow_ups")
    .update({ status: "completed", completed_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidateCrm();
  return { ok: true };
}

export async function rescheduleFollowUpAction(id: string, dueAtLocal: string) {
  const { supabase } = await requireOwner();
  const dueAt = fromDatetimeLocalIst(dueAtLocal);
  if (!dueAt) return { error: "Invalid due date." };
  const { error } = await supabase.from("follow_ups").update({ due_at: dueAt, status: "open", completed_at: null }).eq("id", id);
  if (error) return { error: error.message };
  revalidateCrm();
  return { ok: true };
}

export async function updateBookingAction(input: unknown) {
  const { supabase } = await requireOwner();
  const parsed = bookingUpdateSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid booking." };
  const { error } = await supabase
    .from("court_enquiries")
    .update({
      booking_status: parsed.data.bookingStatus,
      owner_notes: parsed.data.ownerNotes ?? "",
    })
    .eq("id", parsed.data.id);
  if (error) return { error: error.message };
  revalidateCrm();
  return { ok: true };
}

export async function upsertMembershipAction(input: unknown) {
  const { supabase } = await requireOwner();
  const parsed = membershipSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid membership." };
  const amount = parsed.data.amount ? Number(parsed.data.amount) : null;
  const row = {
    customer_id: parsed.data.customerId,
    business_unit_id: parsed.data.businessUnitId,
    membership_name: parsed.data.membershipName || "",
    status: parsed.data.status,
    payment_status: parsed.data.paymentStatus,
    amount: Number.isFinite(amount) ? amount : null,
    start_date: parsed.data.startDate || null,
    expiry_date: parsed.data.expiryDate || null,
    notes: parsed.data.notes || "",
  };
  const { error } = parsed.data.id
    ? await supabase.from("memberships").update(row).eq("id", parsed.data.id)
    : await supabase.from("memberships").insert(row);
  if (error) return { error: error.message };
  revalidateCrm();
  return { ok: true };
}

export async function upsertAcademyStudentAction(input: unknown) {
  const { supabase } = await requireOwner();
  const parsed = academyStudentSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid student." };
  const row = {
    customer_id: parsed.data.customerId,
    student_name: parsed.data.studentName,
    guardian_name: parsed.data.guardianName || null,
    guardian_phone: parsed.data.guardianPhone || null,
    age_group: parsed.data.ageGroup || null,
    preferred_batch: parsed.data.preferredBatch || null,
    admission_status: parsed.data.admissionStatus,
    notes: parsed.data.notes || "",
  };
  const { error } = parsed.data.id
    ? await supabase.from("academy_students").update(row).eq("id", parsed.data.id)
    : await supabase.from("academy_students").insert(row);
  if (error) return { error: error.message };
  revalidateCrm();
  return { ok: true };
}

export async function upsertAcademyBatchAction(input: unknown) {
  const { supabase } = await requireOwner();
  const parsed = academyBatchSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid batch." };
  const capacity = parsed.data.capacity ? Number(parsed.data.capacity) : null;
  const row = {
    batch_name: parsed.data.batchName,
    days: parsed.data.days || "",
    start_time: parsed.data.startTime || null,
    end_time: parsed.data.endTime || null,
    capacity: Number.isFinite(capacity) ? capacity : null,
    active: parsed.data.active ?? true,
  };
  const { error } = parsed.data.id
    ? await supabase.from("academy_batches").update(row).eq("id", parsed.data.id)
    : await supabase.from("academy_batches").insert(row);
  if (error) return { error: error.message };
  revalidateCrm();
  return { ok: true };
}

export async function saveCrmSettingsAction(input: unknown) {
  const { supabase } = await requireOwner();
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid settings." };
  const current = await loadSettings(supabase);
  const next: CrmSettings = {
    ...current,
    automations: {
      website_enquiry_ack: parsed.data.websiteEnquiryAck,
      inbound_owner_notify: parsed.data.inboundOwnerNotify,
      follow_up_reminders: parsed.data.followUpReminders,
    },
    acknowledgements: {
      arena: parsed.data.arenaAck,
      academy: parsed.data.academyAck,
    },
  };
  await saveSettings(supabase, next);
  revalidatePath("/admin/settings");
  return { ok: true };
}

export async function markConversationReadAction(conversationId: string) {
  const { supabase } = await requireOwner();
  await supabase.from("whatsapp_conversations").update({ unread_count: 0 }).eq("id", conversationId);
  revalidatePath("/admin/whatsapp");
  return { ok: true };
}

export async function sendWhatsAppTextAction(input: unknown) {
  const { supabase } = await requireOwner();
  const parsed = outboundTextSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid message." };
  const env = whatsappEnv();
  if (!env.configured) return { error: "WhatsApp is not configured." };

  const { data: convo } = await supabase
    .from("whatsapp_conversations")
    .select("id, wa_id, customer_id")
    .eq("id", parsed.data.conversationId)
    .single();
  if (!convo) return { error: "Conversation not found." };

  const { data: lastIn } = await supabase
    .from("whatsapp_messages")
    .select("created_at")
    .eq("conversation_id", convo.id)
    .eq("direction", "in")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!withinCustomerServiceWindow(lastIn?.created_at)) {
    return { error: "The 24-hour customer service window is closed. Send an approved template instead." };
  }

  const sent = await sendTextMessage(convo.wa_id, parsed.data.body);
  if (!sent.ok) return { error: sent.error };

  await supabase.from("whatsapp_messages").insert({
    conversation_id: convo.id,
    meta_message_id: extractMessageId(sent.data),
    direction: "out",
    message_type: "text",
    body: parsed.data.body,
    status: env.testMode ? "sent" : "queued",
    sent_at: new Date().toISOString(),
  });
  await supabase
    .from("whatsapp_conversations")
    .update({ last_message_at: new Date().toISOString() })
    .eq("id", convo.id);
  revalidatePath("/admin/whatsapp");
  return { ok: true };
}

export async function sendWhatsAppTemplateAction(input: unknown) {
  const { supabase } = await requireOwner();
  const parsed = outboundTemplateSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid template." };
  const env = whatsappEnv();
  if (!env.configured) return { error: "WhatsApp is not configured." };

  const { data: convo } = await supabase
    .from("whatsapp_conversations")
    .select("id, wa_id, customer_id")
    .eq("id", parsed.data.conversationId)
    .single();
  if (!convo) return { error: "Conversation not found." };

  const { data: customer } = await supabase
    .from("customers")
    .select("marketing_opt_in")
    .eq("id", convo.customer_id)
    .single();

  const { data: tpl } = await supabase
    .from("whatsapp_templates")
    .select("category, approval_status")
    .eq("template_name", parsed.data.templateName)
    .eq("language", parsed.data.language)
    .maybeSingle();

  if (tpl && tpl.approval_status !== "approved" && !env.testMode) {
    return { error: "This template is not approved." };
  }
  if (tpl?.category === "marketing" && !customer?.marketing_opt_in) {
    return { error: "Marketing templates require prior opt-in." };
  }

  const sent = await sendTemplateMessage(
    convo.wa_id,
    parsed.data.templateName,
    parsed.data.language,
    parsed.data.variables ?? [],
  );
  if (!sent.ok) return { error: sent.error };

  await supabase.from("whatsapp_messages").insert({
    conversation_id: convo.id,
    meta_message_id: extractMessageId(sent.data),
    direction: "out",
    message_type: "template",
    body: parsed.data.templateName,
    template_name: parsed.data.templateName,
    status: env.testMode ? "sent" : "queued",
    sent_at: new Date().toISOString(),
  });
  await supabase
    .from("whatsapp_conversations")
    .update({ last_message_at: new Date().toISOString() })
    .eq("id", convo.id);
  revalidatePath("/admin/whatsapp");
  return { ok: true };
}

export async function logoutAction() {
  const { supabase } = await requireOwner().catch(() => ({ supabase: null }));
  if (supabase) await supabase.auth.signOut();
}
