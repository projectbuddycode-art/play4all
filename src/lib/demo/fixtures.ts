/**
 * Isolated sample records for /demo only.
 * Fictional names and 90000xxxxx phones. Never mixed with production CRM data.
 */

import type { AdmissionStatus, BookingStatus, Interest, LeadSource, LeadStatus, MembershipStatus, PaymentStatus } from "@/lib/crm/constants";

const ARENA = { id: "demo-bu-arena", name: "Play4All Arena", slug: "play4all-arena", description: "Indoor courts for badminton, pickleball and table tennis.", active: true };
const ACADEMY = {
  id: "demo-bu-academy",
  name: "Citi Smashers Academy",
  slug: "citi-smashers-academy",
  description: "Badminton coaching for kids and adults.",
  active: true,
};

const daysAgo = (n: number, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
};

const phone = (n: number) => {
  const local = String(9000010000 + n);
  return { display: `+91 ${local.slice(0, 5)} ${local.slice(5)}`, normalized: `91${local}` };
};

export const DEMO_UNITS = [ARENA, ACADEMY];

type Person = {
  name: string;
  source: LeadSource;
  days: number;
  notes: string;
  email?: boolean;
  optIn?: boolean;
};

const PEOPLE: Person[] = [
  { name: "Priya Menon", source: "website", days: 21, notes: "Prefers weekday evenings.", email: true, optIn: true },
  { name: "Rohan Iyer", source: "whatsapp", days: 18, notes: "Asked about pickleball doubles." },
  { name: "Ananya Shah", source: "walk_in", days: 16, notes: "Visited with family." },
  { name: "Kabir Das", source: "referral", days: 28, notes: "Referred by a current player.", email: true, optIn: true },
  { name: "Meera Krishnan", source: "website", days: 12, notes: "Coaching for a 12-year-old.", email: true, optIn: true },
  { name: "Arjun Nair", source: "whatsapp", days: 9, notes: "Table tennis after work." },
  { name: "Sana Kapoor", source: "website", days: 14, notes: "Weekend badminton for two.", email: true, optIn: true },
  { name: "Vikram Rao", source: "phone", days: 11, notes: "Called about morning slots." },
  { name: "Diya Banerjee", source: "other", days: 8, notes: "Saw Play4All on Instagram.", email: true, optIn: true },
  { name: "Nikhil Joshi", source: "walk_in", days: 7, notes: "Tried a walk-in pickleball game." },
  { name: "Ishita Patel", source: "whatsapp", days: 6, notes: "Membership for three months." },
  { name: "Aditya Kulkarni", source: "website", days: 19, notes: "Corporate group of six.", email: true },
  { name: "Tara Singh", source: "referral", days: 5, notes: "Friend plays here already.", email: true, optIn: true },
  { name: "Farhan Ali", source: "whatsapp", days: 4, notes: "Late-evening table tennis." },
  { name: "Nisha Reddy", source: "website", days: 15, notes: "Pickleball beginner session.", email: true, optIn: true },
  { name: "Rahul Verma", source: "phone", days: 3, notes: "Asked about Saturday badminton." },
  { name: "Leela Sharma", source: "walk_in", days: 2, notes: "Came after seeing the arena." },
  { name: "Sameer Khan", source: "other", days: 13, notes: "Instagram enquiry about membership.", email: true },
  { name: "Kavya Nair", source: "website", days: 20, notes: "Kids coaching for two children.", email: true, optIn: true },
  { name: "Dev Malhotra", source: "whatsapp", days: 17, notes: "Adult beginner badminton batch." },
  { name: "Pooja Iyer", source: "referral", days: 10, notes: "Parent referred by Kabir Das.", email: true, optIn: true },
  { name: "Aman Gupta", source: "website", days: 1, notes: "Trial class this week.", email: true },
  { name: "Ritika Bose", source: "phone", days: 8, notes: "Asked about evening kids batch." },
  { name: "Harish Menon", source: "walk_in", days: 22, notes: "Visited academy with son." },
  { name: "Sneha Kaur", source: "whatsapp", days: 6, notes: "Coaching for a 9-year-old." },
  { name: "Varun Pillai", source: "website", days: 25, notes: "Weekend adult batch.", email: true, optIn: true },
  { name: "Anjali Desai", source: "other", days: 4, notes: "Found Citi Smashers on Instagram.", email: true, optIn: true },
  { name: "Mohit Jain", source: "referral", days: 9, notes: "Colleague’s child already trains here." },
];

export const DEMO_CUSTOMERS = PEOPLE.map((p, i) => {
  const n = i + 1;
  const ph = phone(n);
  const slug = p.name.toLowerCase().replace(/[^a-z]+/g, ".");
  return {
    id: `demo-c-${n}`,
    full_name: p.name,
    phone: ph.display,
    normalized_phone: ph.normalized,
    email: p.email ? `${slug}.sample@example.com` : null,
    source: p.source,
    marketing_opt_in: Boolean(p.optIn),
    marketing_opt_in_at: p.optIn ? daysAgo(p.days) : null,
    marketing_opt_in_source: p.optIn ? p.source : null,
    notes: p.notes,
    created_at: daysAgo(p.days),
    updated_at: daysAgo(Math.max(0, p.days - 2)),
  };
});

type LeadSeed = {
  customer: number;
  unit: "arena" | "academy";
  interest: Interest;
  source: LeadSource;
  status: LeadStatus;
  days: number;
  description: string;
  priority?: "low" | "normal" | "high";
};

const LEAD_SEEDS: LeadSeed[] = [
  { customer: 1, unit: "arena", interest: "badminton", source: "website", status: "converted", days: 21, description: "Evening badminton for two." },
  { customer: 2, unit: "arena", interest: "pickleball", source: "whatsapp", status: "interested", days: 18, description: "Weekend pickleball doubles.", priority: "high" },
  { customer: 3, unit: "arena", interest: "membership", source: "walk_in", status: "contacted", days: 16, description: "Asked about a monthly membership." },
  { customer: 4, unit: "arena", interest: "badminton", source: "referral", status: "converted", days: 28, description: "Saturday morning badminton." },
  { customer: 5, unit: "academy", interest: "academy", source: "website", status: "new", days: 12, description: "Kids coaching enquiry.", priority: "high" },
  { customer: 6, unit: "arena", interest: "table-tennis", source: "whatsapp", status: "new", days: 9, description: "Weekday table tennis after work.", priority: "low" },
  { customer: 7, unit: "arena", interest: "badminton", source: "website", status: "interested", days: 14, description: "Weekend badminton for two." },
  { customer: 8, unit: "arena", interest: "pickleball", source: "phone", status: "contacted", days: 11, description: "Morning pickleball slot." },
  { customer: 9, unit: "arena", interest: "badminton", source: "other", status: "new", days: 8, description: "Instagram: looking for evening courts." },
  { customer: 10, unit: "arena", interest: "pickleball", source: "walk_in", status: "converted", days: 7, description: "Walk-in pickleball, then booked again." },
  { customer: 11, unit: "arena", interest: "membership", source: "whatsapp", status: "interested", days: 6, description: "Three-month membership." },
  { customer: 12, unit: "arena", interest: "badminton", source: "website", status: "contacted", days: 19, description: "Corporate group of six." },
  { customer: 13, unit: "arena", interest: "table-tennis", source: "referral", status: "new", days: 5, description: "Friend plays table tennis here." },
  { customer: 14, unit: "arena", interest: "table-tennis", source: "whatsapp", status: "contacted", days: 4, description: "Late-evening table tennis." },
  { customer: 15, unit: "arena", interest: "pickleball", source: "website", status: "converted", days: 15, description: "Beginner pickleball session." },
  { customer: 16, unit: "arena", interest: "badminton", source: "phone", status: "new", days: 3, description: "Saturday badminton for four." },
  { customer: 17, unit: "arena", interest: "membership", source: "walk_in", status: "new", days: 2, description: "Saw the arena and asked about membership." },
  { customer: 18, unit: "arena", interest: "membership", source: "other", status: "lost", days: 13, description: "Instagram membership enquiry. Timing did not work.", priority: "low" },
  { customer: 1, unit: "arena", interest: "pickleball", source: "website", status: "lost", days: 20, description: "Pickleball timing did not work.", priority: "low" },
  { customer: 19, unit: "academy", interest: "academy", source: "website", status: "converted", days: 20, description: "Two children for evening kids batch." },
  { customer: 20, unit: "academy", interest: "academy", source: "whatsapp", status: "interested", days: 17, description: "Adult beginner badminton batch." },
  { customer: 21, unit: "academy", interest: "academy", source: "referral", status: "converted", days: 10, description: "Parent referred by a current player." },
  { customer: 22, unit: "academy", interest: "academy", source: "website", status: "new", days: 1, description: "Trial class this week.", priority: "high" },
  { customer: 23, unit: "academy", interest: "academy", source: "phone", status: "contacted", days: 8, description: "Evening kids batch." },
  { customer: 24, unit: "academy", interest: "academy", source: "walk_in", status: "converted", days: 22, description: "Visited with son, then joined." },
  { customer: 25, unit: "academy", interest: "academy", source: "whatsapp", status: "interested", days: 6, description: "Coaching for a 9-year-old." },
  { customer: 26, unit: "academy", interest: "academy", source: "website", status: "contacted", days: 25, description: "Weekend adult batch." },
  { customer: 27, unit: "academy", interest: "academy", source: "other", status: "new", days: 4, description: "Instagram: Citi Smashers kids coaching." },
  { customer: 28, unit: "academy", interest: "academy", source: "referral", status: "interested", days: 9, description: "Colleague’s child already trains here." },
  { customer: 4, unit: "academy", interest: "academy", source: "referral", status: "converted", days: 26, description: "Adult training alongside court play." },
];

export const DEMO_LEADS = LEAD_SEEDS.map((l, i) => ({
  id: `demo-l-${i + 1}`,
  customer_id: `demo-c-${l.customer}`,
  business_unit_id: l.unit === "academy" ? ACADEMY.id : ARENA.id,
  interest: l.interest,
  source: l.source,
  status: l.status,
  priority: l.priority ?? "normal",
  description: `Sample: ${l.description}`,
  assigned_to: null,
  created_at: daysAgo(l.days),
  updated_at: daysAgo(Math.max(0, l.days - 1)),
  converted_at: l.status === "converted" ? daysAgo(Math.max(0, l.days - 3)) : null,
}));

type BookingSeed = { lead: number; sport: string; offset: number; time: string; status: BookingStatus; notes?: string };
const BOOKING_SEEDS: BookingSeed[] = [
  { lead: 1, sport: "badminton", offset: 2, time: "Evening", status: "confirmed_by_owner", notes: "Confirmed after a call." },
  { lead: 2, sport: "pickleball", offset: -3, time: "Morning", status: "awaiting_confirmation" },
  { lead: 6, sport: "table-tennis", offset: -1, time: "Evening", status: "new" },
  { lead: 4, sport: "badminton", offset: 8, time: "Morning", status: "completed", notes: "Played Saturday." },
  { lead: 7, sport: "badminton", offset: -2, time: "Evening", status: "awaiting_confirmation" },
  { lead: 8, sport: "pickleball", offset: 1, time: "Morning", status: "contacted" },
  { lead: 10, sport: "pickleball", offset: 4, time: "Evening", status: "completed", notes: "Walk-in then booked again." },
  { lead: 12, sport: "badminton", offset: -5, time: "Morning", status: "new" },
  { lead: 14, sport: "table-tennis", offset: -1, time: "Evening", status: "contacted" },
  { lead: 15, sport: "pickleball", offset: 6, time: "Morning", status: "confirmed_by_owner", notes: "Beginner session confirmed." },
  { lead: 16, sport: "badminton", offset: -4, time: "Morning", status: "new" },
  { lead: 9, sport: "badminton", offset: -2, time: "Evening", status: "new" },
  { lead: 13, sport: "table-tennis", offset: -6, time: "Evening", status: "awaiting_confirmation" },
  { lead: 1, sport: "badminton", offset: -7, time: "Evening", status: "new" },
];

export const DEMO_BOOKINGS = BOOKING_SEEDS.map((b, i) => ({
  id: `demo-b-${i + 1}`,
  lead_id: `demo-l-${b.lead}`,
  sport: b.sport,
  preferred_date: daysAgo(b.offset).slice(0, 10),
  preferred_time: b.time,
  booking_status: b.status,
  owner_notes: b.notes ? `Sample: ${b.notes}` : "",
  created_at: DEMO_LEADS[b.lead - 1]?.created_at ?? daysAgo(b.offset),
}));

type MemSeed = {
  customer: number;
  name: string;
  status: MembershipStatus;
  pay: PaymentStatus;
  amount: number | null;
  startAgo: number | null;
  expiryIn: number | null;
  days: number;
  unit?: "arena" | "academy";
  renewedDaysAgo?: number;
  notifiedDaysAgo?: number;
};
const MEM_SEEDS: MemSeed[] = [
  { customer: 1, name: "Sample monthly", status: "active", pay: "paid", amount: 2500, startAgo: 10, expiryIn: 30, days: 10 },
  { customer: 4, name: "Sample quarterly", status: "active", pay: "paid", amount: 6800, startAgo: 20, expiryIn: 45, days: 40, renewedDaysAgo: 8 },
  { customer: 7, name: "Sample monthly", status: "active", pay: "paid", amount: 2500, startAgo: 23, expiryIn: 7, days: 14, notifiedDaysAgo: 1 },
  { customer: 10, name: "Sample monthly", status: "active", pay: "paid", amount: 2500, startAgo: 24, expiryIn: 6, days: 7 },
  { customer: 15, name: "Sample monthly", status: "active", pay: "paid", amount: 2500, startAgo: 25, expiryIn: 5, days: 15 },
  { customer: 2, name: "Sample monthly", status: "active", pay: "paid", amount: 2500, startAgo: 27, expiryIn: 3, days: 18 },
  { customer: 11, name: "Sample 3-month", status: "active", pay: "paid", amount: 6500, startAgo: 80, expiryIn: 2, days: 6 },
  { customer: 14, name: "Sample monthly", status: "active", pay: "paid", amount: 2500, startAgo: 29, expiryIn: 1, days: 4 },
  { customer: 16, name: "Sample monthly", status: "active", pay: "paid", amount: 2500, startAgo: 30, expiryIn: 0, days: 3 },
  { customer: 3, name: "Sample monthly", status: "expired", pay: "paid", amount: 2500, startAgo: 40, expiryIn: -4, days: 16 },
  { customer: 8, name: "Sample quarterly", status: "expired", pay: "paid", amount: 6800, startAgo: 100, expiryIn: -14, days: 11 },
  { customer: 12, name: "Sample corporate", status: "pending", pay: "unpaid", amount: null, startAgo: null, expiryIn: null, days: 19 },
  { customer: 18, name: "Sample monthly", status: "cancelled", pay: "refunded", amount: 2500, startAgo: 20, expiryIn: 10, days: 13 },
  { customer: 19, name: "Sample academy term", status: "active", pay: "paid", amount: 8000, startAgo: 15, expiryIn: 7, days: 15, unit: "academy" },
  { customer: 21, name: "Sample academy term", status: "active", pay: "paid", amount: 8000, startAgo: 50, expiryIn: 0, days: 10, unit: "academy" },
  { customer: 24, name: "Sample academy term", status: "active", pay: "paid", amount: 8000, startAgo: 40, expiryIn: 40, days: 22, unit: "academy", renewedDaysAgo: 5 },
  { customer: 26, name: "Sample academy term", status: "expired", pay: "paid", amount: 8000, startAgo: 90, expiryIn: -8, days: 25, unit: "academy" },
];

export const DEMO_MEMBERSHIPS = MEM_SEEDS.map((m, i) => ({
  id: `demo-m-${i + 1}`,
  customer_id: `demo-c-${m.customer}`,
  business_unit_id: m.unit === "academy" ? ACADEMY.id : ARENA.id,
  membership_name: m.name,
  status: m.status,
  start_date: m.startAgo != null ? daysAgo(m.startAgo).slice(0, 10) : null,
  expiry_date: m.expiryIn != null ? daysAgo(-m.expiryIn).slice(0, 10) : null,
  amount: m.amount,
  payment_status: m.pay,
  notes: m.amount != null ? "Illustrative amount only." : "Sample membership enquiry.",
  created_at: daysAgo(m.days),
  last_notification_at: m.notifiedDaysAgo != null ? daysAgo(m.notifiedDaysAgo) : null,
  renewed_at: m.renewedDaysAgo != null ? daysAgo(m.renewedDaysAgo) : null,
}));

export const DEMO_MEMBERSHIP_NOTIFICATIONS = [
  {
    id: "demo-mn-1",
    membership_id: "demo-m-3",
    customer_id: "demo-c-7",
    business_unit_id: ARENA.id,
    period: "7d" as const,
    expiry_date: DEMO_MEMBERSHIPS[2]?.expiry_date ?? null,
    channel: "whatsapp",
    body: "Sample reminder sent earlier. (sample)",
    status: "sent" as const,
    provider_message_id: "demo-wamid-mn-1",
    error_details: null,
    sent_at: daysAgo(1, 11),
    created_at: daysAgo(1, 11),
  },
  {
    id: "demo-mn-2",
    membership_id: "demo-m-14",
    customer_id: "demo-c-19",
    business_unit_id: ACADEMY.id,
    period: "7d" as const,
    expiry_date: DEMO_MEMBERSHIPS[13]?.expiry_date ?? null,
    channel: "whatsapp",
    body: "Sample academy reminder. (sample)",
    status: "sent" as const,
    provider_message_id: "demo-wamid-mn-2",
    error_details: null,
    sent_at: daysAgo(2, 16),
    created_at: daysAgo(2, 16),
  },
  {
    id: "demo-mn-3",
    membership_id: "demo-m-9",
    customer_id: "demo-c-16",
    business_unit_id: ARENA.id,
    period: "today" as const,
    expiry_date: DEMO_MEMBERSHIPS[8]?.expiry_date ?? null,
    channel: "copy",
    body: "Sample reminder copied for the owner to send later. (sample)",
    status: "copied" as const,
    provider_message_id: null,
    error_details: null,
    sent_at: null,
    created_at: daysAgo(0, 9),
  },
  {
    id: "demo-mn-4",
    membership_id: "demo-m-10",
    customer_id: "demo-c-3",
    business_unit_id: ARENA.id,
    period: "after" as const,
    expiry_date: DEMO_MEMBERSHIPS[9]?.expiry_date ?? null,
    channel: "whatsapp",
    body: "Sample reminder that did not send. (sample)",
    status: "failed" as const,
    provider_message_id: null,
    error_details: "Sample provider error. Not a real send.",
    sent_at: null,
    created_at: daysAgo(1, 18),
  },
];

export const DEMO_BATCHES = [
  { id: "demo-batch-1", batch_name: "Sample evening kids", days: "Monday – Friday", start_time: "16:00", end_time: "18:00", capacity: 12, active: true, created_at: daysAgo(60) },
  { id: "demo-batch-2", batch_name: "Sample morning adults", days: "Monday, Wednesday, Friday", start_time: "07:00", end_time: "08:30", capacity: 10, active: true, created_at: daysAgo(50) },
  { id: "demo-batch-3", batch_name: "Sample weekend beginners", days: "Saturday, Sunday", start_time: "09:00", end_time: "11:00", capacity: 14, active: true, created_at: daysAgo(40) },
  { id: "demo-batch-4", batch_name: "Sample teen performance", days: "Tuesday, Thursday", start_time: "17:30", end_time: "19:00", capacity: 8, active: true, created_at: daysAgo(35) },
];

type StudentSeed = { customer: number; student: string; age: string; guardian?: string; batch: string; status: AdmissionStatus; days: number };
const STUDENT_SEEDS: StudentSeed[] = [
  { customer: 5, student: "Aisha Krishnan", age: "Kids", guardian: "Meera Krishnan", batch: "Sample evening kids", status: "new_enquiry", days: 12 },
  { customer: 4, student: "Kabir Das", age: "Adults", batch: "Sample morning adults", status: "admitted", days: 26 },
  { customer: 19, student: "Riya Nair", age: "Kids", guardian: "Kavya Nair", batch: "Sample evening kids", status: "admitted", days: 20 },
  { customer: 19, student: "Arnav Nair", age: "Kids", guardian: "Kavya Nair", batch: "Sample weekend beginners", status: "admitted", days: 20 },
  { customer: 20, student: "Dev Malhotra", age: "Adults", batch: "Sample morning adults", status: "trial_requested", days: 17 },
  { customer: 21, student: "Anvi Iyer", age: "Kids", guardian: "Pooja Iyer", batch: "Sample evening kids", status: "admitted", days: 10 },
  { customer: 22, student: "Aman Gupta", age: "Adults", batch: "Sample weekend beginners", status: "new_enquiry", days: 1 },
  { customer: 23, student: "Vihaan Bose", age: "Kids", guardian: "Ritika Bose", batch: "Sample evening kids", status: "contacted", days: 8 },
  { customer: 24, student: "Aryan Menon", age: "Kids", guardian: "Harish Menon", batch: "Sample teen performance", status: "admitted", days: 22 },
  { customer: 25, student: "Simran Kaur", age: "Kids", guardian: "Sneha Kaur", batch: "Sample evening kids", status: "admission_pending", days: 6 },
  { customer: 26, student: "Varun Pillai", age: "Adults", batch: "Sample weekend beginners", status: "contacted", days: 25 },
  { customer: 27, student: "Mia Desai", age: "Kids", guardian: "Anjali Desai", batch: "Sample evening kids", status: "new_enquiry", days: 4 },
  { customer: 28, student: "Kabir Jain", age: "Kids", guardian: "Mohit Jain", batch: "Sample teen performance", status: "trial_requested", days: 9 },
];

export const DEMO_STUDENTS = STUDENT_SEEDS.map((s, i) => {
  const parent = DEMO_CUSTOMERS[s.customer - 1];
  return {
    id: `demo-s-${i + 1}`,
    customer_id: `demo-c-${s.customer}`,
    student_name: s.student,
    date_of_birth: null,
    age_group: s.age,
    guardian_name: s.guardian ?? null,
    guardian_phone: s.guardian ? parent?.phone ?? null : null,
    preferred_batch: s.batch,
    admission_status: s.status,
    notes: "Sample coaching record.",
    created_at: daysAgo(s.days),
  };
});

type FollowSeed = { customer: number; lead: number; unit: "arena" | "academy"; title: string; due: number; hour: number; status: "open" | "completed"; days: number };
const FOLLOW_SEEDS: FollowSeed[] = [
  { customer: 2, lead: 2, unit: "arena", title: "Call about pickleball slot", due: 0, hour: 17, status: "open", days: 1 },
  { customer: 5, lead: 5, unit: "academy", title: "Share coaching details", due: -1, hour: 11, status: "open", days: 3 },
  { customer: 6, lead: 6, unit: "arena", title: "Confirm table tennis", due: 2, hour: 19, status: "open", days: 1 },
  { customer: 1, lead: 1, unit: "arena", title: "Welcome call done", due: 5, hour: 11, status: "completed", days: 6 },
  { customer: 11, lead: 11, unit: "arena", title: "Explain membership options", due: 0, hour: 12, status: "open", days: 2 },
  { customer: 16, lead: 16, unit: "arena", title: "Confirm Saturday badminton", due: -2, hour: 10, status: "open", days: 1 },
  { customer: 22, lead: 23, unit: "academy", title: "Book a trial class", due: -1, hour: 16, status: "open", days: 1 },
  { customer: 9, lead: 9, unit: "arena", title: "Reply to Instagram enquiry", due: 1, hour: 18, status: "open", days: 2 },
  { customer: 20, lead: 21, unit: "academy", title: "Share adult batch timings", due: 3, hour: 9, status: "open", days: 4 },
  { customer: 12, lead: 12, unit: "arena", title: "Send corporate slot options", due: 4, hour: 15, status: "open", days: 5 },
  { customer: 23, lead: 24, unit: "academy", title: "Call parent about kids batch", due: 1, hour: 11, status: "open", days: 2 },
  { customer: 7, lead: 7, unit: "arena", title: "Confirm weekend badminton", due: 6, hour: 10, status: "completed", days: 8 },
  { customer: 25, lead: 26, unit: "academy", title: "Share fee details", due: 0, hour: 19, status: "open", days: 2 },
  { customer: 14, lead: 14, unit: "arena", title: "Offer a later table tennis slot", due: -3, hour: 20, status: "open", days: 2 },
  { customer: 27, lead: 28, unit: "academy", title: "Reply to Instagram coaching message", due: 2, hour: 13, status: "open", days: 1 },
];

export const DEMO_FOLLOWUPS = FOLLOW_SEEDS.map((f, i) => ({
  id: `demo-f-${i + 1}`,
  customer_id: `demo-c-${f.customer}`,
  lead_id: `demo-l-${f.lead}`,
  business_unit_id: f.unit === "academy" ? ACADEMY.id : ARENA.id,
  title: f.title,
  description: "Sample reminder.",
  due_at: daysAgo(f.due, f.hour),
  status: f.status,
  completed_at: f.status === "completed" ? daysAgo(f.due, f.hour + 1) : null,
  created_at: daysAgo(f.days),
}));

type ChatSeed = { customer: number; unit: "arena" | "academy"; unread: number; lastDays: number; lastHour: number; lines: { dir: "in" | "out"; days: number; hour: number; body: string; status?: string }[] };
const CHAT_SEEDS: ChatSeed[] = [
  {
    customer: 2, unit: "arena", unread: 1, lastDays: 0, lastHour: 16,
    lines: [
      { dir: "in", days: 18, hour: 11, body: "Hi, do you have pickleball this weekend?" },
      { dir: "out", days: 18, hour: 12, body: "Thanks for writing in. We’ll share timings shortly.", status: "read" },
      { dir: "in", days: 0, hour: 16, body: "Saturday morning works." },
    ],
  },
  {
    customer: 6, unit: "arena", unread: 0, lastDays: 1, lastHour: 20,
    lines: [
      { dir: "in", days: 9, hour: 19, body: "Any table tennis after 7pm?" },
      { dir: "out", days: 8, hour: 10, body: "Yes, weekday evenings are usually open. We’ll confirm a slot.", status: "delivered" },
    ],
  },
  {
    customer: 5, unit: "academy", unread: 1, lastDays: 0, lastHour: 9,
    lines: [
      { dir: "in", days: 12, hour: 10, body: "Do you have kids coaching in the evening?" },
      { dir: "out", days: 12, hour: 11, body: "Yes. Evening kids batch is 4 to 6pm. We can share a trial time.", status: "read" },
      { dir: "in", days: 0, hour: 9, body: "Please share the trial details." },
    ],
  },
  {
    customer: 9, unit: "arena", unread: 0, lastDays: 2, lastHour: 18,
    lines: [
      { dir: "in", days: 8, hour: 14, body: "Saw you on Instagram. Any evening badminton?" },
      { dir: "out", days: 8, hour: 15, body: "Yes. Tell us a preferred day and we’ll check.", status: "read" },
    ],
  },
  {
    customer: 11, unit: "arena", unread: 0, lastDays: 3, lastHour: 12,
    lines: [
      { dir: "in", days: 6, hour: 13, body: "How much is a 3-month membership?" },
      { dir: "out", days: 6, hour: 14, body: "We’ll share the current membership options. Sample reply only.", status: "read" },
    ],
  },
  {
    customer: 14, unit: "arena", unread: 1, lastDays: 0, lastHour: 21,
    lines: [
      { dir: "in", days: 4, hour: 20, body: "Table tennis after 8?" },
      { dir: "in", days: 0, hour: 21, body: "Still waiting on a slot." },
    ],
  },
  {
    customer: 16, unit: "arena", unread: 0, lastDays: 2, lastHour: 11,
    lines: [
      { dir: "in", days: 3, hour: 10, body: "Saturday badminton for four people?" },
      { dir: "out", days: 2, hour: 11, body: "We have noted Saturday morning. We’ll confirm shortly.", status: "delivered" },
    ],
  },
  {
    customer: 19, unit: "academy", unread: 0, lastDays: 5, lastHour: 16,
    lines: [
      { dir: "in", days: 20, hour: 12, body: "Two kids, 8 and 11. Evening batch?" },
      { dir: "out", days: 19, hour: 10, body: "Both can join the evening kids batch. Sample reply only.", status: "read" },
    ],
  },
  {
    customer: 20, unit: "academy", unread: 0, lastDays: 4, lastHour: 8,
    lines: [
      { dir: "in", days: 17, hour: 9, body: "Adult beginner class?" },
      { dir: "out", days: 16, hour: 9, body: "Morning adults batch is a good start. We can book a trial.", status: "read" },
    ],
  },
  {
    customer: 22, unit: "academy", unread: 1, lastDays: 0, lastHour: 18,
    lines: [
      { dir: "in", days: 1, hour: 17, body: "Can I try a class this week?" },
      { dir: "in", days: 0, hour: 18, body: "Which day is open?" },
    ],
  },
  {
    customer: 23, unit: "academy", unread: 0, lastDays: 6, lastHour: 15,
    lines: [
      { dir: "in", days: 8, hour: 14, body: "Kids batch in the evening?" },
      { dir: "out", days: 7, hour: 11, body: "Yes, Monday to Friday 4–6pm. Sample reply only.", status: "read" },
    ],
  },
  {
    customer: 25, unit: "academy", unread: 0, lastDays: 1, lastHour: 19,
    lines: [
      { dir: "in", days: 6, hour: 18, body: "Coaching for a 9-year-old." },
      { dir: "out", days: 5, hour: 10, body: "We have a place in the evening kids batch.", status: "delivered" },
    ],
  },
  {
    customer: 27, unit: "academy", unread: 1, lastDays: 0, lastHour: 13,
    lines: [
      { dir: "in", days: 4, hour: 12, body: "Found you on Instagram. Kids coaching?" },
      { dir: "in", days: 0, hour: 13, body: "Please share fees." },
    ],
  },
  {
    customer: 7, unit: "arena", unread: 0, lastDays: 7, lastHour: 17,
    lines: [
      { dir: "in", days: 14, hour: 16, body: "Weekend badminton for two." },
      { dir: "out", days: 13, hour: 11, body: "We can look at Saturday evening.", status: "read" },
    ],
  },
  {
    customer: 12, unit: "arena", unread: 0, lastDays: 10, lastHour: 9,
    lines: [
      { dir: "in", days: 19, hour: 8, body: "Need courts for a team of six." },
      { dir: "out", days: 18, hour: 10, body: "We’ll check a weekday morning block.", status: "read" },
    ],
  },
  {
    customer: 21, unit: "academy", unread: 0, lastDays: 8, lastHour: 12,
    lines: [
      { dir: "in", days: 10, hour: 11, body: "Kabir Das suggested we write in." },
      { dir: "out", days: 9, hour: 10, body: "Welcome. We’ll share the kids batch details.", status: "read" },
    ],
  },
  {
    customer: 1, unit: "arena", unread: 0, lastDays: 12, lastHour: 19,
    lines: [
      { dir: "in", days: 21, hour: 18, body: "Booked badminton last week. Can we repeat?" },
      { dir: "out", days: 20, hour: 10, body: "Glad you enjoyed it. We’ll hold an evening slot.", status: "read" },
    ],
  },
  {
    customer: 28, unit: "academy", unread: 0, lastDays: 3, lastHour: 17,
    lines: [
      { dir: "in", days: 9, hour: 16, body: "A colleague’s child trains with you. Trial for mine?" },
      { dir: "out", days: 8, hour: 11, body: "Yes. Teen performance batch has a trial this week.", status: "delivered" },
    ],
  },
];

export const DEMO_CONVERSATIONS = CHAT_SEEDS.map((c, i) => {
  const person = DEMO_CUSTOMERS[c.customer - 1];
  return {
    id: `demo-wa-${i + 1}`,
    customer_id: `demo-c-${c.customer}`,
    business_unit_id: c.unit === "academy" ? ACADEMY.id : ARENA.id,
    wa_id: person?.normalized_phone ?? `9190000100${String(c.customer).padStart(2, "0")}`,
    status: "open" as const,
    last_message_at: daysAgo(c.lastDays, c.lastHour),
    unread_count: c.unread,
    created_at: daysAgo(Math.max(c.lastDays, 8)),
    updated_at: daysAgo(c.lastDays, c.lastHour),
  };
});

export const DEMO_MESSAGES = CHAT_SEEDS.flatMap((c, i) =>
  c.lines.map((line, j) => ({
    id: `demo-msg-${i + 1}-${j + 1}`,
    conversation_id: `demo-wa-${i + 1}`,
    meta_message_id: `demo-mid-${i + 1}-${j + 1}`,
    direction: line.dir,
    message_type: "text",
    body: `${line.body} (sample)`,
    template_name: null,
    status: line.status ?? (line.dir === "in" ? "received" : "sent"),
    error_details: null,
    sent_at: daysAgo(line.days, line.hour),
    delivered_at: daysAgo(line.days, line.hour),
    read_at: line.status === "read" ? daysAgo(line.days, line.hour + 1) : null,
    created_at: daysAgo(line.days, line.hour),
  })),
);

export const DEMO_ACTIVITIES = [
  { id: "demo-a-1", lead_id: "demo-l-5", activity_type: "created", description: "Website enquiry received. (sample)", created_at: daysAgo(12) },
  { id: "demo-a-2", lead_id: "demo-l-2", activity_type: "whatsapp", description: "Inbound WhatsApp message. (sample)", created_at: daysAgo(0, 16) },
  { id: "demo-a-3", lead_id: "demo-l-1", activity_type: "status_change", description: "Status changed to Customer Confirmed. (sample)", created_at: daysAgo(3) },
  { id: "demo-a-4", lead_id: "demo-l-19", activity_type: "created", description: "Academy enquiry received. (sample)", created_at: daysAgo(20) },
  { id: "demo-a-5", lead_id: "demo-l-23", activity_type: "created", description: "Trial class enquiry. (sample)", created_at: daysAgo(1) },
  { id: "demo-a-6", lead_id: "demo-l-10", activity_type: "status_change", description: "Walk-in pickleball marked as confirmed. (sample)", created_at: daysAgo(4) },
  { id: "demo-a-7", lead_id: "demo-l-9", activity_type: "whatsapp", description: "Instagram visitor wrote on WhatsApp. (sample)", created_at: daysAgo(8, 14) },
  { id: "demo-a-8", lead_id: "demo-l-21", activity_type: "status_change", description: "Academy enquiry became a customer. (sample)", created_at: daysAgo(7) },
];

export const DEMO_TEMPLATES = [
  { template_name: "sample_thanks", language: "en", approval_status: "approved", category: "utility" },
  { template_name: "sample_follow_up", language: "en", approval_status: "approved", category: "utility" },
];
