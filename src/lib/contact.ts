import { site, whatsappMessages, type EnquiryInterest } from "@/config/site";

const digits = (value: string) => value.replace(/\D/g, "");

const WA_REL = "noopener noreferrer";

/** Indian 10-digit mobiles get a 91 prefix so wa.me opens the right chat. */
export function internationalWhatsAppNumber(raw: string): string | null {
  let d = digits(raw);
  if (!d) return null;
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  if (d.length === 10 && /^[6-9]/.test(d)) d = `91${d}`;
  if (d.length < 10 || d.length > 15) return null;
  return d;
}

export const whatsappNumber = internationalWhatsAppNumber(site.contact.whatsappNumber);
export const isWhatsAppConfigured = !!whatsappNumber;

function waMe(phone: string, message: string) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/** Official WhatsApp chat URL, or null when no business number is configured. */
export function whatsappHref(message: string = whatsappMessages.general): string | null {
  if (!whatsappNumber) return null;
  return waMe(whatsappNumber, message);
}

const ENQUIRE_MESSAGE: Record<EnquiryInterest, string> = {
  badminton: whatsappMessages.badminton,
  pickleball: whatsappMessages.pickleball,
  "table-tennis": whatsappMessages.tableTennis,
  membership: whatsappMessages.membership,
  academy: whatsappMessages.academy,
  general: whatsappMessages.booking,
};

/** Direct WhatsApp URL for an Enquire CTA. */
export function enquireHref(interest: EnquiryInterest = "general"): string | null {
  return whatsappHref(ENQUIRE_MESSAGE[interest]);
}

/** Group invite if set; otherwise a pre-filled chat with the business number. */
export function communityHref(): string | null {
  const raw = site.social.whatsappCommunity.trim();
  if (raw) {
    if (/^https?:\/\/(chat\.whatsapp\.com|wa\.me)\//i.test(raw)) return raw;
    if (raw.startsWith("chat.whatsapp.com/") || raw.startsWith("wa.me/")) return `https://${raw}`;
    if (/^[A-Za-z0-9_-]+$/.test(raw)) return `https://chat.whatsapp.com/${raw}`;
  }
  return whatsappHref(whatsappMessages.community);
}

export const WA_LINK_ATTRS = {
  target: "_blank" as const,
  rel: WA_REL,
};

/** Opens WhatsApp in a new tab; falls back to a same-tab redirect if the popup is blocked. */
export function openWhatsApp(url: string) {
  const popup = window.open(url, "_blank", "noopener,noreferrer");
  if (!popup) window.location.assign(url);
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
