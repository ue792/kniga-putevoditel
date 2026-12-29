-- Личные книги читателей. Эти записи не попадают в общий каталог books.
create table if not exists public.reader_custom_books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 180),
  author text not null check (char_length(trim(author)) between 1 and 160),
  category text not null default '' check (char_length(category) <= 80),
  cover_url text not null default '' check (
    char_length(cover_url) <= 2048
    and (cover_url = '' or cover_url ~* '^https?://')
  ),
  page_count integer check (page_count is null or page_count between 1 and 100000),
  published_year integer check (published_year is null or published_year between 1 and 3000),
  description text not null default '' check (char_length(description) <= 2000),
  reading_status text not null default 'want_to_read'
    check (reading_status in ('want_to_read', 'reading', 'read')),
  is_favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists reader_custom_books_user_updated_idx
  on public.reader_custom_books (user_id, updated_at desc);

alter table public.reader_custom_books enable row level security;

drop policy if exists "Readers can view their own custom books" on public.reader_custom_books;
create policy "Readers can view their own custom books"
  on public.reader_custom_books for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Readers can add their own custom books" on public.reader_custom_books;
create policy "Readers can add their own custom books"
  on public.reader_custom_books for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Readers can update their own custom books" on public.reader_custom_books;
create policy "Readers can update their own custom books"
  on public.reader_custom_books for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Readers can delete their own custom books" on public.reader_custom_books;
create policy "Readers can delete their own custom books"
  on public.reader_custom_books for delete
  to authenticated
  using (auth.uid() = user_id);

revoke all on table public.reader_custom_books from anon, public;
grant select, insert, update, delete on table public.reader_custom_books to authenticated;
