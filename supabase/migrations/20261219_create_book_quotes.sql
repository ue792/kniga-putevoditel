create table if not exists public.book_quotes (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  quote_text text not null check (char_length(trim(quote_text)) between 1 and 700),
  page_reference text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists book_quotes_book_id_idx on public.book_quotes(book_id);
create index if not exists book_quotes_created_at_idx on public.book_quotes(created_at desc);

alter table public.book_quotes enable row level security;

drop policy if exists "Book quotes are public to read" on public.book_quotes;
create policy "Book quotes are public to read"
  on public.book_quotes for select
  using (true);

drop policy if exists "Admins manage book quotes" on public.book_quotes;
create policy "Admins manage book quotes"
  on public.book_quotes for all
  to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

grant select on public.book_quotes to anon, authenticated;
grant insert, update, delete on public.book_quotes to authenticated;
