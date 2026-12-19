-- Этап 5: единый каталог авторов и связь книг с авторами.
-- Безопасно запускать повторно: таблица, колонка, индекс и политики создаются идемпотентно.

create table if not exists public.authors (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  birth_date date,
  death_date date,
  country text,
  biography text,
  education text,
  profession text,
  notable_works text,
  interesting_facts text,
  photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.books
  add column if not exists author_id uuid references public.authors(id) on delete set null;

create index if not exists books_author_id_idx on public.books(author_id);
create index if not exists authors_full_name_idx on public.authors(full_name);

alter table public.authors enable row level security;

drop policy if exists "Authors are public to read" on public.authors;
create policy "Authors are public to read"
  on public.authors for select
  using (true);

drop policy if exists "Admins manage authors" on public.authors;
create policy "Admins manage authors"
  on public.authors for all
  to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

grant select on public.authors to anon, authenticated;
grant insert, update, delete on public.authors to authenticated;

-- Имеющиеся текстовые значения books.author не меняются.
-- Связь author_id будет назначаться через админ-панель после добавления/выбора автора.
