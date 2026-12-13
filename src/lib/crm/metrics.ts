import { STATUS_LABELS, type LeadStatus } from "./constants";
import { summariseMemberships } from "./membership-reminders";
import type { DashboardMetrics } from "./types";

type LeadLike = { status: string; source: string; business_unit_id: string; interest: string; created_at: string };
type UnitLike = { id: string; name: string; slug: string };
type BookingLike = { booking_status: string };
type MemLike = {
  status: string;
  payment_status: string;
  amount: number | null;
  created_at: string;
  expiry_date?: string | null;
  renewed_at?: string | null;
};
type StudentLike = { admission_status: string };
type FollowLike = { due_at: string };

export function emptyMetrics(): DashboardMetrics {
  return {
    totalLeads: 0,
    newLeads: 0,
    contactedLeads: 0,
    interestedLeads: 0,
    convertedLeads: 0,
    lostLeads: 0,
    conversionRate: 0,
    followUpsDueToday: 0,
    overdueFollowUps: 0,
    courtEnquiries: 0,
    confirmedBookings: 0,
    membershipEnquiries: 0,
    activeMembers: 0,
    academyAdmissions: 0,
    academyStudents: 0,
    moneyReceived: 0,
    whatsappInbound: 0,
    whatsappOutbound: 0,
    leadsBySource: [],
    leadsByUnit: [],
    enquiryTrend: [],
    enquiriesBySport: [],
    funnel: [],
    membershipByStatus: [],
    academyByStatus: [],
    moneyByDay: [],
    membershipExpiringSoon: 0,
    membershipExpiringToday: 0,
    membershipExpired: 0,
    membershipRenewed: 0,
  };
}

export function buildMetrics(input: {
  leads: LeadLike[];
  units: UnitLike[];
  bookings: BookingLike[];
  memberships: MemLike[];
  students: StudentLike[];
  followUps: FollowLike[];
  dayStart: string;
  dayEnd: string;
  days: number;
  whatsappInbound: number;
  whatsappOutbound: number;
}): DashboardMetrics {
  const leads = input.leads;
  const count = (status: LeadStatus) => leads.filter((l) => l.status === status).length;
  const convertedLeads = count("converted");

  const trendMap = new Map<string, number>();
  const moneyMap = new Map<string, number>();
  for (let i = input.days - 1; i >= 0; i--) {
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
  for (const m of input.memberships) {
    if (m.payment_status !== "paid" || m.amount == null) continue;
    const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(m.created_at));
    if (moneyMap.has(day)) moneyMap.set(day, (moneyMap.get(day) ?? 0) + Number(m.amount));
  }

  const sourceMap = new Map<string, number>();
  const sportMap = new Map<string, number>();
  const byUnit = new Map<string, number>();
  for (const lead of leads) {
    sourceMap.set(lead.source, (sourceMap.get(lead.source) ?? 0) + 1);
    byUnit.set(lead.business_unit_id, (byUnit.get(lead.business_unit_id) ?? 0) + 1);
    if (["badminton", "pickleball", "table-tennis"].includes(lead.interest)) {
      sportMap.set(lead.interest, (sportMap.get(lead.interest) ?? 0) + 1);
    }
  }
  const unitMap = new Map(input.units.map((u) => [u.id, u]));
  const memStatus = new Map<string, number>();
  for (const m of input.memberships) memStatus.set(m.status, (memStatus.get(m.status) ?? 0) + 1);
  const reminderCounts = summariseMemberships(input.memberships);
  const acStatus = new Map<string, number>();
  for (const s of input.students) acStatus.set(s.admission_status, (acStatus.get(s.admission_status) ?? 0) + 1);

  const funnelStatuses: LeadStatus[] = ["new", "contacted", "interested", "converted", "lost"];

  return {
    totalLeads: leads.length,
    newLeads: count("new"),
    contactedLeads: count("contacted"),
    interestedLeads: count("interested"),
    convertedLeads,
    lostLeads: count("lost"),
    conversionRate: leads.length ? Math.round((convertedLeads / leads.length) * 1000) / 10 : 0,
    followUpsDueToday: input.followUps.filter((f) => f.due_at >= input.dayStart && f.due_at <= input.dayEnd).length,
    overdueFollowUps: input.followUps.filter((f) => f.due_at < input.dayStart).length,
    courtEnquiries: input.bookings.length,
    confirmedBookings: input.bookings.filter((b) => b.booking_status === "confirmed_by_owner" || b.booking_status === "completed").length,
    membershipEnquiries: input.memberships.length,
    activeMembers: input.memberships.filter((m) => m.status === "active").length,
    academyAdmissions: input.students.length,
    academyStudents: input.students.filter((s) => s.admission_status === "admitted").length,
    moneyReceived: input.memberships.filter((m) => m.payment_status === "paid").reduce((s, m) => s + Number(m.amount ?? 0), 0),
    whatsappInbound: input.whatsappInbound,
    whatsappOutbound: input.whatsappOutbound,
    leadsBySource: [...sourceMap.entries()].map(([source, count]) => ({ source, count })),
    leadsByUnit: [...byUnit.entries()].map(([id, n]) => {
      const unit = unitMap.get(id);
      return { name: unit?.name ?? "Unknown", slug: unit?.slug ?? "", count: n };
    }),
    enquiryTrend: [...trendMap.entries()].map(([day, n]) => ({ day, count: n })),
    enquiriesBySport: [...sportMap.entries()].map(([sport, n]) => ({ sport, count: n })),
    funnel: funnelStatuses.map((status) => ({ status: STATUS_LABELS[status], count: count(status) })),
    membershipByStatus: [...memStatus.entries()].map(([status, n]) => ({ status, count: n })),
    academyByStatus: [...acStatus.entries()].map(([status, n]) => ({ status, count: n })),
    moneyByDay: [...moneyMap.entries()].map(([day, amount]) => ({ day, amount })),
    membershipExpiringSoon: reminderCounts.expiringSoon,
    membershipExpiringToday: reminderCounts.expiringToday,
    membershipExpired: reminderCounts.expired,
    membershipRenewed: reminderCounts.renewed,
  };
}
