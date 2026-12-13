-- Play4All Arena owner CRM
-- Apply in the Supabase SQL editor or: supabase db push

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.crm_owners (
  email text primary key,
  user_id uuid unique,
  created_at timestamptz not null default now(),
  constraint crm_owners_email_lower check (email = lower(email))
);

create or replace function public.is_crm_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.crm_owners
    where email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_crm_owner() from public;
grant execute on function public.is_crm_owner() to authenticated;

-- ---------------------------------------------------------------------------
-- Core tables
-- ---------------------------------------------------------------------------

create table public.business_units (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.business_units (name, slug, description)
values
  (
    'Play4All Arena',
    'play4all-arena',
    'Indoor badminton, pickleball and table tennis in Bengaluru.'
  ),
  (
    'Citi Smashers Academy',
    'citi-smashers-academy',
    'Badminton coaching and student admissions.'
  )
on conflict (slug) do nothing;

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  normalized_phone text not null unique,
  email text,
  source text not null default 'website',
  marketing_opt_in boolean not null default false,
  marketing_opt_in_at timestamptz,
  marketing_opt_in_source text,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customers_source_check check (
    source in ('website', 'whatsapp', 'phone', 'walk_in', 'referral', 'other')
  )
);

create index customers_created_at_idx on public.customers (created_at desc);
create index customers_full_name_idx on public.customers (lower(full_name));

create trigger customers_updated_at
  before update on public.customers
  for each row execute function public.set_updated_at();

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  business_unit_id uuid not null references public.business_units (id) on delete restrict,
  interest text not null,
  source text not null default 'website',
  status text not null default 'new',
  priority text not null default 'normal',
  description text not null default '',
  assigned_to uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  converted_at timestamptz,
  constraint leads_interest_check check (
    interest in ('badminton', 'pickleball', 'table-tennis', 'membership', 'academy', 'general', 'whatsapp')
  ),
  constraint leads_source_check check (
    source in ('website', 'whatsapp', 'phone', 'walk_in', 'referral', 'other')
  ),
  constraint leads_status_check check (
    status in ('new', 'contacted', 'interested', 'converted', 'lost')
  ),
  constraint leads_priority_check check (
    priority in ('low', 'normal', 'high')
  )
);

create index leads_customer_id_idx on public.leads (customer_id);
create index leads_business_unit_id_idx on public.leads (business_unit_id);
create index leads_status_idx on public.leads (status);
create index leads_created_at_idx on public.leads (created_at desc);

create trigger leads_updated_at
  before update on public.leads
  for each row execute function public.set_updated_at();

create table public.lead_activities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  activity_type text not null,
  description text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint lead_activities_type_check check (
    activity_type in (
      'created', 'status_change', 'note', 'follow_up', 'whatsapp', 'enquiry', 'system'
    )
  )
);

create index lead_activities_lead_id_idx on public.lead_activities (lead_id, created_at desc);

create table public.court_enquiries (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  sport text not null,
  preferred_date date,
  preferred_time text,
  booking_status text not null default 'new',
  owner_notes text not null default '',
  created_at timestamptz not null default now(),
  constraint court_enquiries_sport_check check (
    sport in ('badminton', 'pickleball', 'table-tennis')
  ),
  constraint court_enquiries_status_check check (
    booking_status in (
      'new', 'contacted', 'awaiting_confirmation', 'confirmed_by_owner', 'completed', 'cancelled'
    )
  )
);

create index court_enquiries_lead_id_idx on public.court_enquiries (lead_id);
create index court_enquiries_status_idx on public.court_enquiries (booking_status);

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  business_unit_id uuid not null references public.business_units (id) on delete restrict,
  membership_name text not null default '',
  status text not null default 'pending',
  start_date date,
  expiry_date date,
  amount numeric(12, 2),
  payment_status text not null default 'unpaid',
  notes text not null default '',
  created_at timestamptz not null default now(),
  constraint memberships_status_check check (
    status in ('pending', 'active', 'expired', 'cancelled')
  ),
  constraint memberships_payment_check check (
    payment_status in ('unpaid', 'partial', 'paid', 'refunded')
  )
);

create index memberships_customer_id_idx on public.memberships (customer_id);
create index memberships_status_idx on public.memberships (status);

create table public.academy_batches (
  id uuid primary key default gen_random_uuid(),
  batch_name text not null,
  days text not null default '',
  start_time time,
  end_time time,
  capacity integer,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.academy_students (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  student_name text not null,
  date_of_birth date,
  age_group text,
  guardian_name text,
  guardian_phone text,
  preferred_batch text,
  admission_status text not null default 'new_enquiry',
  notes text not null default '',
  created_at timestamptz not null default now(),
  constraint academy_students_status_check check (
    admission_status in (
      'new_enquiry',
      'contacted',
      'trial_requested',
      'admission_pending',
      'admitted',
      'not_proceeding'
    )
  )
);

create index academy_students_customer_id_idx on public.academy_students (customer_id);
create index academy_students_status_idx on public.academy_students (admission_status);

create table public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  lead_id uuid references public.leads (id) on delete set null,
  business_unit_id uuid references public.business_units (id) on delete set null,
  title text not null,
  description text not null default '',
  due_at timestamptz not null,
  status text not null default 'open',
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint follow_ups_status_check check (
    status in ('open', 'completed', 'cancelled')
  )
);

create index follow_ups_due_at_idx on public.follow_ups (due_at);
create index follow_ups_status_idx on public.follow_ups (status);
create index follow_ups_customer_id_idx on public.follow_ups (customer_id);

create table public.whatsapp_conversations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  business_unit_id uuid references public.business_units (id) on delete set null,
  wa_id text not null unique,
  status text not null default 'open',
  last_message_at timestamptz,
  unread_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint whatsapp_conversations_status_check check (
    status in ('open', 'closed')
  )
);

create index whatsapp_conversations_last_message_idx
  on public.whatsapp_conversations (last_message_at desc nulls last);

create trigger whatsapp_conversations_updated_at
  before update on public.whatsapp_conversations
  for each row execute function public.set_updated_at();

create table public.whatsapp_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.whatsapp_conversations (id) on delete cascade,
  meta_message_id text unique,
  direction text not null,
  message_type text not null default 'text',
  body text not null default '',
  template_name text,
  status text not null default 'queued',
  error_details text,
  sent_at timestamptz,
  delivered_at timestamptz,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  constraint whatsapp_messages_direction_check check (direction in ('in', 'out')),
  constraint whatsapp_messages_status_check check (
    status in ('queued', 'sent', 'delivered', 'read', 'failed', 'received')
  )
);

create index whatsapp_messages_conversation_id_idx
  on public.whatsapp_messages (conversation_id, created_at);

create table public.whatsapp_templates (
  id uuid primary key default gen_random_uuid(),
  template_name text not null,
  language text not null default 'en',
  category text not null default 'utility',
  approval_status text not null default 'draft',
  created_at timestamptz not null default now(),
  constraint whatsapp_templates_unique unique (template_name, language),
  constraint whatsapp_templates_status_check check (
    approval_status in ('draft', 'pending', 'approved', 'rejected', 'paused', 'disabled')
  )
);

create table public.whatsapp_webhook_events (
  id uuid primary key default gen_random_uuid(),
  event_key text not null unique,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz,
  processing_status text not null default 'received',
  error_details text,
  created_at timestamptz not null default now(),
  constraint whatsapp_webhook_events_status_check check (
    processing_status in ('received', 'processed', 'duplicate', 'ignored', 'error')
  )
);

create index whatsapp_webhook_events_created_at_idx
  on public.whatsapp_webhook_events (created_at desc);

create table public.automation_logs (
  id uuid primary key default gen_random_uuid(),
  workflow_name text not null,
  trigger_type text not null,
  status text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint automation_logs_status_check check (
    status in ('skipped', 'queued', 'sent', 'failed')
  )
);

create index automation_logs_created_at_idx on public.automation_logs (created_at desc);

create table public.crm_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.crm_settings (key, value) values
  ('timezone', '"Asia/Kolkata"'::jsonb),
  (
    'automations',
    '{
      "website_enquiry_ack": false,
      "inbound_owner_notify": true,
      "follow_up_reminders": true
    }'::jsonb
  ),
  (
    'acknowledgements',
    '{
      "arena": "Thanks for contacting Play4All. We''ve received your enquiry. Our team will get back to you shortly.",
      "academy": "Thanks for contacting Citi Smashers Academy. We''ve received your coaching enquiry. Our team will get back to you shortly."
    }'::jsonb
  )
on conflict (key) do nothing;

-- ---------------------------------------------------------------------------
-- Row Level Security — owner-only. Anon has no access. Service role bypasses RLS.
-- ---------------------------------------------------------------------------

alter table public.crm_owners enable row level security;
alter table public.business_units enable row level security;
alter table public.customers enable row level security;
alter table public.leads enable row level security;
alter table public.lead_activities enable row level security;
alter table public.court_enquiries enable row level security;
alter table public.memberships enable row level security;
alter table public.academy_batches enable row level security;
alter table public.academy_students enable row level security;
alter table public.follow_ups enable row level security;
alter table public.whatsapp_conversations enable row level security;
alter table public.whatsapp_messages enable row level security;
alter table public.whatsapp_templates enable row level security;
alter table public.whatsapp_webhook_events enable row level security;
alter table public.automation_logs enable row level security;
alter table public.crm_settings enable row level security;

create policy crm_owners_owner_select on public.crm_owners
  for select to authenticated using (public.is_crm_owner());

create policy business_units_owner_all on public.business_units
  for all to authenticated using (public.is_crm_owner()) with check (public.is_crm_owner());

create policy customers_owner_all on public.customers
  for all to authenticated using (public.is_crm_owner()) with check (public.is_crm_owner());

create policy leads_owner_all on public.leads
  for all to authenticated using (public.is_crm_owner()) with check (public.is_crm_owner());

create policy lead_activities_owner_all on public.lead_activities
  for all to authenticated using (public.is_crm_owner()) with check (public.is_crm_owner());

create policy court_enquiries_owner_all on public.court_enquiries
  for all to authenticated using (public.is_crm_owner()) with check (public.is_crm_owner());

create policy memberships_owner_all on public.memberships
  for all to authenticated using (public.is_crm_owner()) with check (public.is_crm_owner());

create policy academy_batches_owner_all on public.academy_batches
  for all to authenticated using (public.is_crm_owner()) with check (public.is_crm_owner());

create policy academy_students_owner_all on public.academy_students
  for all to authenticated using (public.is_crm_owner()) with check (public.is_crm_owner());

create policy follow_ups_owner_all on public.follow_ups
  for all to authenticated using (public.is_crm_owner()) with check (public.is_crm_owner());

create policy whatsapp_conversations_owner_all on public.whatsapp_conversations
  for all to authenticated using (public.is_crm_owner()) with check (public.is_crm_owner());

create policy whatsapp_messages_owner_all on public.whatsapp_messages
  for all to authenticated using (public.is_crm_owner()) with check (public.is_crm_owner());

create policy whatsapp_templates_owner_all on public.whatsapp_templates
  for all to authenticated using (public.is_crm_owner()) with check (public.is_crm_owner());

create policy whatsapp_webhook_events_owner_all on public.whatsapp_webhook_events
  for select to authenticated using (public.is_crm_owner());

create policy automation_logs_owner_all on public.automation_logs
  for select to authenticated using (public.is_crm_owner());

create policy crm_settings_owner_all on public.crm_settings
  for all to authenticated using (public.is_crm_owner()) with check (public.is_crm_owner());

revoke all on public.crm_owners from anon, public;
revoke all on public.business_units from anon, public;
revoke all on public.customers from anon, public;
revoke all on public.leads from anon, public;
revoke all on public.lead_activities from anon, public;
revoke all on public.court_enquiries from anon, public;
revoke all on public.memberships from anon, public;
revoke all on public.academy_batches from anon, public;
revoke all on public.academy_students from anon, public;
revoke all on public.follow_ups from anon, public;
revoke all on public.whatsapp_conversations from anon, public;
revoke all on public.whatsapp_messages from anon, public;
revoke all on public.whatsapp_templates from anon, public;
revoke all on public.whatsapp_webhook_events from anon, public;
revoke all on public.automation_logs from anon, public;
revoke all on public.crm_settings from anon, public;

grant select, insert, update, delete on public.crm_owners to authenticated;
grant select, insert, update, delete on public.business_units to authenticated;
grant select, insert, update, delete on public.customers to authenticated;
grant select, insert, update, delete on public.leads to authenticated;
grant select, insert, update, delete on public.lead_activities to authenticated;
grant select, insert, update, delete on public.court_enquiries to authenticated;
grant select, insert, update, delete on public.memberships to authenticated;
grant select, insert, update, delete on public.academy_batches to authenticated;
grant select, insert, update, delete on public.academy_students to authenticated;
grant select, insert, update, delete on public.follow_ups to authenticated;
grant select, insert, update, delete on public.whatsapp_conversations to authenticated;
grant select, insert, update, delete on public.whatsapp_messages to authenticated;
grant select, insert, update, delete on public.whatsapp_templates to authenticated;
grant select on public.whatsapp_webhook_events to authenticated;
grant select on public.automation_logs to authenticated;
grant select, insert, update, delete on public.crm_settings to authenticated;
