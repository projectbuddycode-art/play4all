import { describe, expect, it } from "vitest";
import { normalizeCrmPhone, phoneFromWaId, waIdFromPhone } from "./phone";

describe("customer phone normalisation", () => {
  it("deduplicates Indian formats onto the same e164 id", () => {
    const a = normalizeCrmPhone("9920773308");
    const b = normalizeCrmPhone("+91 99207 73308");
    const c = normalizeCrmPhone("09920773308");
    const d = normalizeCrmPhone("919920773308");
    expect(a?.e164).toBe("919920773308");
    expect(b?.e164).toBe(a?.e164);
    expect(c?.e164).toBe(a?.e164);
    expect(d?.e164).toBe(a?.e164);
    expect(a?.national).toBe("9920773308");
  });

  it("rejects invalid numbers", () => {
    expect(normalizeCrmPhone("12345")).toBeNull();
    expect(normalizeCrmPhone("5123456789")).toBeNull();
  });

  it("round-trips WhatsApp ids", () => {
    expect(waIdFromPhone("9920773308")).toBe("919920773308");
    expect(phoneFromWaId("919920773308")?.national).toBe("9920773308");
  });
});
