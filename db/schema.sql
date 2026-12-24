-- One page per person per day. user_id is the Clerk user id.
create table if not exists diary_entries (
  user_id text not null,
  entry_date date not null,
  content jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, entry_date)
);
