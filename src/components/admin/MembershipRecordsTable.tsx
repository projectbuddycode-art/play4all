"use client";

import Link from "next/link";
import {
  LIFECYCLE_LABELS,
  defaultReminderMessage,
  formatExpiryPlain,
  membershipLifecycle,
  remainingDaysLabel,
  daysUntilExpiry,
} from "@/lib/crm/membership-reminders";
import { formatIst } from "@/lib/crm/time";
import { NotifyMembershipButton } from "./NotifyMembershipDialog";
import { StatusBadge } from "./StatusBadge";

export type MembershipRecordRow = {
  id: string;
  customer_id: string;
  customer_name: string;
  phone: string;
  membership_name: string;
  amount: number | null;
  payment_status: string;
  start_date: string | null;
  expiry_date: string | null;
  last_notification_at: string | null;
  renewed_at: string | null;
  status: string;
  marketing_opt_in: boolean;
  business_name?: string;
};

export function MembershipRecordsTable({
  rows,
  customerBasePath,
  whatsappConfigured,
  templateName = "",
  templateLanguage = "en",
}: {
  rows: MembershipRecordRow[];
  customerBasePath: "/admin" | "/demo";
  whatsappConfigured: boolean;
  templateName?: string;
  templateLanguage?: string;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--admin-line)] bg-white">
      <table className="w-full min-w-[64rem] text-left text-sm">
        <thead className="border-b border-[var(--admin-line)] bg-zinc-50 text-[0.7rem] tracking-[0.12em] text-[var(--admin-muted)] uppercase">
          <tr>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Plan</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3">Payment</th>
            <th className="px-4 py-3">Membership</th>
            <th className="px-4 py-3">Days left</th>
            <th className="px-4 py-3">Dates</th>
            <th className="px-4 py-3">Last notice</th>
            <th className="px-4 py-3">Notify</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((m) => {
            const lifecycle = membershipLifecycle(m);
            const academy = /academy/i.test(m.business_name ?? "");
            return (
              <tr key={m.id} className="border-b border-[var(--admin-line)] last:border-0">
                <td className="px-4 py-3">
                  <Link href={`${customerBasePath}/customers/${m.customer_id}`} className="font-medium hover:text-ember">
                    {m.customer_name}
                  </Link>
                  <p className="text-[var(--admin-muted)]">{m.phone || "No number"}</p>
                </td>
                <td className="px-4 py-3">{m.membership_name || "—"}</td>
                <td className="px-4 py-3">{m.amount != null ? `₹${m.amount}` : "—"}</td>
                <td className="px-4 py-3">
                  <StatusBadge value={m.payment_status} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge value={lifecycle} label={LIFECYCLE_LABELS[lifecycle]} />
                </td>
                <td className="px-4 py-3">{remainingDaysLabel(daysUntilExpiry(m.expiry_date))}</td>
                <td className="px-4 py-3 text-[var(--admin-muted)]">
                  {m.start_date || "—"} → {formatExpiryPlain(m.expiry_date)}
                </td>
                <td className="px-4 py-3 text-[var(--admin-muted)]">{formatIst(m.last_notification_at)}</td>
                <td className="px-4 py-3">
                  <NotifyMembershipButton
                    row={{
                      id: m.id,
                      customer_name: m.customer_name,
                      phone: m.phone,
                      expiry_date: m.expiry_date,
                      preview: defaultReminderMessage({
                        customerName: m.customer_name,
                        expiryDate: m.expiry_date,
                        business: academy ? "academy" : "arena",
                      }),
                      in_window: false,
                      marketing_opt_in: m.marketing_opt_in,
                      already_notified: Boolean(m.last_notification_at),
                      lifecycle,
                    }}
                    whatsappConfigured={whatsappConfigured}
                    templateName={templateName}
                    templateLanguage={templateLanguage}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
