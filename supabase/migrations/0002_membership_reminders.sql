-- Membership expiry reminders: extra fields, notification history, owner-only access.

alter table public.memberships
  add column if not exists last_notification_at timestamptz,
  add column if not exists renewed_at timestamptz;

create index if not exists memberships_expiry_date_idx on public.memberships (expiry_date);

create table if not exists public.membership_notifications (
  id uuid primary key default gen_random_uuid(),
  membership_id uuid not null references public.memberships (id) on delete cascade,
  customer_id uuid not null references public.customers (id) on delete cascade,
  business_unit_id uuid references public.business_units (id) on delete set null,
  period text not null default 'manual',
  expiry_date date,
  channel text not null default 'whatsapp',
  body text not null default '',
  status text not null default 'failed',
  provider_message_id text,
  error_details text,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  constraint membership_notifications_period_check check (
    period in ('7d', '3d', 'today', 'after', 'manual')
  ),
  constraint membership_notifications_status_check check (
    status in ('sent', 'failed', 'copied')
  )
);

create unique index if not exists membership_notifications_period_uniq
  on public.membership_notifications (membership_id, period, expiry_date)
  where period <> 'manual' and status = 'sent';

create index if not exists membership_notifications_customer_idx
  on public.membership_notifications (customer_id, created_at desc);

alter table public.membership_notifications enable row level security;

create policy membership_notifications_owner_all on public.membership_notifications
  for all to authenticated using (public.is_crm_owner()) with check (public.is_crm_owner());

grant select, insert, update, delete on public.membership_notifications to authenticated;
grant all on public.membership_notifications to service_role;
