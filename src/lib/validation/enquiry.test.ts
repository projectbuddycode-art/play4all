import { describe, expect, it } from "vitest";
import { enquirySchema } from "./enquiry";
import { businessSlugForInterest, isCourtInterest } from "@/lib/crm/constants";
import { outboundTemplateSchema } from "./crm";

describe("website enquiry persistence rules", () => {
  it("accepts a valid court enquiry", () => {
    const parsed = enquirySchema.safeParse({
      name: "Anita Rao",
      phone: "9876543210",
      interest: "badminton",
      date: "2026-12-20",
      time: "Evening",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(isCourtInterest(parsed.data.interest)).toBe(true);
      expect(businessSlugForInterest(parsed.data.interest)).toBe("play4all-arena");
    }
  });

  it("routes academy enquiries to Citi Smashers Academy", () => {
    expect(businessSlugForInterest("academy")).toBe("citi-smashers-academy");
  });

  it("routes membership enquiries to Play4All Arena", () => {
    expect(businessSlugForInterest("membership")).toBe("play4all-arena");
  });

  it("rejects a bad phone", () => {
    const parsed = enquirySchema.safeParse({ name: "A", phone: "12", interest: "general" });
    expect(parsed.success).toBe(false);
  });
});

describe("outbound template validation", () => {
  it("requires a lowercase template name", () => {
    const bad = outboundTemplateSchema.safeParse({
      conversationId: "00000000-0000-0000-0000-000000000000",
      templateName: "Hello World",
    });
    expect(bad.success).toBe(false);
    const ok = outboundTemplateSchema.safeParse({
      conversationId: "00000000-0000-0000-0000-000000000000",
      templateName: "enquiry_ack",
      language: "en",
    });
    expect(ok.success).toBe(true);
  });
});
