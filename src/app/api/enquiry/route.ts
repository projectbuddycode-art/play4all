import { NextResponse } from "next/server";
import { persistWebsiteEnquiry } from "@/lib/crm/enquiry";
import { clientIp, rateLimit } from "@/lib/crm/rate-limit";
import { normalizeCrmPhone } from "@/lib/crm/phone";
import { createServiceSupabase } from "@/lib/supabase/admin";
import { enquirySchema } from "@/lib/validation/enquiry";
import { maybeSendWebsiteAck } from "@/lib/whatsapp/automation";

export async function POST(request: Request) {
  const ip = clientIp(request.headers);
  const ipLimit = rateLimit(`enquiry:ip:${ip}`, 8, 10 * 60 * 1000);
  if (!ipLimit.ok) {
    return NextResponse.json({ error: "Please wait a few minutes before sending another enquiry." }, { status: 429 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = enquirySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid enquiry." }, { status: 400 });
  }

  const phone = normalizeCrmPhone(parsed.data.phone);
  if (phone) {
    const phoneLimit = rateLimit(`enquiry:phone:${phone.e164}`, 4, 10 * 60 * 1000);
    if (!phoneLimit.ok) {
      return NextResponse.json({ error: "Please wait a few minutes before sending another enquiry." }, { status: 429 });
    }
  }

  const supabase = createServiceSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: "We couldn’t save your enquiry just now. Please try WhatsApp or try again shortly." },
      { status: 503 },
    );
  }

  try {
    const saved = await persistWebsiteEnquiry(supabase, parsed.data);
    try {
      await maybeSendWebsiteAck(supabase, {
        customerId: saved.customerId,
        phoneE164: phone?.e164 ?? "",
        interest: parsed.data.interest,
        marketingOptIn: parsed.data.marketingOptIn,
      });
    } catch {
      /* acknowledgement is optional */
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[enquiry]", error instanceof Error ? error.message : "unknown");
    return NextResponse.json(
      { error: "We couldn’t save your enquiry just now. Please try again shortly." },
      { status: 500 },
    );
  }
}
