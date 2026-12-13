import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { createServiceSupabase } from "@/lib/supabase/admin";
import { isOwnerEmail, ownerAllowlistEmail, supabasePublicConfig } from "@/lib/supabase/env";

export async function getOwnerSession() {
  const supabase = await createServerSupabase();
  if (!supabase) return { user: null, supabase: null, configured: supabasePublicConfig().configured };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !isOwnerEmail(user.email)) {
    return { user: null, supabase, configured: true };
  }
  return { user, supabase, configured: true };
}

export async function requireOwner() {
  const session = await getOwnerSession();
  if (!session.configured) redirect("/admin/login?setup=1");
  if (!session.user || !session.supabase) redirect("/admin/login");
  return { user: session.user, supabase: session.supabase };
}

export async function assertOwnerApi() {
  const session = await getOwnerSession();
  if (!session.user || !session.supabase) {
    const err = new Error("Unauthorized");
    (err as Error & { status: number }).status = 401;
    throw err;
  }
  return { user: session.user, supabase: session.supabase };
}

/** After a successful owner login, record the identity used by RLS. */
export async function ensureOwnerRow(userId: string, email: string) {
  const allow = ownerAllowlistEmail();
  if (!allow || email.toLowerCase() !== allow) return;
  const admin = createServiceSupabase();
  if (!admin) return;
  await admin.from("crm_owners").upsert({ email: allow, user_id: userId }, { onConflict: "email" });
}
