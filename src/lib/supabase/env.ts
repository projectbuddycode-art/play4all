export function supabasePublicConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  return { url, anonKey, configured: Boolean(url && anonKey) };
}

export function supabaseServiceRoleKey() {
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
}

export function ownerAllowlistEmail() {
  return (process.env.CRM_OWNER_EMAIL ?? "").trim().toLowerCase();
}

export function isOwnerEmail(email: string | null | undefined) {
  const allow = ownerAllowlistEmail();
  if (!allow || !email) return false;
  return email.trim().toLowerCase() === allow;
}
