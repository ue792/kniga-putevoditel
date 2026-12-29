-- Этап 7: личные аккаунты читателей и их данные.
-- Публичный каталог остаётся доступен без регистрации.
create table if not exists public.reader_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Читатель' check (char_length(display_name) between 1 and 40),
  bio text not null default '' check (char_length(bio) <= 300),
  avatar_url text not null default '',
  mascot_choice text not null default 'auto' check (mascot_choice in ('auto', 'raven', 'snake')),
  mascot_name text not null default '' check (char_length(mascot_name) <= 30),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reader_library (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  reading_status text not null default 'want_to_read'
    check (reading_status in ('want_to_read', 'reading', 'read')),
  is_favorite boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, book_id)
);

create index if not exists reader_library_user_status_idx
  on public.reader_library(user_id, reading_status);
create index if not exists reader_library_user_favorites_idx
  on public.reader_library(user_id, is_favorite) where is_favorite = true;

create table if not exists public.reader_quiz_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quiz_type text not null check (quiz_type in ('recommendation', 'book')),
  book_id uuid references public.books(id) on delete set null,
  score integer,
  total_questions integer,
  result jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists reader_quiz_history_user_created_idx
  on public.reader_quiz_history(user_id, created_at desc);

create table if not exists public.reader_favorite_quotes (
  user_id uuid not null references auth.users(id) on delete cascade,
  quote_id uuid not null references public.book_quotes(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, quote_id)
);

-- Автоматически создаём профиль при регистрации через Supabase Auth.
create or replace function public.create_reader_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.reader_profiles (user_id, display_name)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Читатель'
    )
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_reader_profile on auth.users;
create trigger on_auth_user_created_reader_profile
  after insert on auth.users
  for each row execute procedure public.create_reader_profile();

-- Создаём профили и для аккаунтов, которые были зарегистрированы раньше этой миграции.
insert into public.reader_profiles (user_id, display_name)
select
  users.id,
  coalesce(
    nullif(trim(users.raw_user_meta_data ->> 'display_name'), ''),
    nullif(split_part(coalesce(users.email, ''), '@', 1), ''),
    'Читатель'
  )
from auth.users as users
on conflict (user_id) do nothing;

alter table public.reader_profiles enable row level security;
alter table public.reader_library enable row level security;
alter table public.reader_quiz_history enable row level security;
alter table public.reader_favorite_quotes enable row level security;

drop policy if exists "Readers manage their own profile" on public.reader_profiles;
create policy "Readers manage their own profile"
  on public.reader_profiles for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "Readers manage their own library" on public.reader_library;
create policy "Readers manage their own library"
  on public.reader_library for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "Readers view their own quiz history" on public.reader_quiz_history;
create policy "Readers view their own quiz history"
  on public.reader_quiz_history for select to authenticated
  using (user_id = auth.uid());
drop policy if exists "Readers save their own quiz history" on public.reader_quiz_history;
create policy "Readers save their own quiz history"
  on public.reader_quiz_history for insert to authenticated
  with check (user_id = auth.uid());
drop policy if exists "Readers delete their own quiz history" on public.reader_quiz_history;
create policy "Readers delete their own quiz history"
  on public.reader_quiz_history for delete to authenticated
  using (user_id = auth.uid());

drop policy if exists "Readers manage their own favorite quotes" on public.reader_favorite_quotes;
create policy "Readers manage their own favorite quotes"
  on public.reader_favorite_quotes for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

grant select, insert, update, delete on public.reader_profiles to authenticated;
grant select, insert, update, delete on public.reader_library to authenticated;
grant select, insert, delete on public.reader_quiz_history to authenticated;
grant select, insert, delete on public.reader_favorite_quotes to authenticated;

-- Отдельное хранилище аватаров: публично читаются только сами изображения,
-- записывать и менять файлы пользователь может только в своей папке.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('reader-avatars', 'reader-avatars', true, 5242880, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Readers upload their own avatars" on storage.objects;
create policy "Readers upload their own avatars"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'reader-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Readers update their own avatars" on storage.objects;
create policy "Readers update their own avatars"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'reader-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'reader-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Readers delete their own avatars" on storage.objects;
create policy "Readers delete their own avatars"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'reader-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
