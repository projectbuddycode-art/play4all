const digits = (value: string) => value.replace(/\D/g, "");

export type NormalizedPhone = {
  national: string;
  e164: string;
  display: string;
};

/** Indian mobile → 10-digit national + 91-prefixed WhatsApp / E.164 id. */
export function normalizeCrmPhone(input: string): NormalizedPhone | null {
  let d = digits(input);
  if (!d) return null;
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 13 && d.startsWith("091")) d = d.slice(3);
  if (!/^[6-9]\d{9}$/.test(d)) return null;
  return {
    national: d,
    e164: `91${d}`,
    display: `+91 ${d.slice(0, 5)} ${d.slice(5)}`,
  };
}

export function waIdFromPhone(input: string): string | null {
  const n = normalizeCrmPhone(input);
  return n?.e164 ?? null;
}

export function phoneFromWaId(waId: string): NormalizedPhone | null {
  return normalizeCrmPhone(waId);
}
