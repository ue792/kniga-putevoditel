-- Связь «одна книга — несколько авторов».
create table if not exists public.book_authors (
  book_id uuid not null references public.books(id) on delete cascade,
  author_id uuid not null references public.authors(id) on delete cascade,
  author_order integer not null default 1,
  created_at timestamptz not null default now(),
  primary key (book_id, author_id)
);

create index if not exists book_authors_author_id_idx on public.book_authors(author_id);
create index if not exists book_authors_book_order_idx on public.book_authors(book_id, author_order);

alter table public.book_authors enable row level security;

drop policy if exists "Book authors are public to read" on public.book_authors;
create policy "Book authors are public to read"
  on public.book_authors for select
  using (true);

drop policy if exists "Admins manage book authors" on public.book_authors;
create policy "Admins manage book authors"
  on public.book_authors for all
  to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

grant select on public.book_authors to anon, authenticated;
grant insert, update, delete on public.book_authors to authenticated;

-- Переносим уже существующие одиночные связи, не меняя сами книги.
insert into public.book_authors (book_id, author_id, author_order)
select b.id, b.author_id, 1
from public.books b
where b.author_id is not null
on conflict (book_id, author_id) do nothing;
