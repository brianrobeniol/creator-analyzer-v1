create extension if not exists "uuid-ossp";

create table if not exists users (
  id uuid primary key default uuid_generate_v4(),
  email text unique not null,
  name text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists creators (
  id uuid primary key default uuid_generate_v4(),
  username text not null,
  platform text not null,
  bio text,
  followers integer,
  engagement numeric,
  category text,
  location text,
  website text,
  created_at timestamptz not null default now()
);

create table if not exists reports (
  id uuid primary key default uuid_generate_v4(),
  creator_id uuid not null references creators(id) on delete cascade,
  analysis_json jsonb not null,
  opportunity_score integer not null check (opportunity_score between 0 and 100),
  generated_at timestamptz not null default now()
);

create table if not exists scores (
  creator_id uuid primary key references creators(id) on delete cascade,
  brand_score integer not null check (brand_score between 0 and 100),
  growth_score integer not null check (growth_score between 0 and 100),
  business_score integer not null check (business_score between 0 and 100),
  consistency_score integer not null check (consistency_score between 0 and 100),
  ip_score integer not null check (ip_score between 0 and 100),
  overall_score integer not null check (overall_score between 0 and 100)
);

create table if not exists projects (
  id uuid primary key default uuid_generate_v4(),
  saved_by_user uuid not null references users(id) on delete cascade,
  report_id uuid not null references reports(id) on delete cascade,
  notes text,
  status text not null default 'saved',
  created_at timestamptz not null default now(),
  unique(saved_by_user, report_id)
);

create index if not exists idx_creators_platform_username on creators(platform, username);
create index if not exists idx_reports_creator_id on reports(creator_id);
create index if not exists idx_projects_saved_by_user on projects(saved_by_user);

