import { NextResponse } from "next/server";
import { getOwnerSession } from "@/lib/crm/auth";
import { whatsappPublicStatus } from "@/lib/whatsapp/config";

export async function GET() {
  const session = await getOwnerSession();
  if (!session.user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  return NextResponse.json({
    email: session.user.email,
    whatsapp: whatsappPublicStatus(),
  });
}
