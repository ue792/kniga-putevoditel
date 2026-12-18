-- Run this script in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  category text not null,
  description text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.books enable row level security;
alter table public.admin_users enable row level security;
alter table public.feedback enable row level security;

create or replace function public.is_site_admin()
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

drop policy if exists "Books are public to read" on public.books;
create policy "Books are public to read" on public.books for select using (true);
drop policy if exists "Admins manage books" on public.books;
create policy "Admins manage books" on public.books for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());

drop policy if exists "Admins can read their own admin record" on public.admin_users;
create policy "Admins can read their own admin record" on public.admin_users for select to authenticated using (user_id = auth.uid());

drop policy if exists "Anyone can send feedback" on public.feedback;
create policy "Anyone can send feedback" on public.feedback for insert to anon, authenticated with check (char_length(name) between 1 and 100 and char_length(message) between 1 and 5000);
drop policy if exists "Admins can read feedback" on public.feedback;
create policy "Admins can read feedback" on public.feedback for select to authenticated using (public.is_site_admin());

grant select on public.books to anon, authenticated;
grant insert, update, delete on public.books to authenticated;
grant select on public.admin_users to authenticated;
grant insert on public.feedback to anon, authenticated;
grant select on public.feedback to authenticated;

-- After creating your own user in Supabase Authentication, run this once:
-- Replace the email below with YOUR email address.
-- insert into public.admin_users (user_id)
-- select id from auth.users where email = 'YOUR_EMAIL@example.com';
