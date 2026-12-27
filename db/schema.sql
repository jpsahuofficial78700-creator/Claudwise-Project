create table if not exists scenarios (
  id uuid primary key default gen_random_uuid(),
  name text not null, users int not null, traffic jsonb not null,
  storage_gb numeric not null, transfer_gb numeric not null,
  os_control boolean not null, on_campus boolean not null, shared_with_peers boolean not null default false,
  recommendation jsonb not null, costs jsonb not null, scaling jsonb not null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
