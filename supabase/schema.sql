-- Qlarity Supabase schema
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  name text,
  created_at timestamptz default now()
);

create table if not exists public.questions (
  id bigserial primary key,
  discipline text not null,
  stem text not null,
  options jsonb not null,
  correct integer not null,
  explanation text not null,
  nbs boolean default false,
  tags text[] default '{}'
);

create table if not exists public.tests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  mode text check (mode in ('tutor','timed')) not null,
  seconds integer not null,
  created_at timestamptz default now()
);

create table if not exists public.test_items (
  id bigserial primary key,
  test_id uuid references public.tests(id) on delete cascade,
  question_id bigint references public.questions(id) on delete restrict,
  choice integer,
  correct boolean,
  marked boolean default false,
  index integer not null
);

alter table public.questions enable row level security;
alter table public.tests enable row level security;
alter table public.test_items enable row level security;
alter table public.users enable row level security;

create policy "Users read own row" on public.users
  for select using ( auth.uid() = id );

create policy "Tests are user-scoped" on public.tests
  for all using ( auth.uid() = user_id );

create policy "Test items are test-scoped" on public.test_items
  for all using ( exists(select 1 from public.tests t where t.id = test_id and t.user_id = auth.uid()) );

create policy "Questions readable by all users" on public.questions
  for select using ( true );