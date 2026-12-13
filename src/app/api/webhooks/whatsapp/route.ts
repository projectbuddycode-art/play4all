import { NextResponse } from "next/server";
import { createServiceSupabase } from "@/lib/supabase/admin";
import { whatsappEnv } from "@/lib/whatsapp/config";
import { verifyHubSignature } from "@/lib/whatsapp/crypto";
import { processWhatsAppPayload } from "@/lib/whatsapp/webhook";

export async function GET(request: Request) {
  const env = whatsappEnv();
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");

  if (mode === "subscribe" && token && challenge && env.verifyToken && token === env.verifyToken) {
    return new NextResponse(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function POST(request: Request) {
  const env = whatsappEnv();
  const raw = await request.text();
  const signature = request.headers.get("x-hub-signature-256");

  if (!env.appSecret || !verifyHubSignature(raw, signature, env.appSecret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: unknown = {};
  try {
    payload = raw ? JSON.parse(raw) : {};
  } catch {
    return NextResponse.json({ error: "Malformed payload" }, { status: 400 });
  }

  const supabase = createServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "CRM is not configured" }, { status: 503 });
  }

  try {
    await processWhatsAppPayload(supabase, payload);
  } catch (error) {
    console.error("[whatsapp-webhook]", error instanceof Error ? error.message : "unknown");
  }

  return NextResponse.json({ ok: true });
}
