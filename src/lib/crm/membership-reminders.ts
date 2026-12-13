import { TIMEZONE } from "./constants";

export const REMINDER_PERIODS = ["7d", "3d", "today", "after", "manual"] as const;
export type ReminderPeriod = (typeof REMINDER_PERIODS)[number];

export const MEMBERSHIP_LIFECYCLES = [
  "active",
  "expiring_7",
  "expiring_3",
  "expires_today",
  "expired",
  "renewed",
  "pending",
  "cancelled",
] as const;
export type MembershipLifecycle = (typeof MEMBERSHIP_LIFECYCLES)[number];

export const LIFECYCLE_LABELS: Record<MembershipLifecycle, string> = {
  active: "Active",
  expiring_7: "Expiring in 7 days",
  expiring_3: "Expiring in 3 days",
  expires_today: "Expires today",
  expired: "Expired",
  renewed: "Renewed",
  pending: "Waiting for Action",
  cancelled: "Cancelled",
};

export type ReminderRules = {
  days7: boolean;
  days3: boolean;
  onExpiry: boolean;
  afterExpiry: boolean;
  autoSend: boolean;
  autoSendConfirmed: boolean;
  templateName: string;
  templateLanguage: string;
};

export const DEFAULT_REMINDER_RULES: ReminderRules = {
  days7: true,
  days3: true,
  onExpiry: true,
  afterExpiry: false,
  autoSend: false,
  autoSendConfirmed: false,
  templateName: "",
  templateLanguage: "en",
};

export function istYmd(reference = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(reference);
}

export function formatExpiryPlain(ymd: string | null | undefined) {
  if (!ymd) return "the expiry date";
  const date = new Date(`${ymd}T00:00:00+05:30`);
  if (Number.isNaN(date.getTime())) return ymd;
  return date.toLocaleDateString("en-IN", {
    timeZone: TIMEZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function daysUntilExpiry(expiryYmd: string | null | undefined, today = istYmd()) {
  if (!expiryYmd) return null;
  const start = Date.parse(`${today}T00:00:00+05:30`);
  const end = Date.parse(`${expiryYmd}T00:00:00+05:30`);
  if (Number.isNaN(start) || Number.isNaN(end)) return null;
  return Math.round((end - start) / 86_400_000);
}

export function remainingDaysLabel(days: number | null) {
  if (days == null) return "No expiry date";
  if (days < 0) return `Expired ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} ago`;
  if (days === 0) return "Expires today";
  if (days === 1) return "1 day left";
  return `${days} days left`;
}

export function membershipLifecycle(
  membership: {
    status: string;
    expiry_date?: string | null;
    renewed_at?: string | null;
  },
  today = istYmd(),
): MembershipLifecycle {
  if (membership.status === "cancelled") return "cancelled";
  if (membership.status === "pending" && !membership.expiry_date) return "pending";
  const days = daysUntilExpiry(membership.expiry_date, today);
  if (days == null) return membership.status === "expired" ? "expired" : membership.status === "active" ? "active" : "pending";
  if (days < 0) return "expired";
  if (days === 0) return "expires_today";
  if (days <= 3) return "expiring_3";
  if (days <= 7) return "expiring_7";
  if (membership.renewed_at) return "renewed";
  return "active";
}

export function periodForLifecycle(lifecycle: MembershipLifecycle): ReminderPeriod | null {
  if (lifecycle === "expiring_7") return "7d";
  if (lifecycle === "expiring_3") return "3d";
  if (lifecycle === "expires_today") return "today";
  if (lifecycle === "expired") return "after";
  return null;
}

export function ruleAllowsPeriod(rules: ReminderRules, period: ReminderPeriod | null) {
  if (!period || period === "manual") return true;
  if (period === "7d") return rules.days7;
  if (period === "3d") return rules.days3;
  if (period === "today") return rules.onExpiry;
  if (period === "after") return rules.afterExpiry;
  return false;
}

export function reminderKey(membershipId: string, period: ReminderPeriod, expiryDate: string | null) {
  return `${membershipId}:${period}:${expiryDate ?? "none"}`;
}

export function alreadyNotified(
  existing: { membership_id: string; period: string; expiry_date: string | null; status?: string }[],
  membershipId: string,
  period: ReminderPeriod,
  expiryDate: string | null,
) {
  if (period === "manual") return false;
  return existing.some(
    (row) =>
      row.membership_id === membershipId &&
      row.period === period &&
      (row.expiry_date ?? null) === (expiryDate ?? null) &&
      (row.status == null || row.status === "sent"),
  );
}

export function isDueReminder(
  row: { lifecycle: MembershipLifecycle; already_notified: boolean },
  rules: ReminderRules,
) {
  const period = periodForLifecycle(row.lifecycle);
  if (!period || period === "manual") return false;
  if (!ruleAllowsPeriod(rules, period)) return false;
  return !row.already_notified;
}

export function defaultReminderMessage(input: {
  customerName: string;
  expiryDate: string | null;
  business: "arena" | "academy";
}) {
  const name = input.customerName.trim() || "there";
  const expiry = formatExpiryPlain(input.expiryDate);
  if (input.business === "academy") {
    return `Hello ${name}!

This is a friendly reminder from Citi Smashers Academy.

Your membership is due to expire on ${expiry}.

We would be happy to help you renew so training can continue.

Please contact us if you would like to renew.

Thank you,
Citi Smashers Academy`;
  }
  return `Hello ${name}!

This is a friendly reminder from Play4All Arena.

Your membership is due to expire on ${expiry}.

We would be happy to help you renew your membership and continue enjoying your sports sessions with us.

Please contact us if you would like to renew.

Thank you,
Play4All Arena`;
}

export type MembershipReminderRow = {
  id: string;
  customer_id: string;
  customer_name: string;
  phone: string;
  marketing_opt_in: boolean;
  membership_name: string;
  start_date: string | null;
  expiry_date: string | null;
  status: string;
  last_notification_at: string | null;
  renewed_at: string | null;
  business_unit_id: string;
  business_name: string;
  days_left: number | null;
  days_label: string;
  lifecycle: MembershipLifecycle;
  already_notified: boolean;
  in_window: boolean;
  preview: string;
};

export function buildReminderRow(input: {
  id: string;
  customer_id: string;
  customer_name: string;
  phone: string;
  marketing_opt_in: boolean;
  membership_name: string;
  start_date: string | null;
  expiry_date: string | null;
  status: string;
  last_notification_at: string | null;
  renewed_at: string | null;
  business_unit_id: string;
  business_name: string;
  in_window: boolean;
  notified: boolean;
}): MembershipReminderRow {
  const daysLeft = daysUntilExpiry(input.expiry_date);
  const lifecycle = membershipLifecycle(input);
  const academy = /academy/i.test(input.business_name);
  return {
    ...input,
    days_left: daysLeft,
    days_label: remainingDaysLabel(daysLeft),
    lifecycle,
    already_notified: input.notified,
    preview: defaultReminderMessage({
      customerName: input.customer_name,
      expiryDate: input.expiry_date,
      business: academy ? "academy" : "arena",
    }),
  };
}

export function summariseMemberships<T extends { status: string; expiry_date?: string | null; renewed_at?: string | null }>(
  rows: T[],
  today = istYmd(),
) {
  const counts = {
    expiringSoon: 0,
    expiringToday: 0,
    expired: 0,
    renewed: 0,
  };
  for (const row of rows) {
    const life = membershipLifecycle(row, today);
    if (life === "expiring_7" || life === "expiring_3") counts.expiringSoon += 1;
    if (life === "expires_today") counts.expiringToday += 1;
    if (life === "expired") counts.expired += 1;
    if (life === "renewed") counts.renewed += 1;
  }
  return counts;
}
