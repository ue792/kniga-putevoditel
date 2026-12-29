-- Этап 6: оценки и отзывы читателей с предварительной модерацией.
-- Один отзыв на одну книгу от одного аккаунта. Публично видны только одобренные отзывы.

create table if not exists public.book_reviews (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reviewer_name text not null,
  rating integer not null check (rating between 1 and 5),
  review_text text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (book_id, user_id)
);

create index if not exists book_reviews_book_status_created_idx
  on public.book_reviews(book_id, status, created_at desc);
create index if not exists book_reviews_user_id_idx
  on public.book_reviews(user_id);

alter table public.book_reviews enable row level security;

drop policy if exists "Approved book reviews are public" on public.book_reviews;
create policy "Approved book reviews are public"
  on public.book_reviews for select
  using (status = 'approved');

drop policy if exists "Readers can view their own book reviews" on public.book_reviews;
create policy "Readers can view their own book reviews"
  on public.book_reviews for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Admins can view and manage all book reviews" on public.book_reviews;
create policy "Admins can view and manage all book reviews"
  on public.book_reviews for all
  to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

drop policy if exists "Readers can submit book reviews" on public.book_reviews;
create policy "Readers can submit book reviews"
  on public.book_reviews for insert
  to authenticated
  with check (user_id = auth.uid() and status = 'pending');

drop policy if exists "Readers can delete their own book reviews" on public.book_reviews;
create policy "Readers can delete their own book reviews"
  on public.book_reviews for delete
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Readers can edit pending book reviews" on public.book_reviews;
create policy "Readers can edit pending book reviews"
  on public.book_reviews for update
  to authenticated
  using (user_id = auth.uid() and status = 'pending')
  with check (user_id = auth.uid() and status = 'pending');

grant select on public.book_reviews to anon, authenticated;
grant insert, update, delete on public.book_reviews to authenticated;
