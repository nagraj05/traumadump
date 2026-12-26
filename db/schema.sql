-- One page per person per day. user_id is the Clerk user id. content is
-- {"sealed": "..."}, locked by app/_lib/seal.ts; the dates are readable.
create table if not exists diary_entries (
  user_id text not null,
  entry_date date not null,
  content jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, entry_date)
);

-- How many saves each person has made in the current minute and day. Two rows a person.
create table if not exists save_counts (
  user_id text not null,
  period text not null,
  started_at timestamptz not null,
  saves integer not null,
  primary key (user_id, period)
);

-- Which versions of the terms and privacy page each person accepted, and when.
create table if not exists agreements (
  user_id text not null,
  terms_version text not null,
  privacy_version text not null,
  is_adult boolean not null,
  accepted_at timestamptz not null default now(),
  primary key (user_id, terms_version, privacy_version)
);
