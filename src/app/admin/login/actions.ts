"use server";

import { createServerSupabase } from "@/lib/supabase/server";
import { ensureOwnerRow } from "@/lib/crm/auth";
import { isOwnerEmail } from "@/lib/supabase/env";

export async function confirmOwnerLogin() {
  const supabase = await createServerSupabase();
  if (!supabase) return false;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email || !isOwnerEmail(user.email)) return false;
  await ensureOwnerRow(user.id, user.email);
  return true;
}
