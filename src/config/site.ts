/**
 * PLAY4ALL ARENA — central site configuration.
 *
 * Every business detail shown on the website lives here. Values marked
 * `TODO(client)` are placeholders that must be confirmed by the client
 * before launch. Empty strings are treated as "not provided": the related
 * UI either hides itself or shows a clearly-marked placeholder hint while
 * `showPlaceholderHints` is true.
 */

export const site = {
  name: "Play4All Arena",
  shortName: "Play4All",
  tagline: "Your game. Your arena.",
  description:
    "Play4All Arena is an indoor sports arena in Bengaluru for badminton, pickleball and table tennis — with court bookings, memberships and badminton coaching at Citi Smashers Academy.",

  /** Production URL, used for canonical links, sitemap and Open Graph. TODO(client): set NEXT_PUBLIC_SITE_URL. */
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",

  /**
   * Staging only. When true, missing details can render as dashed tags.
   * Must stay false on the public website.
   */
  showPlaceholderHints: false,

  location: {
    city: "Bengaluru",
    region: "Karnataka",
    country: "India",
    /** TODO(client): full street address. */
    streetAddress: "",
    /** TODO(client): Google Maps share link. */
    mapsUrl: "",
  },

  contact: {
    /**
     * TODO(client): business WhatsApp number. Accepts +91 98XXX XXXXX or 9198XXXXXXXX.
     * Also: NEXT_PUBLIC_WHATSAPP_NUMBER. WhatsApp CTAs stay hidden until this is set.
     */
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
    /** TODO(client): phone number for calls, e.g. "+91 98XXX XXXXX". */
    phone: "",
    /** TODO(client): enquiry email address. */
    email: "",
    /** TODO(client): opening hours, e.g. "Open daily · 5:30 AM – 11:00 PM". */
    hours: "",
  },

  membership: {
    /** Previously advertised starting price. TODO(client): confirm before publishing. */
    startingPrice: 699,
    currencySymbol: "₹",
    showStartingPrice: true,
    priceConfirmed: false,
  },

  social: {
    /** TODO(client): full profile URLs. Empty links are hidden. */
    instagram: "",
    facebook: "",
    youtube: "",
    /** TODO(client): WhatsApp community / group invite (https://chat.whatsapp.com/...). Also NEXT_PUBLIC_WHATSAPP_COMMUNITY. */
    whatsappCommunity: process.env.NEXT_PUBLIC_WHATSAPP_COMMUNITY || "",
  },

  booking: {
    /** TODO(client): external court-booking page (e.g. Playo / Hudle listing), if any. */
    courtBookingUrl: "",
  },

  academy: {
    name: "Citi Smashers Academy",
    sport: "Badminton",
    /** Batch timings from earlier promotional material. TODO(client): confirm. */
    scheduleConfirmed: false,
    schedule: [
      { id: "morning", period: "Morning", days: "Monday – Friday", time: "5:30 AM – 7:30 AM", group: "" },
      { id: "evening-kids", period: "Evening", days: "Monday – Friday", time: "4:00 PM – 6:00 PM", group: "Kids" },
      { id: "evening-adults", period: "Evening", days: "Monday – Friday", time: "7:00 PM – 9:00 PM", group: "Adults" },
      { id: "weekend", period: "Weekend", days: "Saturday – Sunday", time: "11:00 AM – 1:00 PM", group: "" },
    ],
  },
};

export type AcademyBatch = (typeof site.academy.schedule)[number];

/** Pre-filled WhatsApp messages per enquiry context. */
export const whatsappMessages = {
  general: "Hi, I would like to know more about Play4All Arena.",
  booking: "Hi, I would like to enquire about booking a court at Play4All Arena.",
  badminton: "Hi, I would like to enquire about booking a badminton court at Play4All Arena.",
  pickleball: "Hi, I would like to enquire about playing pickleball at Play4All Arena.",
  tableTennis: "Hi, I would like to enquire about playing table tennis at Play4All Arena.",
  membership: "Hi, I would like to know more about Play4All Arena membership.",
  academy: "Hi, I would like to enquire about badminton coaching at Citi Smashers Academy.",
  community: "Hi, I would like to join the Play4All Arena community.",
} as const;

export type EnquiryInterest =
  | "badminton"
  | "pickleball"
  | "table-tennis"
  | "membership"
  | "academy"
  | "general";

export const enquiryInterests: { id: EnquiryInterest; label: string; message: string }[] = [
  { id: "badminton", label: "Badminton court", message: whatsappMessages.badminton },
  { id: "pickleball", label: "Pickleball court", message: whatsappMessages.pickleball },
  { id: "table-tennis", label: "Table tennis", message: whatsappMessages.tableTennis },
  { id: "membership", label: "Membership", message: whatsappMessages.membership },
  { id: "academy", label: "Badminton coaching", message: whatsappMessages.academy },
  { id: "general", label: "General enquiry", message: whatsappMessages.general },
];

export const navItems = [
  { id: "home", label: "Home" },
  { id: "sports", label: "Sports" },
  { id: "membership", label: "Membership" },
  { id: "academy", label: "Academy" },
  { id: "community", label: "Community" },
  { id: "contact", label: "Contact" },
] as const;

export type NavId = (typeof navItems)[number]["id"];
