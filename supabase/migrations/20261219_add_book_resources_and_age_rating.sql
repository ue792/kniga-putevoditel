-- Этап 3: расширенные сведения и ссылки для страниц книг
alter table public.books
  add column if not exists short_synopsis text,
  add column if not exists age_rating text,
  add column if not exists purchase_url text,
  add column if not exists audiobook_url text,
  add column if not exists reading_url text;
