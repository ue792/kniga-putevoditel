-- Этап 9.1: личные сообщения между читателями.
-- Переписку могут читать только два её участника. Администратор не получает скрытого доступа.

create table if not exists public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references auth.users(id) on delete cascade,
  user_b uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint chat_conversations_distinct_users check (user_a <> user_b),
  constraint chat_conversations_ordered_users check (user_a < user_b),
  constraint chat_conversations_unique_pair unique (user_a, user_b)
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists chat_messages_conversation_created_idx
  on public.chat_messages(conversation_id, created_at);

alter table public.chat_conversations enable row level security;
alter table public.chat_messages enable row level security;

drop policy if exists "Chat participants view their conversations" on public.chat_conversations;
create policy "Chat participants view their conversations"
  on public.chat_conversations for select to authenticated
  using (auth.uid() = user_a or auth.uid() = user_b);

drop policy if exists "Chat participants read messages" on public.chat_messages;
create policy "Chat participants read messages"
  on public.chat_messages for select to authenticated
  using (
    exists (
      select 1 from public.chat_conversations as conversations
      where conversations.id = chat_messages.conversation_id
        and auth.uid() in (conversations.user_a, conversations.user_b)
    )
  );

drop policy if exists "Chat participants send messages" on public.chat_messages;
create policy "Chat participants send messages"
  on public.chat_messages for insert to authenticated
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.chat_conversations as conversations
      where conversations.id = chat_messages.conversation_id
        and auth.uid() in (conversations.user_a, conversations.user_b)
    )
  );

grant select on public.chat_conversations to authenticated;
grant select, insert on public.chat_messages to authenticated;

create or replace function public.chat_search_readers(p_query text)
returns table(reader_id uuid, display_name text, avatar_url text)
language sql
stable
security definer
set search_path = ''
as $$
  select
    profiles.user_id,
    profiles.display_name,
    profiles.avatar_url
  from public.reader_profiles as profiles
  where auth.uid() is not null
    and profiles.user_id <> auth.uid()
    and char_length(trim(coalesce(p_query, ''))) >= 2
    and profiles.display_name ilike '%' || trim(p_query) || '%'
  order by profiles.display_name
  limit 20;
$$;

create or replace function public.chat_start_conversation(p_other_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_a uuid;
  v_b uuid;
  v_conversation_id uuid;
begin
  if v_me is null then
    raise exception 'Войди в аккаунт, чтобы начать переписку.';
  end if;
  if p_other_user_id is null or p_other_user_id = v_me then
    raise exception 'Нельзя начать переписку с самим собой.';
  end if;
  if not exists (select 1 from public.reader_profiles as profiles where profiles.user_id = p_other_user_id) then
    raise exception 'Читатель не найден.';
  end if;

  if v_me < p_other_user_id then
    v_a := v_me;
    v_b := p_other_user_id;
  else
    v_a := p_other_user_id;
    v_b := v_me;
  end if;

  insert into public.chat_conversations(user_a, user_b)
  values (v_a, v_b)
  on conflict (user_a, user_b) do nothing;

  select conversations.id into v_conversation_id
  from public.chat_conversations as conversations
  where conversations.user_a = v_a and conversations.user_b = v_b;

  return v_conversation_id;
end;
$$;

create or replace function public.chat_list_conversations()
returns table(
  conversation_id uuid,
  other_user_id uuid,
  display_name text,
  avatar_url text,
  last_message text,
  last_message_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    conversations.id,
    case when conversations.user_a = auth.uid() then conversations.user_b else conversations.user_a end,
    coalesce(profiles.display_name, 'Читатель'),
    coalesce(profiles.avatar_url, ''),
    latest.body,
    latest.created_at
  from public.chat_conversations as conversations
  join public.reader_profiles as profiles
    on profiles.user_id = case
      when conversations.user_a = auth.uid() then conversations.user_b
      else conversations.user_a
    end
  left join lateral (
    select messages.body, messages.created_at
    from public.chat_messages as messages
    where messages.conversation_id = conversations.id
    order by messages.created_at desc
    limit 1
  ) as latest on true
  where auth.uid() is not null
    and auth.uid() in (conversations.user_a, conversations.user_b)
  order by coalesce(latest.created_at, conversations.created_at) desc;
$$;

revoke all on function public.chat_search_readers(text) from public;
grant execute on function public.chat_search_readers(text) to authenticated;
revoke all on function public.chat_start_conversation(uuid) from public;
grant execute on function public.chat_start_conversation(uuid) to authenticated;
revoke all on function public.chat_list_conversations() from public;
grant execute on function public.chat_list_conversations() to authenticated;

-- Включаем realtime для новых сообщений, если таблица ещё не добавлена в публикацию.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'chat_messages'
     ) then
    execute 'alter publication supabase_realtime add table public.chat_messages';
  end if;
end;
$$;
