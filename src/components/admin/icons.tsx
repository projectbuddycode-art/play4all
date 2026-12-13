import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const b = (p: P): P => ({
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  ...p,
});

export const IconGrid = (p: P) => (
  <svg {...b(p)}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);
export const IconUsers = (p: P) => (
  <svg {...b(p)}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
    <circle cx="9.5" cy="7" r="3" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 4.13a3 3 0 0 1 0 5.75" />
  </svg>
);
export const IconLeads = (p: P) => (
  <svg {...b(p)}>
    <path d="M4 19V5M4 19h16M8 15v4M12 11v8M16 8v11" />
  </svg>
);
export const IconCourt = (p: P) => (
  <svg {...b(p)}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M12 5v14M3 12h18" />
  </svg>
);
export const IconCard = (p: P) => (
  <svg {...b(p)}>
    <rect x="3" y="6" width="18" height="12" rx="2" />
    <path d="M3 10h18" />
  </svg>
);
export const IconAcademy = (p: P) => (
  <svg {...b(p)}>
    <path d="m12 4 9 5-9 5-9-5 9-5Z" />
    <path d="M6 12.5V17c0 .6 2.7 2 6 2s6-1.4 6-2v-4.5" />
  </svg>
);
export const IconBell = (p: P) => (
  <svg {...b(p)}>
    <path d="M6 9a6 6 0 1 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9" />
    <path d="M10 21a2 2 0 0 0 4 0" />
  </svg>
);
export const IconChat = (p: P) => (
  <svg {...b(p)}>
    <path d="M21 12a8 8 0 0 1-8 8H7l-4 3V12a8 8 0 1 1 18 0Z" />
  </svg>
);
export const IconGear = (p: P) => (
  <svg {...b(p)}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9c.3.6.9 1 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
  </svg>
);
export const IconSearch = (p: P) => (
  <svg {...b(p)}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3-3" />
  </svg>
);
export const IconLogout = (p: P) => (
  <svg {...b(p)}>
    <path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3" />
    <path d="M16 17l5-5-5-5M21 12H9" />
  </svg>
);
export const IconMenu = (p: P) => (
  <svg {...b(p)}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);
export const IconPlus = (p: P) => (
  <svg {...b(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const IconClose = (p: P) => (
  <svg {...b(p)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
export const IconCalendar = (p: P) => (
  <svg {...b(p)}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M8 3v4M16 3v4M3 11h18" />
  </svg>
);
