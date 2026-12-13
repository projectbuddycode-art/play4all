import { describe, expect, it } from "vitest";
import { isOwnerEmail } from "./env";
import { rateLimit } from "@/lib/crm/rate-limit";
import { followUpSchema } from "@/lib/validation/crm";

describe("owner-only access", () => {
  it("rejects emails that are not the allowlist", () => {
    expect(isOwnerEmail("someone@example.com")).toBe(false);
    expect(isOwnerEmail(null)).toBe(false);
  });
});

describe("follow-up scheduling", () => {
  it("requires a title, customer and due date", () => {
    const bad = followUpSchema.safeParse({ customerId: "not-a-uuid", title: "x", dueAt: "" });
    expect(bad.success).toBe(false);
    const ok = followUpSchema.safeParse({
      customerId: "00000000-0000-0000-0000-000000000000",
      title: "Call back",
      dueAt: "2026-12-14T10:00",
    });
    expect(ok.success).toBe(true);
  });
});

describe("enquiry rate limit", () => {
  it("blocks after the window is exceeded", () => {
    const key = `test:${Math.random()}`;
    expect(rateLimit(key, 2, 60_000).ok).toBe(true);
    expect(rateLimit(key, 2, 60_000).ok).toBe(true);
    expect(rateLimit(key, 2, 60_000).ok).toBe(false);
  });
});
