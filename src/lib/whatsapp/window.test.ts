import { describe, expect, it } from "vitest";
import { withinCustomerServiceWindow } from "./window";
import { classifyInbound } from "./automation";
import { whatsappEnv } from "./config";

describe("customer service window", () => {
  it("allows replies within 24 hours", () => {
    expect(withinCustomerServiceWindow(new Date().toISOString())).toBe(true);
    expect(withinCustomerServiceWindow(new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString())).toBe(false);
    expect(withinCustomerServiceWindow(null)).toBe(false);
  });
});

describe("inbound classification", () => {
  it("classifies conservatively", async () => {
    expect((await classifyInbound("I want badminton coaching at the academy")).interest).toBe("academy");
    expect((await classifyInbound("membership details")).interest).toBe("membership");
    expect((await classifyInbound("pickleball tomorrow")).interest).toBe("pickleball");
    expect((await classifyInbound("Hi")).interest).toBe("whatsapp");
  });
});

describe("missing WhatsApp configuration", () => {
  it("reports not_configured when secrets are absent", () => {
    expect(whatsappEnv().configured).toBe(false);
    expect(whatsappEnv().status).toBe("not_configured");
  });
});
