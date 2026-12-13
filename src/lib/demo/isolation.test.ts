import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DEMO_BOOKINGS,
  DEMO_CONVERSATIONS,
  DEMO_CUSTOMERS,
  DEMO_FOLLOWUPS,
  DEMO_LEADS,
  DEMO_MEMBERSHIPS,
  DEMO_MEMBERSHIP_NOTIFICATIONS,
  DEMO_MESSAGES,
  DEMO_STUDENTS,
} from "./fixtures";
import { demoMetrics, demoReminderRows, demoWriteBlocked } from "./data";

const dir = dirname(fileURLToPath(import.meta.url));

describe("demo data isolation", () => {
  it("never includes the live business WhatsApp number", () => {
    const blob = JSON.stringify({ DEMO_CUSTOMERS, DEMO_MESSAGES, DEMO_MEMBERSHIP_NOTIFICATIONS });
    expect(blob).not.toContain("9920773308");
    expect(blob).not.toContain("919920773308");
  });

  it("uses only sample phone prefixes", () => {
    for (const c of DEMO_CUSTOMERS) {
      expect(c.normalized_phone.startsWith("9190000")).toBe(true);
      expect(c.id.startsWith("demo-")).toBe(true);
    }
  });

  it("does not import production database or WhatsApp send clients", () => {
    const src = readFileSync(join(dir, "data.ts"), "utf8");
    expect(src).not.toContain("@/lib/supabase/admin");
    expect(src).not.toContain("createServiceSupabase");
    expect(src).not.toContain("@/lib/whatsapp/client");
    expect(src).not.toContain("sendTextMessage");
    expect(src).not.toContain("SUPABASE_SERVICE_ROLE");
  });

  it("blocks writes instead of mutating anything", () => {
    const result = demoWriteBlocked();
    expect(result.sent).toBe(false);
    expect(result.error).toMatch(/demonstration/i);
  });

  it("builds dashboard numbers from sample records only", () => {
    const metrics = demoMetrics("all");
    expect(metrics.totalLeads).toBeGreaterThan(0);
    expect(metrics.newLeads + metrics.contactedLeads + metrics.interestedLeads + metrics.convertedLeads + metrics.lostLeads).toBe(
      metrics.totalLeads,
    );
  });

  it("does not put /demo behind owner login", () => {
    const root = join(dir, "../../..");
    const proxy = readFileSync(join(root, "src/proxy.ts"), "utf8");
    expect(proxy).toContain('"/admin/:path*"');
    expect(proxy).not.toContain("/demo");
    const demoLogin = readFileSync(join(root, "src/app/demo/login/page.tsx"), "utf8");
    expect(demoLogin).toContain('redirect("/demo")');
    expect(demoLogin).not.toContain("supabase");
    const loginForm = readFileSync(join(root, "src/app/admin/login/LoginForm.tsx"), "utf8");
    expect(loginForm).toContain('href="/demo"');
    expect(loginForm).toContain("Open sample dashboard");
  });

  it("does not pass functions into the enquiry board", () => {
    const root = join(dir, "../../..");
    const kanban = readFileSync(join(root, "src/components/admin/Kanban.tsx"), "utf8");
    expect(kanban).toContain("customerBasePath");
    expect(kanban).not.toContain("customerHref");
    const demoLeads = readFileSync(join(root, "src/app/demo/leads/page.tsx"), "utf8");
    expect(demoLeads).not.toContain("customerHref=");
  });

  it("has a complete, consistent sample set", () => {
    const ids = new Set(DEMO_CUSTOMERS.map((c) => c.id));
    const leadIds = new Set(DEMO_LEADS.map((l) => l.id));
    expect(DEMO_CUSTOMERS.length).toBeGreaterThanOrEqual(20);
    expect(DEMO_LEADS.length).toBeGreaterThanOrEqual(25);
    expect(DEMO_BOOKINGS.length).toBeGreaterThanOrEqual(10);
    expect(DEMO_MEMBERSHIPS.length).toBeGreaterThanOrEqual(10);
    expect(DEMO_STUDENTS.length).toBeGreaterThanOrEqual(10);
    expect(DEMO_FOLLOWUPS.length).toBeGreaterThanOrEqual(10);
    expect(DEMO_CONVERSATIONS.length).toBeGreaterThanOrEqual(15);
    for (const lead of DEMO_LEADS) expect(ids.has(lead.customer_id)).toBe(true);
    for (const booking of DEMO_BOOKINGS) expect(leadIds.has(booking.lead_id)).toBe(true);
    for (const membership of DEMO_MEMBERSHIPS) expect(ids.has(membership.customer_id)).toBe(true);
    for (const student of DEMO_STUDENTS) expect(ids.has(student.customer_id)).toBe(true);
    for (const follow of DEMO_FOLLOWUPS) {
      expect(ids.has(follow.customer_id)).toBe(true);
      if (follow.lead_id) expect(leadIds.has(follow.lead_id)).toBe(true);
    }
    for (const convo of DEMO_CONVERSATIONS) expect(ids.has(convo.customer_id)).toBe(true);
    const convoIds = new Set(DEMO_CONVERSATIONS.map((c) => c.id));
    for (const message of DEMO_MESSAGES) expect(convoIds.has(message.conversation_id)).toBe(true);
  });

  it("covers every membership expiry bucket without sending WhatsApp", () => {
    const lives = new Set(demoReminderRows("all").map((row) => row.lifecycle));
    expect(lives.has("active")).toBe(true);
    expect(lives.has("expiring_7")).toBe(true);
    expect(lives.has("expiring_3")).toBe(true);
    expect(lives.has("expires_today")).toBe(true);
    expect(lives.has("expired")).toBe(true);
    expect(lives.has("renewed")).toBe(true);
    expect(DEMO_MEMBERSHIP_NOTIFICATIONS.some((n) => n.status === "sent")).toBe(true);
    expect(DEMO_MEMBERSHIP_NOTIFICATIONS.some((n) => n.status === "copied")).toBe(true);
    expect(DEMO_MEMBERSHIP_NOTIFICATIONS.some((n) => n.status === "failed")).toBe(true);
    const demoPage = readFileSync(join(dir, "../../app/demo/membership-reminders/page.tsx"), "utf8");
    expect(demoPage).toContain("whatsappConfigured={false}");
    expect(demoPage).not.toContain("notifyMembershipAction");
  });
});
