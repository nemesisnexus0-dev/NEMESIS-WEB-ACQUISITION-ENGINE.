-- NEMESIS WEB ACQUISITION ENGINE
-- Apply only if these tables do not already exist.
create extension if not exists pgcrypto;

create table if not exists public.prospects (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  category text,
  location text not null default 'Uganda',
  website_url text,
  contact_name text,
  contact_email text,
  phone text,
  source_url text,
  online_presence_notes text,
  website_need_score integer not null default 0 check (website_need_score between 0 and 100),
  status text not null default 'new' check (status in ('new','researched','qualified','previewed','contacted','replied','won','lost')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.website_previews (
  id uuid primary key default gen_random_uuid(),
  prospect_id uuid not null references public.prospects(id) on delete cascade,
  preview_title text not null,
  preview_html text,
  preview_url text,
  business_facts jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.outreach (
  id uuid primary key default gen_random_uuid(),
  prospect_id uuid not null references public.prospects(id) on delete cascade,
  recipient_email text,
  subject text not null,
  body text not null,
  status text not null default 'draft' check (status in ('draft','approved','sent','replied','cancelled')),
  gmail_draft_id text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create index if not exists prospects_status_idx on public.prospects(status);
create index if not exists prospects_score_idx on public.prospects(website_need_score desc);
create index if not exists previews_prospect_idx on public.website_previews(prospect_id);
create index if not exists outreach_prospect_idx on public.outreach(prospect_id);

alter table public.prospects enable row level security;
alter table public.website_previews enable row level security;
alter table public.outreach enable row level security;

-- No public policies are created here. Access is intended through a secured
-- server-side Worker using a secret service-role key. Add scoped policies
-- before introducing browser-side Supabase access.
