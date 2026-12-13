import type { BusinessFilter } from "@/lib/crm/constants";
import { STATUS_LABELS } from "@/lib/crm/constants";
import type { DashboardMetrics } from "@/lib/crm/types";
import { istDayBounds } from "@/lib/crm/time";
import {
  alreadyNotified,
  buildReminderRow,
  membershipLifecycle,
  periodForLifecycle,
  summariseMemberships,
} from "@/lib/crm/membership-reminders";
import {
  DEMO_ACTIVITIES,
  DEMO_BATCHES,
  DEMO_BOOKINGS,
  DEMO_CONVERSATIONS,
  DEMO_CUSTOMERS,
  DEMO_FOLLOWUPS,
  DEMO_LEADS,
  DEMO_MEMBERSHIPS,
  DEMO_MEMBERSHIP_NOTIFICATIONS,
  DEMO_MESSAGES,
  DEMO_STUDENTS,
  DEMO_TEMPLATES,
  DEMO_UNITS,
} from "./fixtures";

const ARENA = "demo-bu-arena";
const ACADEMY = "demo-bu-academy";

export function demoUnitId(filter: BusinessFilter) {
  if (filter === "arena") return ARENA;
  if (filter === "academy") return ACADEMY;
  return null;
}

export function demoUnits() {
  return DEMO_UNITS;
}

export function demoCustomers() {
  return DEMO_CUSTOMERS;
}

export function demoCustomer(id: string) {
  return DEMO_CUSTOMERS.find((c) => c.id === id) ?? null;
}

export function demoLeads(filter: BusinessFilter) {
  const unitId = demoUnitId(filter);
  return DEMO_LEADS.filter((l) => !unitId || l.business_unit_id === unitId);
}

export function demoBookings(filter: BusinessFilter) {
  const leads = new Set(demoLeads(filter).map((l) => l.id));
  return DEMO_BOOKINGS.filter((b) => leads.has(b.lead_id));
}

export function demoMemberships(filter: BusinessFilter) {
  const unitId = demoUnitId(filter);
  return DEMO_MEMBERSHIPS.filter((m) => !unitId || m.business_unit_id === unitId);
}

export function demoStudents(filter: BusinessFilter) {
  if (filter === "arena") return [];
  return DEMO_STUDENTS;
}

export function demoBatches() {
  return DEMO_BATCHES;
}

export function demoFollowUps(filter: BusinessFilter) {
  const unitId = demoUnitId(filter);
  return DEMO_FOLLOWUPS.filter((f) => !unitId || f.business_unit_id === unitId);
}

export function demoConversations(filter: BusinessFilter) {
  const unitId = demoUnitId(filter);
  return DEMO_CONVERSATIONS.filter((c) => !unitId || c.business_unit_id === unitId).map((c) => {
    const messages = DEMO_MESSAGES.filter((m) => m.conversation_id === c.id);
    const last = messages[messages.length - 1];
    const unit = DEMO_UNITS.find((u) => u.id === c.business_unit_id);
    return {
      ...c,
      customers: DEMO_CUSTOMERS.find((x) => x.id === c.customer_id) ?? null,
      last_preview: last?.body ?? null,
      business_name: unit?.name ?? null,
    };
  });
}

export function demoMessages(conversationId: string) {
  return DEMO_MESSAGES.filter((m) => m.conversation_id === conversationId);
}

export function demoTemplates() {
  return DEMO_TEMPLATES;
}

export function demoActivities(filter: BusinessFilter) {
  const leadIds = new Set(demoLeads(filter).map((l) => l.id));
  return DEMO_ACTIVITIES.filter((a) => leadIds.has(a.lead_id)).map((a) => {
    const lead = DEMO_LEADS.find((l) => l.id === a.lead_id);
    const customer = DEMO_CUSTOMERS.find((c) => c.id === lead?.customer_id);
    return { ...a, leads: { customers: { full_name: customer?.full_name } } };
  });
}

export function demoMetrics(filter: BusinessFilter, days = 14): DashboardMetrics {
  const leads = demoLeads(filter);
  const bookings = demoBookings(filter);
  const memberships = demoMemberships(filter);
  const students = demoStudents(filter);
  const followUps = demoFollowUps(filter).filter((f) => f.status === "open");
  const { start, end } = istDayBounds();

  const trendMap = new Map<string, number>();
  const moneyMap = new Map<string, number>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(d);
    trendMap.set(day, 0);
    moneyMap.set(day, 0);
  }
  for (const lead of leads) {
    const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(lead.created_at));
    if (trendMap.has(day)) trendMap.set(day, (trendMap.get(day) ?? 0) + 1);
  }
  for (const m of memberships) {
    if (m.payment_status !== "paid" || m.amount == null) continue;
    const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(m.created_at));
    if (moneyMap.has(day)) moneyMap.set(day, (moneyMap.get(day) ?? 0) + Number(m.amount));
  }

  const sportMap = new Map<string, number>();
  for (const l of leads) {
    if (["badminton", "pickleball", "table-tennis"].includes(l.interest)) {
      sportMap.set(l.interest, (sportMap.get(l.interest) ?? 0) + 1);
    }
  }

  const sourceMap = new Map<string, number>();
  for (const l of leads) {
    const source = /instagram/i.test(l.description) ? "instagram" : l.source;
    sourceMap.set(source, (sourceMap.get(source) ?? 0) + 1);
  }

  const byUnit = DEMO_UNITS.map((u) => ({
    name: u.name,
    slug: u.slug,
    count: leads.filter((l) => l.business_unit_id === u.id).length,
  })).filter((u) => (filter === "all" ? true : u.slug.includes(filter === "arena" ? "arena" : "academy")));

  const funnel = (["new", "contacted", "interested", "converted", "lost"] as const).map((status) => ({
    status: STATUS_LABELS[status],
    count: leads.filter((l) => l.status === status).length,
  }));

  const memStatus = new Map<string, number>();
  for (const m of memberships) memStatus.set(m.status, (memStatus.get(m.status) ?? 0) + 1);
  const acStatus = new Map<string, number>();
  for (const s of students) acStatus.set(s.admission_status, (acStatus.get(s.admission_status) ?? 0) + 1);
  const reminderCounts = summariseMemberships(memberships);

  const newLeads = leads.filter((l) => l.status === "new").length;
  const convertedLeads = leads.filter((l) => l.status === "converted").length;

  return {
    totalLeads: leads.length,
    newLeads,
    contactedLeads: leads.filter((l) => l.status === "contacted").length,
    interestedLeads: leads.filter((l) => l.status === "interested").length,
    convertedLeads,
    lostLeads: leads.filter((l) => l.status === "lost").length,
    conversionRate: leads.length ? Math.round((convertedLeads / leads.length) * 1000) / 10 : 0,
    followUpsDueToday: followUps.filter((f) => f.due_at >= start && f.due_at <= end).length,
    overdueFollowUps: followUps.filter((f) => f.due_at < start).length,
    courtEnquiries: bookings.length,
    confirmedBookings: bookings.filter((b) => b.booking_status === "confirmed_by_owner" || b.booking_status === "completed").length,
    membershipEnquiries: memberships.length,
    activeMembers: memberships.filter((m) => m.status === "active").length,
    academyAdmissions: students.length,
    academyStudents: students.filter((s) => s.admission_status === "admitted").length,
    moneyReceived: memberships.filter((m) => m.payment_status === "paid").reduce((s, m) => s + Number(m.amount ?? 0), 0),
    whatsappInbound: DEMO_MESSAGES.filter((m) => m.direction === "in").length,
    whatsappOutbound: DEMO_MESSAGES.filter((m) => m.direction === "out").length,
    leadsBySource: [...sourceMap.entries()].map(([source, count]) => ({ source, count })),
    leadsByUnit: byUnit,
    enquiryTrend: [...trendMap.entries()].map(([day, count]) => ({ day, count })),
    enquiriesBySport: [...sportMap.entries()].map(([sport, count]) => ({ sport, count })),
    funnel,
    membershipByStatus: [...memStatus.entries()].map(([status, count]) => ({ status, count })),
    academyByStatus: [...acStatus.entries()].map(([status, count]) => ({ status, count })),
    moneyByDay: [...moneyMap.entries()].map(([day, amount]) => ({ day, amount })),
    membershipExpiringSoon: reminderCounts.expiringSoon,
    membershipExpiringToday: reminderCounts.expiringToday,
    membershipExpired: reminderCounts.expired,
    membershipRenewed: reminderCounts.renewed,
  };
}

export function demoMembershipNotifications(customerId?: string) {
  return DEMO_MEMBERSHIP_NOTIFICATIONS.filter((n) => !customerId || n.customer_id === customerId);
}

export function demoReminderRows(filter: BusinessFilter) {
  return demoMemberships(filter).map((m) => {
    const customer = DEMO_CUSTOMERS.find((c) => c.id === m.customer_id) ?? null;
    const unit = DEMO_UNITS.find((u) => u.id === m.business_unit_id);
    const lifecycle = membershipLifecycle(m);
    const period = periodForLifecycle(lifecycle);
    const notified = period ? alreadyNotified(DEMO_MEMBERSHIP_NOTIFICATIONS, m.id, period, m.expiry_date) : false;
    return buildReminderRow({
      id: m.id,
      customer_id: m.customer_id,
      customer_name: customer?.full_name ?? "Unknown",
      phone: customer?.phone ?? "",
      marketing_opt_in: Boolean(customer?.marketing_opt_in),
      membership_name: m.membership_name,
      start_date: m.start_date,
      expiry_date: m.expiry_date,
      status: m.status,
      last_notification_at: m.last_notification_at,
      renewed_at: m.renewed_at,
      business_unit_id: m.business_unit_id,
      business_name: unit?.name ?? "",
      in_window: false,
      notified,
    });
  });
}

export function demoTimeline(customerId: string) {
  const items: { id: string; title: string; detail: string; at: string }[] = [];
  for (const l of DEMO_LEADS.filter((x) => x.customer_id === customerId)) {
    items.push({ id: `lead-${l.id}`, title: "Enquiry", detail: l.description, at: l.created_at });
  }
  for (const b of DEMO_BOOKINGS.filter((x) => DEMO_LEADS.some((l) => l.id === x.lead_id && l.customer_id === customerId))) {
    items.push({ id: `book-${b.id}`, title: "Booking", detail: `${b.sport.replace("-", " ")} · ${b.booking_status.replaceAll("_", " ")}`, at: b.created_at });
  }
  for (const m of DEMO_MEMBERSHIPS.filter((x) => x.customer_id === customerId)) {
    items.push({ id: `mem-${m.id}`, title: "Membership", detail: m.membership_name || "Membership enquiry", at: m.created_at });
  }
  for (const n of DEMO_MEMBERSHIP_NOTIFICATIONS.filter((x) => x.customer_id === customerId)) {
    items.push({ id: `mn-${n.id}`, title: "Membership reminder", detail: n.body, at: n.sent_at ?? n.created_at });
  }
  for (const s of DEMO_STUDENTS.filter((x) => x.customer_id === customerId)) {
    items.push({ id: `stu-${s.id}`, title: "Academy", detail: `${s.student_name} · ${s.admission_status.replaceAll("_", " ")}`, at: s.created_at });
  }
  for (const f of DEMO_FOLLOWUPS.filter((x) => x.customer_id === customerId)) {
    items.push({ id: `fu-${f.id}`, title: "Call back", detail: f.title, at: f.due_at });
  }
  for (const c of DEMO_CONVERSATIONS.filter((x) => x.customer_id === customerId)) {
    items.push({ id: `wa-${c.id}`, title: "WhatsApp", detail: "Sample conversation", at: c.last_message_at ?? c.created_at });
  }
  return items.sort((a, b) => (a.at < b.at ? 1 : -1));
}

/** Demo never talks to production databases or WhatsApp. */
export function demoWriteBlocked() {
  return { error: "This is a demonstration. Changes are disabled." as const, sent: false };
}
