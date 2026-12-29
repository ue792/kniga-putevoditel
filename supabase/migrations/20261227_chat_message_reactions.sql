-- Реакции на сообщения личного чата.
-- Один пользователь может иметь одну реакцию на сообщение; под сообщением не более трёх разных эмодзи.

create table if not exists public.chat_message_reactions (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.chat_messages(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  emoji text not null check (char_length(emoji) between 1 and 16),
  created_at timestamptz not null default now(),
  constraint chat_message_reactions_unique_user unique (message_id, user_id)
);

create index if not exists chat_message_reactions_message_idx
  on public.chat_message_reactions(message_id);

alter table public.chat_message_reactions enable row level security;

drop policy if exists "Chat participants view message reactions" on public.chat_message_reactions;
create policy "Chat participants view message reactions"
  on public.chat_message_reactions for select to authenticated
  using (
    exists (
      select 1
      from public.chat_messages as messages
      join public.chat_conversations as conversations on conversations.id = messages.conversation_id
      where messages.id = chat_message_reactions.message_id
        and auth.uid() in (conversations.user_a, conversations.user_b)
    )
  );

drop policy if exists "Chat participants add their reactions" on public.chat_message_reactions;
create policy "Chat participants add their reactions"
  on public.chat_message_reactions for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1
      from public.chat_messages as messages
      join public.chat_conversations as conversations on conversations.id = messages.conversation_id
      where messages.id = chat_message_reactions.message_id
        and auth.uid() in (conversations.user_a, conversations.user_b)
    )
  );

drop policy if exists "Chat participants update their reactions" on public.chat_message_reactions;
create policy "Chat participants update their reactions"
  on public.chat_message_reactions for update to authenticated
  using (
    user_id = auth.uid()
    and exists (
      select 1
      from public.chat_messages as messages
      join public.chat_conversations as conversations on conversations.id = messages.conversation_id
      where messages.id = chat_message_reactions.message_id
        and auth.uid() in (conversations.user_a, conversations.user_b)
    )
  )
  with check (
    user_id = auth.uid()
    and exists (
      select 1
      from public.chat_messages as messages
      join public.chat_conversations as conversations on conversations.id = messages.conversation_id
      where messages.id = chat_message_reactions.message_id
        and auth.uid() in (conversations.user_a, conversations.user_b)
    )
  );

drop policy if exists "Chat participants remove their reactions" on public.chat_message_reactions;
create policy "Chat participants remove their reactions"
  on public.chat_message_reactions for delete to authenticated
  using (
    user_id = auth.uid()
    and exists (
      select 1
      from public.chat_messages as messages
      join public.chat_conversations as conversations on conversations.id = messages.conversation_id
      where messages.id = chat_message_reactions.message_id
        and auth.uid() in (conversations.user_a, conversations.user_b)
    )
  );

create or replace function public.chat_limit_distinct_reactions()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_other_emoji_count integer;
  v_emoji_exists boolean;
begin
  -- Блокировка сообщения сериализует одновременное добавление реакций.
  perform 1
  from public.chat_messages as messages
  where messages.id = new.message_id
  for update;

  select count(distinct reactions.emoji),
         coalesce(bool_or(reactions.emoji = new.emoji), false)
    into v_other_emoji_count, v_emoji_exists
  from public.chat_message_reactions as reactions
  where reactions.message_id = new.message_id
    and reactions.user_id <> new.user_id;

  if not v_emoji_exists and v_other_emoji_count >= 3 then
    raise exception 'Под сообщением может быть максимум три разные реакции.';
  end if;

  return new;
end;
$$;

drop trigger if exists chat_message_reactions_limit on public.chat_message_reactions;
create trigger chat_message_reactions_limit
before insert or update of emoji, message_id, user_id
on public.chat_message_reactions
for each row execute function public.chat_limit_distinct_reactions();

grant select, insert, update, delete on public.chat_message_reactions to authenticated;
revoke all on public.chat_message_reactions from anon, public;

-- Подписка на изменения реакций в realtime.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'chat_message_reactions'
     ) then
    execute 'alter publication supabase_realtime add table public.chat_message_reactions';
  end if;
end;
$$;


-- Имена участников реакции возвращаются только собеседникам соответствующего диалога.
create or replace function public.chat_list_message_reactions(p_message_ids uuid[])
returns table(id uuid, message_id uuid, user_id uuid, emoji text, display_name text)
language sql
stable
security definer
set search_path = ''
as $$
  select
    reactions.id,
    reactions.message_id,
    reactions.user_id,
    reactions.emoji,
    coalesce(nullif(trim(profiles.display_name), ''), 'Читатель')
  from public.chat_message_reactions as reactions
  join public.chat_messages as messages on messages.id = reactions.message_id
  join public.chat_conversations as conversations on conversations.id = messages.conversation_id
  left join public.reader_profiles as profiles on profiles.user_id = reactions.user_id
  where auth.uid() is not null
    and auth.uid() in (conversations.user_a, conversations.user_b)
    and reactions.message_id = any(coalesce(p_message_ids, array[]::uuid[]));
$$;

revoke all on function public.chat_list_message_reactions(uuid[]) from public;
grant execute on function public.chat_list_message_reactions(uuid[]) to authenticated;
