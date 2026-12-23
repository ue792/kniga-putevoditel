-- Этап 9.1: каталог зарегистрированных читателей для личного чата.
-- Возвращаем только публичные поля профиля; содержимое переписок не затрагивается.

create or replace function public.chat_list_readers()
returns table(reader_id uuid, display_name text, avatar_url text)
language sql
stable
security definer
set search_path = ''
as $$
  select
    profiles.user_id,
    coalesce(nullif(trim(profiles.display_name), ''), 'Читатель'),
    coalesce(profiles.avatar_url, '')
  from public.reader_profiles as profiles
  where auth.uid() is not null
    and profiles.user_id <> auth.uid()
  order by lower(coalesce(nullif(trim(profiles.display_name), ''), 'Читатель'));
$$;

revoke all on function public.chat_list_readers() from public;
grant execute on function public.chat_list_readers() to authenticated;
