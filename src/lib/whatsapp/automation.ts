import type { SupabaseClient } from "@supabase/supabase-js";
import { loadSettings } from "@/lib/crm/settings";
import { BUSINESS_SLUGS } from "@/lib/crm/constants";
import { sendTextMessage, extractMessageId } from "./client";
import { whatsappEnv } from "./config";

async function log(
  supabase: SupabaseClient,
  workflow: string,
  trigger: string,
  status: "skipped" | "queued" | "sent" | "failed",
  details: Record<string, unknown>,
) {
  await supabase.from("automation_logs").insert({
    workflow_name: workflow,
    trigger_type: trigger,
    status,
    details,
  });
}

export async function maybeSendWebsiteAck(
  supabase: SupabaseClient,
  opts: { customerId: string; phoneE164: string; interest: string; marketingOptIn?: boolean },
) {
  const env = whatsappEnv();
  const settings = await loadSettings(supabase);
  if (!settings.automations.website_enquiry_ack) {
    await log(supabase, "website_enquiry_ack", "website_enquiry", "skipped", { reason: "disabled" });
    return;
  }
  if (!env.configured) {
    await log(supabase, "website_enquiry_ack", "website_enquiry", "skipped", { reason: "not_configured" });
    return;
  }
  if (!opts.marketingOptIn) {
    await log(supabase, "website_enquiry_ack", "website_enquiry", "skipped", { reason: "no_opt_in" });
    return;
  }

  const academy = opts.interest === "academy";
  const body = academy ? settings.acknowledgements.academy : settings.acknowledgements.arena;
  const sent = await sendTextMessage(opts.phoneE164, body);
  if (!sent.ok) {
    await log(supabase, "website_enquiry_ack", "website_enquiry", "failed", { error: sent.error });
    return;
  }
  await log(supabase, "website_enquiry_ack", "website_enquiry", "sent", {
    meta_message_id: extractMessageId(sent.data),
    interest: opts.interest,
  });
}

export async function classifyInbound(text: string): Promise<{
  interest: "badminton" | "pickleball" | "table-tennis" | "membership" | "academy" | "general" | "whatsapp";
  slug: string;
}> {
  const t = text.toLowerCase();
  if (/\b(coach|academy|citi smashers|admission|batch|training)\b/.test(t)) {
    return { interest: "academy", slug: BUSINESS_SLUGS.academy };
  }
  if (/\b(member|membership|pass)\b/.test(t)) {
    return { interest: "membership", slug: BUSINESS_SLUGS.arena };
  }
  if (/\bpickle/.test(t)) return { interest: "pickleball", slug: BUSINESS_SLUGS.arena };
  if (/\b(table tennis|tt\b|ping.?pong)\b/.test(t)) return { interest: "table-tennis", slug: BUSINESS_SLUGS.arena };
  if (/\bbadminton|shuttle|court book|booking\b/.test(t)) return { interest: "badminton", slug: BUSINESS_SLUGS.arena };
  return { interest: "whatsapp", slug: BUSINESS_SLUGS.arena };
}
