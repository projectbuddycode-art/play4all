export const TIMEZONE = "Asia/Kolkata";

export const BUSINESS_SLUGS = {
  arena: "play4all-arena",
  academy: "citi-smashers-academy",
} as const;

export type BusinessFilter = "all" | "arena" | "academy";

export const LEAD_STATUSES = ["new", "contacted", "interested", "converted", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_PRIORITIES = ["low", "normal", "high"] as const;
export type LeadPriority = (typeof LEAD_PRIORITIES)[number];

export const LEAD_SOURCES = ["website", "whatsapp", "phone", "walk_in", "referral", "other"] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export const INTERESTS = [
  "badminton",
  "pickleball",
  "table-tennis",
  "membership",
  "academy",
  "general",
  "whatsapp",
] as const;
export type Interest = (typeof INTERESTS)[number];

export const COURT_SPORTS = ["badminton", "pickleball", "table-tennis"] as const;
export type CourtSport = (typeof COURT_SPORTS)[number];

export const BOOKING_STATUSES = [
  "new",
  "contacted",
  "awaiting_confirmation",
  "confirmed_by_owner",
  "completed",
  "cancelled",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const MEMBERSHIP_STATUSES = ["pending", "active", "expired", "cancelled"] as const;
export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];

export const PAYMENT_STATUSES = ["unpaid", "partial", "paid", "refunded"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const ADMISSION_STATUSES = [
  "new_enquiry",
  "contacted",
  "trial_requested",
  "admission_pending",
  "admitted",
  "not_proceeding",
] as const;
export type AdmissionStatus = (typeof ADMISSION_STATUSES)[number];

export const FOLLOW_UP_STATUSES = ["open", "completed", "cancelled"] as const;

export const INTEREST_LABELS: Record<Interest, string> = {
  badminton: "Badminton",
  pickleball: "Pickleball",
  "table-tennis": "Table tennis",
  membership: "Membership",
  academy: "Academy",
  general: "General",
  whatsapp: "WhatsApp",
};

export const STATUS_LABELS: Record<LeadStatus, string> = {
  new: "New Enquiry",
  contacted: "Contacted",
  interested: "Interested",
  converted: "Customer Confirmed",
  lost: "Not Proceeding",
};

export const BOOKING_LABELS: Record<BookingStatus, string> = {
  new: "New",
  contacted: "Contacted",
  awaiting_confirmation: "Awaiting confirmation",
  confirmed_by_owner: "Confirmed by owner",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const ADMISSION_LABELS: Record<AdmissionStatus, string> = {
  new_enquiry: "New enquiry",
  contacted: "Contacted",
  trial_requested: "Trial requested",
  admission_pending: "Admission pending",
  admitted: "Admitted",
  not_proceeding: "Not proceeding",
};

export const SOURCE_LABELS: Record<LeadSource, string> = {
  website: "Website",
  whatsapp: "WhatsApp",
  phone: "Phone",
  walk_in: "Walk-in",
  referral: "Referral",
  other: "Other",
};

export function businessSlugForInterest(interest: Interest): "play4all-arena" | "citi-smashers-academy" {
  return interest === "academy" ? BUSINESS_SLUGS.academy : BUSINESS_SLUGS.arena;
}

export function isCourtInterest(interest: string): interest is CourtSport {
  return (COURT_SPORTS as readonly string[]).includes(interest);
}

export const PAGE_SIZE = 25;
