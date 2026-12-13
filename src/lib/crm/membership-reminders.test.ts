import { describe, expect, it } from "vitest";
import {
  alreadyNotified,
  daysUntilExpiry,
  defaultReminderMessage,
  isDueReminder,
  membershipLifecycle,
  periodForLifecycle,
  remainingDaysLabel,
  ruleAllowsPeriod,
  summariseMemberships,
  DEFAULT_REMINDER_RULES,
} from "./membership-reminders";

describe("membership expiry calculations", () => {
  it("counts remaining days in India time using calendar dates", () => {
    expect(daysUntilExpiry("2026-12-20", "2026-12-13")).toBe(7);
    expect(daysUntilExpiry("2026-12-16", "2026-12-13")).toBe(3);
    expect(daysUntilExpiry("2026-12-13", "2026-12-13")).toBe(0);
    expect(daysUntilExpiry("2026-12-10", "2026-12-13")).toBe(-3);
    expect(daysUntilExpiry(null, "2026-12-13")).toBeNull();
  });

  it("maps dates to clear membership categories", () => {
    const today = "2026-12-13";
    expect(membershipLifecycle({ status: "active", expiry_date: "2027-01-20" }, today)).toBe("active");
    expect(membershipLifecycle({ status: "active", expiry_date: "2026-12-20" }, today)).toBe("expiring_7");
    expect(membershipLifecycle({ status: "active", expiry_date: "2026-12-16" }, today)).toBe("expiring_3");
    expect(membershipLifecycle({ status: "active", expiry_date: "2026-12-13" }, today)).toBe("expires_today");
    expect(membershipLifecycle({ status: "active", expiry_date: "2026-12-01" }, today)).toBe("expired");
    expect(membershipLifecycle({ status: "active", expiry_date: "2027-02-01", renewed_at: "2026-12-01" }, today)).toBe("renewed");
    expect(membershipLifecycle({ status: "cancelled", expiry_date: "2026-12-20" }, today)).toBe("cancelled");
  });

  it("uses plain remaining-day labels", () => {
    expect(remainingDaysLabel(7)).toBe("7 days left");
    expect(remainingDaysLabel(1)).toBe("1 day left");
    expect(remainingDaysLabel(0)).toBe("Expires today");
    expect(remainingDaysLabel(-1)).toBe("Expired 1 day ago");
  });

  it("prevents duplicate reminders for the same period and expiry", () => {
    const rows = [{ membership_id: "m1", period: "7d", expiry_date: "2026-12-20" }];
    expect(alreadyNotified(rows, "m1", "7d", "2026-12-20")).toBe(true);
    expect(alreadyNotified(rows, "m1", "3d", "2026-12-20")).toBe(false);
    expect(alreadyNotified(rows, "m1", "manual", "2026-12-20")).toBe(false);
    expect(alreadyNotified([{ membership_id: "m1", period: "7d", expiry_date: "2026-12-20", status: "failed" }], "m1", "7d", "2026-12-20")).toBe(false);
    expect(alreadyNotified([{ membership_id: "m1", period: "7d", expiry_date: "2026-12-20", status: "copied" }], "m1", "7d", "2026-12-20")).toBe(false);
  });

  it("keeps automatic sending off until the owner turns it on", () => {
    expect(DEFAULT_REMINDER_RULES.autoSend).toBe(false);
    expect(DEFAULT_REMINDER_RULES.autoSendConfirmed).toBe(false);
    expect(
      isDueReminder({ lifecycle: "expiring_7", already_notified: false }, DEFAULT_REMINDER_RULES),
    ).toBe(true);
    expect(
      isDueReminder({ lifecycle: "expiring_7", already_notified: true }, DEFAULT_REMINDER_RULES),
    ).toBe(false);
    expect(
      isDueReminder({ lifecycle: "expired", already_notified: false }, DEFAULT_REMINDER_RULES),
    ).toBe(false);
  });

  it("honours owner reminder switches", () => {
    const off = { ...DEFAULT_REMINDER_RULES, days7: false, afterExpiry: false };
    expect(ruleAllowsPeriod(off, "7d")).toBe(false);
    expect(ruleAllowsPeriod(off, "3d")).toBe(true);
    expect(ruleAllowsPeriod(off, "after")).toBe(false);
    expect(periodForLifecycle("expiring_7")).toBe("7d");
  });

  it("builds reminder copy without prices or invented offers", () => {
    const arena = defaultReminderMessage({ customerName: "Priya Menon", expiryDate: "2026-12-20", business: "arena" });
    const academy = defaultReminderMessage({ customerName: "Meera Krishnan", expiryDate: "2026-12-16", business: "academy" });
    expect(arena).toContain("Priya Menon");
    expect(arena).toContain("Play4All Arena");
    expect(arena).not.toMatch(/₹|Rs\.|rupee/i);
    expect(academy).toContain("Citi Smashers Academy");
    expect(academy).toContain("Meera Krishnan");
  });

  it("summarises dashboard reminder cards from sample records", () => {
    const today = "2026-12-13";
    const counts = summariseMemberships(
      [
        { status: "active", expiry_date: "2026-12-20" },
        { status: "active", expiry_date: "2026-12-16" },
        { status: "active", expiry_date: "2026-12-13" },
        { status: "expired", expiry_date: "2026-12-01" },
        { status: "active", expiry_date: "2027-02-01", renewed_at: "2026-12-01" },
      ],
      today,
    );
    expect(counts.expiringSoon).toBe(2);
    expect(counts.expiringToday).toBe(1);
    expect(counts.expired).toBe(1);
    expect(counts.renewed).toBe(1);
  });
});
