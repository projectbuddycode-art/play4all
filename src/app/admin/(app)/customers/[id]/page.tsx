import { notFound } from "next/navigation";
import { requireOwner } from "@/lib/crm/auth";
import { formatIst } from "@/lib/crm/time";
import { one } from "@/lib/crm/rel";
import { listMembershipNotifications } from "@/lib/crm/queries";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { FollowUpForm } from "@/components/admin/FollowUpForm";
import { CustomerNotes } from "@/components/admin/CustomerNotes";

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireOwner();
  const { id } = await params;
  const { data: customer } = await supabase.from("customers").select("*").eq("id", id).maybeSingle();
  if (!customer) notFound();

  const [{ data: leads }, { data: bookings }, { data: memberships }, { data: students }, { data: followUps }, { data: convos }] =
    await Promise.all([
      supabase.from("leads").select("id, interest, status, source, created_at, business_units(name)").eq("customer_id", id).order("created_at", { ascending: false }),
      supabase
        .from("court_enquiries")
        .select("id, sport, preferred_date, preferred_time, booking_status, created_at, leads!inner(customer_id)")
        .eq("leads.customer_id", id),
      supabase.from("memberships").select("*").eq("customer_id", id),
      supabase.from("academy_students").select("*").eq("customer_id", id),
      supabase.from("follow_ups").select("*").eq("customer_id", id).order("due_at", { ascending: false }),
      supabase.from("whatsapp_conversations").select("id, wa_id, unread_count, last_message_at").eq("customer_id", id),
    ]);

  const { data: activities } = await supabase
    .from("lead_activities")
    .select("id, activity_type, description, created_at, lead_id")
    .in("lead_id", (leads ?? []).map((l) => l.id).concat(["00000000-0000-0000-0000-000000000000"]))
    .order("created_at", { ascending: false })
    .limit(30);

  const units = await supabase.from("business_units").select("id, name");
  const notifications = await listMembershipNotifications(supabase, id);

  return (
    <div>
      <PageHeader title={customer.full_name} description={`${customer.phone}${customer.email ? ` · ${customer.email}` : ""}`} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <h2 className="font-semibold">Contact</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div>
              <dt className="text-[var(--admin-muted)]">Source</dt>
              <dd className="capitalize">{customer.source}</dd>
            </div>
            <div>
              <dt className="text-[var(--admin-muted)]">Marketing opt-in</dt>
              <dd>{customer.marketing_opt_in ? `Yes · ${formatIst(customer.marketing_opt_in_at)}` : "No"}</dd>
            </div>
          </dl>
          <CustomerNotes id={customer.id} notes={customer.notes} optIn={customer.marketing_opt_in} />
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="font-semibold">Schedule a call back</h2>
          <FollowUpForm customerId={customer.id} units={units.data ?? []} leads={leads ?? []} />
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-semibold">Enquiries</h2>
          <List
            rows={(leads ?? []).map((l) => ({
              id: l.id,
              title: l.interest,
              meta: `${one(l.business_units as { name?: string } | { name?: string }[] | null)?.name ?? ""} · ${l.source}`,
              badge: l.status,
              date: l.created_at,
            }))}
          />
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Bookings</h2>
          <List
            rows={(bookings ?? []).map((b) => ({
              id: b.id,
              title: b.sport,
              meta: [b.preferred_date, b.preferred_time].filter(Boolean).join(" · ") || "No preferred slot",
              badge: b.booking_status,
              date: b.created_at,
            }))}
          />
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Memberships</h2>
          <List
            rows={(memberships ?? []).map((m) => ({
              id: m.id,
              title: m.membership_name || "Membership enquiry",
              meta: `${m.payment_status}${m.expiry_date ? ` · ends ${m.expiry_date}` : ""}`,
              badge: m.status,
              date: m.last_notification_at ?? m.created_at,
            }))}
          />
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Academy</h2>
          <List
            rows={(students ?? []).map((s) => ({
              id: s.id,
              title: s.student_name,
              meta: s.preferred_batch || "No batch selected",
              badge: s.admission_status,
              date: s.created_at,
            }))}
          />
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">WhatsApp</h2>
          <List
            rows={(convos ?? []).map((c) => ({
              id: c.id,
              title: c.wa_id,
              meta: c.unread_count ? `${c.unread_count} unread` : "Read",
              href: `/admin/whatsapp?c=${c.id}`,
              date: c.last_message_at,
            }))}
          />
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Call backs</h2>
          <List
            rows={(followUps ?? []).map((f) => ({
              id: f.id,
              title: f.title,
              meta: f.description,
              badge: f.status,
              date: f.due_at,
            }))}
          />
        </Card>
      </div>

      <Card className="mt-4">
        <h2 className="mb-3 font-semibold">Membership reminders</h2>
        {notifications.length === 0 ? (
          <p className="text-sm text-[var(--admin-muted)]">No reminders recorded yet.</p>
        ) : (
          <ul className="space-y-3 text-sm">
            {notifications.map((n) => (
              <li key={n.id} className="flex items-start justify-between gap-3 border-b border-[var(--admin-line)] pb-3 last:border-0">
                <div>
                  <p className="font-medium">{n.period} reminder</p>
                  <p className="text-[var(--admin-muted)]">{n.body}</p>
                  {n.error_details ? <p className="mt-1 text-xs text-red-700">{n.error_details}</p> : null}
                </div>
                <div className="text-right">
                  <StatusBadge value={n.status} />
                  <p className="mt-1 text-xs text-[var(--admin-muted)]">{formatIst(n.sent_at ?? n.created_at)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="mt-4">
        <h2 className="mb-3 font-semibold">Timeline</h2>
        <ol className="space-y-3">
          {(activities ?? []).map((a) => (
            <li key={a.id} className="flex justify-between gap-3 border-b border-[var(--admin-line)] pb-3 text-sm last:border-0">
              <span>
                <span className="font-medium">{a.activity_type}</span>
                <span className="mt-0.5 block text-[var(--admin-muted)]">{a.description}</span>
              </span>
              <span className="text-[var(--admin-muted)]">{formatIst(a.created_at)}</span>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}

function List({
  rows,
}: {
  rows: { id: string; title: string; meta: string; badge?: string; date?: string | null; href?: string }[];
}) {
  if (!rows.length) return <p className="text-sm text-[var(--admin-muted)]">None yet.</p>;
  return (
    <ul className="space-y-3 text-sm">
      {rows.map((r) => (
        <li key={r.id} className="flex items-start justify-between gap-3">
          <div>
            {r.href ? (
              <a href={r.href} className="font-medium hover:text-ember">
                {r.title}
              </a>
            ) : (
              <p className="font-medium capitalize">{r.title.replaceAll("_", " ")}</p>
            )}
            <p className="text-[var(--admin-muted)]">{r.meta}</p>
          </div>
          <div className="text-right">
            {r.badge ? <StatusBadge value={r.badge} /> : null}
            <p className="mt-1 text-xs text-[var(--admin-muted)]">{formatIst(r.date)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
