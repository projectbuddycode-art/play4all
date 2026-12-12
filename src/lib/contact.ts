import { site, whatsappMessages } from "@/config/site";

const digits = (value: string) => value.replace(/\D/g, "");

export const isWhatsAppConfigured = digits(site.contact.whatsappNumber).length >= 10;

/** wa.me deep link to the business number, or null when no number is configured. */
export function whatsappHref(message: string = whatsappMessages.general): string | null {
  if (!isWhatsAppConfigured) return null;
  return `https://wa.me/${digits(site.contact.whatsappNumber)}?text=${encodeURIComponent(message)}`;
}

export function telHref(): string | null {
  return site.contact.phone ? `tel:${site.contact.phone.replace(/[^\d+]/g, "")}` : null;
}

export function mailHref(subject?: string, body?: string): string | null {
  if (!site.contact.email) return null;
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (body) params.set("body", body);
  const query = params.toString().replace(/\+/g, "%20");
  return `mailto:${site.contact.email}${query ? `?${query}` : ""}`;
}

/** Accepts Indian mobile numbers with optional +91 / 0 prefix, spaces or dashes. */
export function normalizeIndianPhone(input: string): string | null {
  let d = digits(input);
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}
