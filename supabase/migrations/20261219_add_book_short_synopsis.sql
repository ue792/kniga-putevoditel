-- Этап 3: краткое содержание книг без спойлеров
-- Безопасно запускать повторно: существующие данные не изменяются.
alter table public.books
add column if not exists short_synopsis text;
