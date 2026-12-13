import Link from "next/link";
import { COPY } from "@/lib/crm/copy";
import type { DashboardMetrics } from "@/lib/crm/types";
import { formatIst } from "@/lib/crm/time";
import { Card } from "./PageHeader";
import { EmptyState } from "./EmptyState";
import { Greeting } from "./Greeting";
import { QuickActions } from "./QuickActions";
import { DonutChart, FunnelChart, HBarChart, LineAreaChart } from "./PremiumCharts";

type Activity = { id: string; description: string; created_at: string; name?: string };
type Follow = { id: string; title: string; due_at: string; name?: string };

export function DashboardView({
  metrics,
  activities,
  followUps,
  basePath,
  range,
  unit,
}: {
  metrics: DashboardMetrics;
  activities: Activity[];
  followUps: Follow[];
  basePath: "/admin" | "/demo";
  range: string;
  unit?: string;
}) {
  const copy = COPY.dashboard;
  const kpis = [
    { ...copy.kpis.newEnquiries, value: metrics.newLeads, href: `${basePath}/leads?status=new` },
    { ...copy.kpis.confirmedBookings, value: metrics.confirmedBookings, href: `${basePath}/bookings` },
    { ...copy.kpis.activeMembers, value: metrics.activeMembers, href: `${basePath}/memberships` },
    { ...copy.kpis.academyStudents, value: metrics.academyStudents, href: `${basePath}/academy` },
    { ...copy.kpis.callBacks, value: metrics.followUpsDueToday, href: `${basePath}/follow-ups?bucket=today` },
    { ...copy.kpis.money, value: metrics.moneyReceived ? `₹${metrics.moneyReceived.toLocaleString("en-IN")}` : "₹0", href: `${basePath}/memberships` },
    { ...copy.kpis.expiringSoon, value: metrics.membershipExpiringSoon, href: `${basePath}/membership-reminders` },
    { ...copy.kpis.expiringToday, value: metrics.membershipExpiringToday, href: `${basePath}/membership-reminders` },
    { ...copy.kpis.expired, value: metrics.membershipExpired, href: `${basePath}/membership-reminders` },
    { ...copy.kpis.renewed, value: metrics.membershipRenewed, href: `${basePath}/membership-reminders` },
  ];
  const empty = metrics.totalLeads === 0;
  const moneyEmpty = metrics.moneyByDay.every((d) => d.amount === 0);

  return (
    <div>
      <Greeting intro={copy.intro} />
      <QuickActions basePath={basePath} />
      <div className="mb-4 flex flex-wrap gap-2">
        {[
          ["7", "Last 7 days"],
          ["14", "Last 14 days"],
          ["30", "Last 30 days"],
        ].map(([d, label]) => (
          <Link
            key={d}
            href={`?range=${d}${unit && unit !== "all" ? `&unit=${unit}` : ""}`}
            className={`rounded-full px-4 py-1.5 text-sm ${range === d ? "bg-ink text-white" : "bg-white"}`}
          >
            {label}
          </Link>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((k) => {
          const card = (
            <Card className="h-full transition-transform hover:-translate-y-0.5">
              <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-[var(--admin-muted)] uppercase">{k.label}</p>
              <p className="mt-2 text-3xl font-semibold">{k.value}</p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--admin-muted)]">{k.hint}</p>
            </Card>
          );
          return k.href ? (
            <Link key={k.label} href={k.href}>
              {card}
            </Link>
          ) : (
            <div key={k.label}>{card}</div>
          );
        })}
      </div>

      {empty ? (
        <div className="mt-6">
          <EmptyState
            title="No enquiries yet"
            body="When someone writes from the website or WhatsApp, their enquiry will show up here. Nothing is made up."
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-4 xl:grid-cols-2">
          <LineAreaChart title={copy.charts.trend.title} hint={copy.charts.trend.hint} points={metrics.enquiryTrend} />
          <HBarChart title={copy.charts.sport.title} hint={copy.charts.sport.hint} data={metrics.enquiriesBySport} labelKey="sport" />
          <HBarChart title={copy.charts.units.title} hint={copy.charts.units.hint} data={metrics.leadsByUnit} labelKey="name" />
          <FunnelChart title={copy.charts.funnel.title} hint={copy.charts.funnel.hint} data={metrics.funnel} />
          {moneyEmpty ? (
            <Card>
              <h2 className="text-base font-semibold">{copy.charts.money.title}</h2>
              <p className="mt-1 text-sm text-[var(--admin-muted)]">{copy.charts.money.hint}</p>
              <p className="mt-8 text-center text-sm text-[var(--admin-muted)]">No payments recorded yet.</p>
            </Card>
          ) : (
            <LineAreaChart title={copy.charts.money.title} hint={copy.charts.money.hint} points={metrics.moneyByDay} valueKey="amount" />
          )}
          <DonutChart title={copy.charts.members.title} hint={copy.charts.members.hint} data={metrics.membershipByStatus} labelKey="status" />
          <DonutChart title={copy.charts.academy.title} hint={copy.charts.academy.hint} data={metrics.academyByStatus} labelKey="status" />
          <DonutChart title={copy.charts.sources.title} hint={copy.charts.sources.hint} data={metrics.leadsBySource} labelKey="source" />
        </div>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-1 font-semibold">Upcoming call backs</h2>
          <p className="mb-4 text-sm text-[var(--admin-muted)]">{COPY.pages.callbacks}</p>
          {followUps.length === 0 ? (
            <p className="text-sm text-[var(--admin-muted)]">None scheduled.</p>
          ) : (
            <ul className="space-y-3">
              {followUps.map((f) => (
                <li key={f.id} className="flex justify-between gap-3 text-sm">
                  <span>
                    <span className="font-medium">{f.title}</span>
                    <span className="block text-[var(--admin-muted)]">{f.name}</span>
                  </span>
                  <span className="text-[var(--admin-muted)]">{formatIst(f.due_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <h2 className="mb-1 font-semibold">Recent activity</h2>
          <p className="mb-4 text-sm text-[var(--admin-muted)]">The latest things that happened in your dashboard.</p>
          {activities.length === 0 ? (
            <p className="text-sm text-[var(--admin-muted)]">Nothing yet.</p>
          ) : (
            <ol className="space-y-3">
              {activities.map((a) => (
                <li key={a.id} className="flex justify-between gap-4 border-b border-[var(--admin-line)] pb-3 text-sm last:border-0">
                  <span>
                    <span className="font-medium">{a.description}</span>
                    <span className="mt-0.5 block text-[var(--admin-muted)]">{a.name}</span>
                  </span>
                  <span className="shrink-0 text-[var(--admin-muted)]">{formatIst(a.created_at)}</span>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
}
