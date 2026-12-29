create table if not exists public.book_quiz_questions (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  question_text text not null check (char_length(trim(question_text)) between 5 and 600),
  options jsonb not null check (
    jsonb_typeof(options) = 'array'
    and jsonb_array_length(options) between 2 and 6
  ),
  correct_option smallint not null check (correct_option >= 0 and correct_option < jsonb_array_length(options)),
  explanation text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint book_quiz_questions_unique_question unique (book_id, question_text)
);

create index if not exists book_quiz_questions_book_order_idx
  on public.book_quiz_questions (book_id, sort_order, created_at);

alter table public.book_quiz_questions enable row level security;

drop policy if exists "Book quizzes are public to read" on public.book_quiz_questions;
create policy "Book quizzes are public to read"
  on public.book_quiz_questions for select
  using (true);

drop policy if exists "Admins manage book quizzes" on public.book_quiz_questions;
create policy "Admins manage book quizzes"
  on public.book_quiz_questions for all to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

grant select on public.book_quiz_questions to anon, authenticated;
grant insert, update, delete on public.book_quiz_questions to authenticated;
