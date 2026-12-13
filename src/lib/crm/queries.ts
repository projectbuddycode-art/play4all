import type { SupabaseClient } from "@supabase/supabase-js";
import { BUSINESS_SLUGS, PAGE_SIZE, type BusinessFilter } from "./constants";
import { istDayBounds } from "./time";
import type { DashboardMetrics } from "./types";
import { buildMetrics, emptyMetrics } from "./metrics";
import { alreadyNotified, buildReminderRow, membershipLifecycle, periodForLifecycle } from "./membership-reminders";
import { withinCustomerServiceWindow } from "@/lib/whatsapp/window";
import { one } from "./rel";

export async function getBusinessUnits(supabase: SupabaseClient) {
  const { data, error } = await supabase.from("business_units").select("*").order("created_at");
  if (error) throw error;
  return data ?? [];
}

export async function unitIdForFilter(supabase: SupabaseClient, filter: BusinessFilter) {
  if (filter === "all") return null;
  const slug = filter === "academy" ? BUSINESS_SLUGS.academy : BUSINESS_SLUGS.arena;
  const { data } = await supabase.from("business_units").select("id").eq("slug", slug).maybeSingle();
  return (data?.id as string | undefined) ?? null;
}

function applyUnit<T extends { eq: (c: string, v: string) => T }>(query: T, column: string, unitId: string | null) {
  return unitId ? query.eq(column, unitId) : query;
}

export async function getDashboardMetrics(
  supabase: SupabaseClient,
  filter: BusinessFilter,
  days = 14,
): Promise<DashboardMetrics> {
  const unitId = await unitIdForFilter(supabase, filter);
  const { start, end } = istDayBounds();
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  let leadsQ = supabase.from("leads").select("id, status, source, business_unit_id, interest, created_at");
  leadsQ = applyUnit(leadsQ, "business_unit_id", unitId);
  const { data: leads } = await leadsQ;

  let followQ = supabase.from("follow_ups").select("id, due_at, status");
  followQ = applyUnit(followQ, "business_unit_id", unitId);
  const { data: followUps } = await followQ.eq("status", "open");

  let courtQ = supabase
    .from("court_enquiries")
    .select("id, booking_status, lead_id, leads!inner(business_unit_id)");
  if (unitId) courtQ = courtQ.eq("leads.business_unit_id", unitId);
  const { data: bookings } = await courtQ;

  let memQ = supabase.from("memberships").select("id, status, payment_status, amount, created_at, expiry_date, renewed_at");
  memQ = applyUnit(memQ, "business_unit_id", unitId);
  const { data: memberships } = await memQ;

  const students =
    filter === "arena"
      ? []
      : ((await supabase.from("academy_students").select("id, admission_status")).data ?? []);

  let inboundQ = supabase
    .from("whatsapp_messages")
    .select("id, conversation_id, whatsapp_conversations!inner(business_unit_id)", { count: "exact", head: true })
    .eq("direction", "in")
    .gte("created_at", since);
  if (unitId) inboundQ = inboundQ.eq("whatsapp_conversations.business_unit_id", unitId);
  const { count: whatsappInbound } = await inboundQ;

  let outboundQ = supabase
    .from("whatsapp_messages")
    .select("id, conversation_id, whatsapp_conversations!inner(business_unit_id)", { count: "exact", head: true })
    .eq("direction", "out")
    .gte("created_at", since);
  if (unitId) outboundQ = outboundQ.eq("whatsapp_conversations.business_unit_id", unitId);
  const { count: whatsappOutbound } = await outboundQ;

  const units = await getBusinessUnits(supabase);

  if (!leads) return emptyMetrics();

  return buildMetrics({
    leads,
    units,
    bookings: bookings ?? [],
    memberships: memberships ?? [],
    students,
    followUps: followUps ?? [],
    dayStart: start,
    dayEnd: end,
    days,
    whatsappInbound: whatsappInbound ?? 0,
    whatsappOutbound: whatsappOutbound ?? 0,
  });
}

export async function getRecentActivities(supabase: SupabaseClient, unitId: string | null) {
  let q = supabase
    .from("lead_activities")
    .select("id, activity_type, description, created_at, lead_id, leads!inner(business_unit_id, interest, customers(full_name))")
    .order("created_at", { ascending: false })
    .limit(8);
  if (unitId) q = q.eq("leads.business_unit_id", unitId);
  const { data } = await q;
  return data ?? [];
}

export async function getUpcomingFollowUps(supabase: SupabaseClient, unitId: string | null) {
  const now = new Date().toISOString();
  let q = supabase
    .from("follow_ups")
    .select("id, title, due_at, status, customer_id, customers(full_name)")
    .eq("status", "open")
    .gte("due_at", now)
    .order("due_at")
    .limit(8);
  q = applyUnit(q, "business_unit_id", unitId);
  const { data } = await q;
  return data ?? [];
}

export async function listLeads(
  supabase: SupabaseClient,
  opts: {
    unitId: string | null;
    q?: string;
    status?: string;
    source?: string;
    page?: number;
  },
) {
  const page = Math.max(1, opts.page ?? 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  let query = supabase
    .from("leads")
    .select(
      "id, customer_id, business_unit_id, interest, source, status, priority, description, created_at, updated_at, converted_at, assigned_to, customer:customers(id, full_name, phone, email, normalized_phone), business_unit:business_units(id, name, slug)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, to);
  if (opts.unitId) query = query.eq("business_unit_id", opts.unitId);
  if (opts.status) query = query.eq("status", opts.status);
  if (opts.source) query = query.eq("source", opts.source);
  if (opts.q) {
    const safe = opts.q.replace(/[%_,()]/g, "").slice(0, 80);
    if (safe) query = query.or(`description.ilike.%${safe}%,interest.ilike.%${safe}%`);
  }
  const { data, count, error } = await query;
  if (error) throw error;
  return { rows: data ?? [], count: count ?? 0, page, pageSize: PAGE_SIZE };
}

export async function listMembershipReminderRows(supabase: SupabaseClient, unitId: string | null) {
  let query = supabase
    .from("memberships")
    .select(
      "id, customer_id, business_unit_id, membership_name, status, start_date, expiry_date, last_notification_at, renewed_at, customers(full_name, phone, marketing_opt_in, normalized_phone), business_units(name, slug)",
    )
    .order("expiry_date", { ascending: true, nullsFirst: false });
  if (unitId) query = query.eq("business_unit_id", unitId);
  const { data, error } = await query;
  if (error) throw error;

  const { data: sent } = await supabase
    .from("membership_notifications")
    .select("membership_id, period, expiry_date, status")
    .eq("status", "sent");

  const { data: inbounds } = await supabase
    .from("whatsapp_messages")
    .select("created_at, conversation_id, whatsapp_conversations!inner(customer_id)")
    .eq("direction", "in")
    .order("created_at", { ascending: false })
    .limit(400);

  const lastInbound = new Map<string, string>();
  for (const row of inbounds ?? []) {
    const convo = Array.isArray(row.whatsapp_conversations) ? row.whatsapp_conversations[0] : row.whatsapp_conversations;
    const customerId = (convo as { customer_id?: string } | null)?.customer_id;
    if (customerId && !lastInbound.has(customerId)) lastInbound.set(customerId, row.created_at as string);
  }

  return (data ?? []).map((row) => {
    const customer = one(
      row.customers as
        | { full_name: string; phone: string; marketing_opt_in: boolean; normalized_phone: string }
        | { full_name: string; phone: string; marketing_opt_in: boolean; normalized_phone: string }[]
        | null,
    );
    const unit = one(row.business_units as { name: string; slug: string } | { name: string; slug: string }[] | null);
    const lifecycle = membershipLifecycle(row);
    const period = periodForLifecycle(lifecycle);
    const notified = period ? alreadyNotified(sent ?? [], row.id, period, row.expiry_date) : false;
    const inbound = customer ? lastInbound.get(row.customer_id) : undefined;
    return buildReminderRow({
      id: row.id,
      customer_id: row.customer_id,
      customer_name: customer?.full_name ?? "Unknown",
      phone: customer?.phone ?? "",
      marketing_opt_in: Boolean(customer?.marketing_opt_in),
      membership_name: row.membership_name,
      start_date: row.start_date,
      expiry_date: row.expiry_date,
      status: row.status,
      last_notification_at: row.last_notification_at,
      renewed_at: row.renewed_at,
      business_unit_id: row.business_unit_id,
      business_name: unit?.name ?? "",
      in_window: withinCustomerServiceWindow(inbound),
      notified,
    });
  });
}

export async function listMembershipNotifications(supabase: SupabaseClient, customerId: string) {
  const { data, error } = await supabase
    .from("membership_notifications")
    .select("id, membership_id, period, expiry_date, channel, body, status, error_details, sent_at, created_at")
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false })
    .limit(40);
  if (error) return [];
  return data ?? [];
}

export async function searchCustomers(supabase: SupabaseClient, q: string, limit = 8) {
  let query = supabase.from("customers").select("id, full_name, phone, email, normalized_phone").order("updated_at", { ascending: false }).limit(limit);
  if (q) {
    query = query.or(`full_name.ilike.%${q}%,phone.ilike.%${q}%,normalized_phone.ilike.%${q}%,email.ilike.%${q}%`);
  }
  const { data } = await query;
  return data ?? [];
}
