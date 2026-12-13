import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { isOptOutText, verifyHubSignature } from "./crypto";

describe("webhook signature", () => {
  const secret = "test-app-secret";
  const body = JSON.stringify({ object: "whatsapp_business_account", entry: [] });

  it("accepts a valid X-Hub-Signature-256", () => {
    const sig = "sha256=" + createHmac("sha256", secret).update(body, "utf8").digest("hex");
    expect(verifyHubSignature(body, sig, secret)).toBe(true);
  });

  it("rejects an invalid signature", () => {
    expect(verifyHubSignature(body, "sha256=deadbeef", secret)).toBe(false);
    expect(verifyHubSignature(body, null, secret)).toBe(false);
    expect(verifyHubSignature(body, "sha256=abc", "")).toBe(false);
  });
});

describe("opt-out handling", () => {
  it("recognises STOP variants", () => {
    expect(isOptOutText("stop")).toBe(true);
    expect(isOptOutText("UNSUBSCRIBE")).toBe(true);
    expect(isOptOutText("Hello")).toBe(false);
  });
});
