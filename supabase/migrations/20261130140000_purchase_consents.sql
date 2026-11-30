-- Additive only. Existing tables and policies are not changed.
-- Authorized for belage-patisserie-front on 30 November 2026.

create table public.purchase_consents (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  course_ids text not null,
  amount_cents integer not null,
  terms_accepted boolean not null,
  immediate_supply_accepted boolean not null,
  terms_text text not null,
  immediate_supply_text text not null,
  terms_version text not null,
  consented_at timestamptz not null default now(),
  stripe_checkout_session_id text unique,
  created_at timestamptz not null default now(),
  constraint purchase_consents_both_boxes check (
    terms_accepted = true and immediate_supply_accepted = true
  )
);

create index purchase_consents_email_idx on public.purchase_consents (email);

alter table public.purchase_consents enable row level security;

revoke all on public.purchase_consents from anon, authenticated, public;

create table public.withdrawal_requests (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  email text not null,
  order_reference text,
  order_date text,
  formation text not null,
  declaration text not null,
  received_at timestamptz not null default now(),
  acknowledgement_sent_at timestamptz,
  resend_id text
);

alter table public.withdrawal_requests enable row level security;

revoke all on public.withdrawal_requests from anon, authenticated, public;
