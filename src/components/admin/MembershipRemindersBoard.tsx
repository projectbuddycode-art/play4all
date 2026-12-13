"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { bulkNotifyMembershipAction } from "@/app/admin/actions";
import { COPY } from "@/lib/crm/copy";
import { useCrm } from "@/lib/crm/context";
import {
  LIFECYCLE_LABELS,
  formatExpiryPlain,
  isDueReminder,
  type MembershipLifecycle,
  type MembershipReminderRow,
  type ReminderRules,
} from "@/lib/crm/membership-reminders";
import { formatIst } from "@/lib/crm/time";
import { Card } from "./PageHeader";
import { EmptyState } from "./EmptyState";
import { ConfirmButton } from "./ConfirmDialog";
import { NotifyMembershipButton } from "./NotifyMembershipDialog";
import { StatusBadge } from "./StatusBadge";
import { useToast } from "./Toast";
import { ReminderRulesForm } from "./ReminderRulesForm";

const SECTIONS: { key: MembershipLifecycle; title: string; body: string }[] = [
  { key: "expiring_7", title: "Expiring in 7 days", body: "Memberships ending in 4 to 7 days." },
  { key: "expiring_3", title: "Expiring in 3 days", body: "Memberships ending in 1 to 3 days." },
  { key: "expires_today", title: "Expires today", body: "Memberships that end today." },
  { key: "expired", title: "Already expired", body: "Memberships that have already ended." },
];

export function MembershipRemindersBoard({
  rows,
  rules,
  whatsappConfigured,
  summary,
  history = [],
  customerBasePath,
}: {
  rows: MembershipReminderRow[];
  rules: ReminderRules;
  whatsappConfigured: boolean;
  summary: { expiringSoon: number; expiringToday: number; expired: number; renewed: number };
  history?: { id: string; customer_name?: string; body: string; status: string; sent_at: string | null; created_at: string; period: string }[];
  customerBasePath: "/admin" | "/demo";
}) {
  const toast = useToast();
  const router = useRouter();
  const { mode } = useCrm();
  const [status, setStatus] = useState("due");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      if (status === "due") return ["expiring_7", "expiring_3", "expires_today", "expired"].includes(row.lifecycle);
      if (status !== "all" && row.lifecycle !== status) return false;
      if (from && (row.expiry_date ?? "") < from) return false;
      if (to && (row.expiry_date ?? "") > to) return false;
      return true;
    });
  }, [rows, status, from, to]);

  const dueIds = filtered.filter((row) => isDueReminder(row, rules)).map((row) => row.id);

  function toggle(id: string) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  const cards = [
    { label: COPY.dashboard.kpis.expiringSoon.label, hint: COPY.dashboard.kpis.expiringSoon.hint, value: summary.expiringSoon },
    { label: COPY.dashboard.kpis.expiringToday.label, hint: COPY.dashboard.kpis.expiringToday.hint, value: summary.expiringToday },
    { label: COPY.dashboard.kpis.expired.label, hint: COPY.dashboard.kpis.expired.hint, value: summary.expired },
    { label: COPY.dashboard.kpis.renewed.label, hint: COPY.dashboard.kpis.renewed.hint, value: summary.renewed },
  ];

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label}>
            <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-[var(--admin-muted)] uppercase">{card.label}</p>
            <p className="mt-2 text-3xl font-semibold">{card.value}</p>
            <p className="mt-2 text-sm text-[var(--admin-muted)]">{card.hint}</p>
          </Card>
        ))}
      </div>

      {!whatsappConfigured ? (
        <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          WhatsApp setup required. You can preview and copy reminders, but nothing will be marked as sent until WhatsApp confirms delivery.
        </p>
      ) : null}
      {rules.autoSend ? (
        <p className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
          Automatic sending is enabled. Due reminders still appear here so you can check them. Select customers and confirm before anything is sent.
        </p>
      ) : (
        <p className="mt-4 rounded-2xl border border-[var(--admin-line)] bg-white px-4 py-3 text-sm text-[var(--admin-muted)]">
          Automatic sending is off. Due reminders stay in this list for you to send one by one, or in a confirmed batch.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label>
          <span className="admin-label">Membership status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="admin-field min-h-10">
            <option value="due">Due reminders</option>
            <option value="all">All memberships</option>
            {Object.entries(LIFECYCLE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="admin-label">Expiry from</span>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="admin-field min-h-10" />
        </label>
        <label>
          <span className="admin-label">Expiry to</span>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="admin-field min-h-10" />
        </label>
        <button type="button" className="rounded-full border border-[var(--admin-line)] px-4 py-2 text-sm" onClick={() => setSelected(dueIds)}>
          Select due reminders
        </button>
        <ConfirmButton
          label={`Send selected (${selected.length})`}
          title="Send membership reminders?"
          body={`This will try to send a WhatsApp reminder to ${selected.length} selected customer${selected.length === 1 ? "" : "s"}, one at a time. Nothing is sent until you confirm. Failed sends will not be marked as successful.`}
          confirmLabel="Send one by one"
          tone="default"
          disabled={selected.length === 0}
          className="rounded-full bg-ember px-4 py-2 text-sm font-semibold text-ink disabled:opacity-50"
          onConfirm={async () => {
            if (mode === "demo") {
              toast.push(COPY.demo.blocked, "err");
              return;
            }
            const result = await bulkNotifyMembershipAction({
              membershipIds: selected,
              confirmed: true,
              templateName: rules.templateName,
              templateLanguage: rules.templateLanguage,
            });
            if (result.error) {
              toast.push(result.error, "err");
              return;
            }
            toast.push(
              result.sent
                ? `${result.sent} reminder${result.sent === 1 ? "" : "s"} sent. ${result.failed} not sent.`
                : "No reminders were sent.",
              result.sent ? "ok" : "err",
            );
            setSelected([]);
            router.refresh();
          }}
        />
      </div>

      {status === "due" ? (
        <div className="mt-6 grid gap-4">
          {SECTIONS.map((section) => {
            const items = filtered.filter((row) => row.lifecycle === section.key);
            return (
              <ReminderTable
                key={section.key}
                title={section.title}
                body={section.body}
                rows={items}
                selected={selected}
                onToggle={toggle}
                customerBasePath={customerBasePath}
                whatsappConfigured={whatsappConfigured}
                templateName={rules.templateName}
                templateLanguage={rules.templateLanguage}
              />
            );
          })}
        </div>
      ) : (
        <div className="mt-6">
          <ReminderTable
            title="Memberships"
            body="Filtered by the status and expiry dates you chose. Use the business switcher at the top to view Play4All Arena or Citi Smashers Academy."
            rows={filtered}
            selected={selected}
            onToggle={toggle}
            customerBasePath={customerBasePath}
            whatsappConfigured={whatsappConfigured}
            templateName={rules.templateName}
            templateLanguage={rules.templateLanguage}
          />
        </div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-semibold">Reminder rules</h2>
          <ReminderRulesForm rules={rules} whatsappConfigured={whatsappConfigured} />
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Recent reminder history</h2>
          {history.length === 0 ? (
            <p className="text-sm text-[var(--admin-muted)]">No reminders recorded yet.</p>
          ) : (
            <ul className="space-y-3 text-sm">
              {history.slice(0, 8).map((item) => (
                <li key={item.id} className="border-b border-[var(--admin-line)] pb-3 last:border-0">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-medium">{item.customer_name ?? "Customer"}</p>
                    <StatusBadge value={item.status} />
                  </div>
                  <p className="mt-1 text-[var(--admin-muted)]">{item.body}</p>
                  <p className="mt-1 text-xs text-[var(--admin-muted)]">
                    {item.period} · {formatIst(item.sent_at ?? item.created_at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function ReminderTable({
  title,
  body,
  rows,
  selected,
  onToggle,
  customerBasePath,
  whatsappConfigured,
  templateName,
  templateLanguage,
}: {
  title: string;
  body: string;
  rows: MembershipReminderRow[];
  selected: string[];
  onToggle: (id: string) => void;
  customerBasePath: "/admin" | "/demo";
  whatsappConfigured: boolean;
  templateName: string;
  templateLanguage: string;
}) {
  return (
    <Card>
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-[var(--admin-muted)]">{body}</p>
      {rows.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="None in this list" body="No memberships match this reminder period right now." />
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[56rem] text-left text-sm">
            <thead className="border-b border-[var(--admin-line)] text-[0.7rem] tracking-[0.12em] text-[var(--admin-muted)] uppercase">
              <tr>
                <th className="py-2 pr-3">Select</th>
                <th className="py-2 pr-3">Customer</th>
                <th className="py-2 pr-3">Membership</th>
                <th className="py-2 pr-3">Dates</th>
                <th className="py-2 pr-3">Days left</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Last notice</th>
                <th className="py-2">Notify</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-[var(--admin-line)] last:border-0">
                  <td className="py-3 pr-3">
                    <input type="checkbox" checked={selected.includes(row.id)} onChange={() => onToggle(row.id)} aria-label={`Select ${row.customer_name}`} />
                  </td>
                  <td className="py-3 pr-3">
                    <Link href={`${customerBasePath}/customers/${row.customer_id}`} className="font-medium hover:text-ember">
                      {row.customer_name}
                    </Link>
                    <p className="text-[var(--admin-muted)]">{row.phone || "No number"}</p>
                    <p className="text-xs text-[var(--admin-muted)]">{row.business_name}</p>
                  </td>
                  <td className="py-3 pr-3">{row.membership_name || "—"}</td>
                  <td className="py-3 pr-3 text-[var(--admin-muted)]">
                    {row.start_date || "—"} → {formatExpiryPlain(row.expiry_date)}
                  </td>
                  <td className="py-3 pr-3">{row.days_label}</td>
                  <td className="py-3 pr-3">
                    <StatusBadge value={row.lifecycle} label={LIFECYCLE_LABELS[row.lifecycle]} />
                    {row.already_notified ? <p className="mt-1 text-xs text-[var(--admin-muted)]">Already reminded</p> : null}
                  </td>
                  <td className="py-3 pr-3 text-[var(--admin-muted)]">{formatIst(row.last_notification_at)}</td>
                  <td className="py-3">
                    <NotifyMembershipButton
                      row={row}
                      whatsappConfigured={whatsappConfigured}
                      templateName={templateName}
                      templateLanguage={templateLanguage}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
