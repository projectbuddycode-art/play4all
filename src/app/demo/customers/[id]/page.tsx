import { notFound } from "next/navigation";
import { COPY } from "@/lib/crm/copy";
import { formatIst } from "@/lib/crm/time";
import { demoCustomer, demoFollowUps, demoLeads, demoMemberships, demoStudents, demoConversations, demoBookings, demoTimeline, demoMembershipNotifications } from "@/lib/demo/data";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { FollowUpForm } from "@/components/admin/FollowUpForm";
import { CustomerNotes } from "@/components/admin/CustomerNotes";

export default async function DemoCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const customer = demoCustomer(id);
  if (!customer) notFound();
  const leads = demoLeads("all").filter((l) => l.customer_id === id);
  const bookings = demoBookings("all").filter((b) => leads.some((l) => l.id === b.lead_id));
  const memberships = demoMemberships("all").filter((m) => m.customer_id === id);
  const students = demoStudents("all").filter((s) => s.customer_id === id);
  const followUps = demoFollowUps("all").filter((f) => f.customer_id === id);
  const convos = demoConversations("all").filter((c) => c.customer_id === id);
  const timeline = demoTimeline(id);
  const notifications = demoMembershipNotifications(id);

  return (
    <div>
      <PageHeader title={customer.full_name} description={`${customer.phone} · Sample customer`} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <h2 className="font-semibold">Contact</h2>
          <p className="mt-2 text-sm text-[var(--admin-muted)]">Which business they contacted depends on each enquiry below.</p>
          <p className="mt-2 text-sm text-[var(--admin-muted)]">How they found you: {customer.source.replace("_", " ")}</p>
          <CustomerNotes id={customer.id} notes={customer.notes} optIn={customer.marketing_opt_in} />
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="font-semibold">{COPY.nav.callbacks}</h2>
          <FollowUpForm customerId={customer.id} units={[]} leads={leads} />
        </Card>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-semibold">Enquiries</h2>
          {leads.length === 0 ? <p className="text-sm text-[var(--admin-muted)]">None.</p> : leads.map((l) => (
            <p key={l.id} className="mb-2 flex justify-between text-sm">
              <span className="capitalize">{l.interest.replace("-", " ")}</span>
              <StatusBadge value={l.status} />
            </p>
          ))}
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Bookings</h2>
          {bookings.length === 0 ? <p className="text-sm text-[var(--admin-muted)]">None.</p> : bookings.map((b) => (
            <p key={b.id} className="mb-2 flex justify-between text-sm">
              <span className="capitalize">{b.sport.replace("-", " ")}</span>
              <StatusBadge value={b.booking_status} />
            </p>
          ))}
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Membership</h2>
          {memberships.length === 0 ? <p className="text-sm text-[var(--admin-muted)]">None.</p> : memberships.map((m) => (
            <p key={m.id} className="text-sm">{m.membership_name || "Membership enquiry"} · {m.status}</p>
          ))}
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Academy</h2>
          {students.length === 0 ? <p className="text-sm text-[var(--admin-muted)]">None.</p> : students.map((s) => (
            <p key={s.id} className="text-sm">{s.student_name} · {s.admission_status.replaceAll("_", " ")}</p>
          ))}
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">WhatsApp</h2>
          {convos.length === 0 ? <p className="text-sm text-[var(--admin-muted)]">None.</p> : convos.map((c) => (
            <a key={c.id} href={`/demo/whatsapp?c=${c.id}`} className="block text-sm hover:text-ember">
              Open sample chat · {formatIst(c.last_message_at)}
            </a>
          ))}
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Call backs</h2>
          {followUps.length === 0 ? <p className="text-sm text-[var(--admin-muted)]">None.</p> : followUps.map((f) => (
            <p key={f.id} className="text-sm">{f.title} · {formatIst(f.due_at)}</p>
          ))}
        </Card>
      </div>
      <Card className="mt-4">
        <h2 className="mb-3 font-semibold">Membership reminders</h2>
        {notifications.length === 0 ? (
          <p className="text-sm text-[var(--admin-muted)]">No sample reminders for this customer.</p>
        ) : (
          <ul className="space-y-3 text-sm">
            {notifications.map((n) => (
              <li key={n.id} className="flex items-start justify-between gap-3 border-b border-[var(--admin-line)] pb-3 last:border-0">
                <div>
                  <p className="font-medium">{n.period} reminder</p>
                  <p className="text-[var(--admin-muted)]">{n.body}</p>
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
        <h2 className="mb-3 font-semibold">What happened, in order</h2>
        {timeline.length === 0 ? (
          <p className="text-sm text-[var(--admin-muted)]">Nothing recorded yet.</p>
        ) : (
          <ol className="space-y-3">
            {timeline.map((item) => (
              <li key={item.id} className="flex justify-between gap-3 border-b border-[var(--admin-line)] pb-3 text-sm last:border-0">
                <span>
                  <span className="font-medium">{item.title}</span>
                  <span className="mt-0.5 block text-[var(--admin-muted)]">{item.detail}</span>
                </span>
                <span className="shrink-0 text-[var(--admin-muted)]">{formatIst(item.at)}</span>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  );
}
