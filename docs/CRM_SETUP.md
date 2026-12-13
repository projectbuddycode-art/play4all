# Play4All owner CRM setup

The public website is unchanged. The CRM lives at `/admin` and is owner-only.

## 1. Create a Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. Copy **Project URL** and **anon public** key into `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Copy the **service_role** key into `SUPABASE_SERVICE_ROLE_KEY`. Never put this in `NEXT_PUBLIC_` variables or client code.

## 2. Run migrations

In the Supabase SQL editor, paste and run:

`supabase/migrations/0001_crm_schema.sql`

This creates CRM tables, seeds Play4All Arena and Citi Smashers Academy, enables RLS, and grants owner-only policies.

## 3. Configure Auth

1. Authentication → Providers → Email: enable email/password.
2. Disable public sign-ups (turn off “Allow new users to sign up”).
3. Do not add a Google/social provider unless you also keep the owner allowlist.

## 4. Provision the single owner

1. Authentication → Users → Add user: enter the owner email and a strong password.
2. Set `CRM_OWNER_EMAIL` to that exact email (lowercase is fine; matching is case-insensitive).
3. Sign in once at `/admin/login`. The app writes the email into `crm_owners`, which RLS uses.

There is no public registration route.

## 5. Row Level Security

RLS is on every CRM table. Authenticated access requires `is_crm_owner()`, which checks `crm_owners`. The `anon` role has no table grants. Website enquiries and WhatsApp webhooks use the service role on the server only.

## 6. Vercel environment variables

Add the values from `.env.example` in the Vercel project:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `CRM_OWNER_EMAIL`
- WhatsApp variables when the Cloud API app is ready (see `docs/WHATSAPP_SETUP.md`)

Redeploy after saving. Do not paste secrets into the frontend.

## 7. Verify production

1. Open `https://<site>/admin` — you should be redirected to login.
2. Sign in as the owner.
3. Dashboard KPIs should be zeros until real enquiries arrive. Nothing is fabricated.
4. Submit the public enquiry form with a test number you control. A lead should appear under **Leads**.
5. Confirm `/admin` is `noindex` (see `robots.ts`).
