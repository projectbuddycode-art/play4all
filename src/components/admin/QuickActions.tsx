"use client";

import Link from "next/link";
import { COPY } from "@/lib/crm/copy";

const ACTIONS = [
  { href: "/customers", label: COPY.actions.addCustomer },
  { href: "/leads", label: COPY.actions.addEnquiry },
  { href: "/bookings", label: COPY.actions.recordBooking },
  { href: "/memberships", label: COPY.actions.addMember },
  { href: "/academy", label: COPY.actions.addStudent },
  { href: "/follow-ups", label: COPY.actions.scheduleCallback },
];

export function QuickActions({ basePath }: { basePath: string }) {
  return (
    <div className="mb-6 flex flex-wrap gap-2">
      {ACTIONS.map((a) => (
        <Link
          key={a.label}
          href={`${basePath}${a.href}`}
          className="rounded-full border border-[var(--admin-line)] bg-white px-4 py-2 text-sm font-medium hover:border-ember hover:text-ember"
        >
          {a.label}
        </Link>
      ))}
    </div>
  );
}
