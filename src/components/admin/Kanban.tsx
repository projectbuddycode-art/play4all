"use client";

import Link from "next/link";
import { LEAD_STATUSES, STATUS_LABELS } from "@/lib/crm/constants";
import { formatIst } from "@/lib/crm/time";
import { StatusBadge } from "./StatusBadge";
import { LeadStatusControl } from "./LeadStatusControl";

type Row = {
  id: string;
  status: string;
  interest: string;
  created_at: string;
  customer?: { id: string; full_name: string; phone: string } | null;
  nextFollowUp?: string | null;
};

export function EnquiryKanban({ rows, customerBasePath }: { rows: Row[]; customerBasePath: "/admin" | "/demo" }) {
  return (
    <div className="grid gap-3 overflow-x-auto pb-2 md:grid-cols-5">
      {LEAD_STATUSES.map((status) => {
        const items = rows.filter((r) => r.status === status);
        return (
          <section key={status} className="min-w-[16rem] rounded-2xl bg-zinc-50 p-3">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">{STATUS_LABELS[status]}</h2>
              <span className="rounded-full bg-white px-2 text-xs">{items.length}</span>
            </div>
            <ul className="space-y-2">
              {items.map((row) => (
                <li key={row.id} className="rounded-xl border border-[var(--admin-line)] bg-white p-3">
                  {row.customer ? (
                    <Link href={`${customerBasePath}/customers/${row.customer.id}`} className="font-medium hover:text-ember">
                      {row.customer.full_name}
                    </Link>
                  ) : (
                    <p className="font-medium">Unknown</p>
                  )}
                  <p className="text-xs capitalize text-[var(--admin-muted)]">{row.interest.replace("-", " ")}</p>
                  <p className="mt-1 text-xs text-[var(--admin-muted)]">Since {formatIst(row.created_at, false)}</p>
                  {row.nextFollowUp ? <p className="text-xs text-ember">Call back {formatIst(row.nextFollowUp)}</p> : null}
                  <div className="mt-2">
                    <StatusBadge value={row.status} label={STATUS_LABELS[status]} />
                  </div>
                  <div className="mt-2">
                    <LeadStatusControl id={row.id} status={row.status} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
