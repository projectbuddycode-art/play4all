import { createClient } from "@supabase/supabase-js";
import { supabasePublicConfig, supabaseServiceRoleKey } from "./env";

/** Service-role client. Server-only. Never import from a Client Component. */
export function createServiceSupabase() {
  const { url, configured } = supabasePublicConfig();
  const key = supabaseServiceRoleKey();
  if (!configured || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function requireServiceSupabase() {
  const client = createServiceSupabase();
  if (!client) {
    throw new Error("Supabase service role is not configured.");
  }
  return client;
}
