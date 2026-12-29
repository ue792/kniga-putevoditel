-- Разрешаем каждому участнику ставить до трёх разных реакций на одно сообщение.
-- Сохраняем общий лимит в три разных эмодзи под сообщением.

alter table public.chat_message_reactions
  drop constraint if exists chat_message_reactions_unique_user;

alter table public.chat_message_reactions
  add constraint chat_message_reactions_unique_user_emoji
  unique (message_id, user_id, emoji);

create or replace function public.chat_limit_distinct_reactions()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_message_emoji_count integer;
  v_user_reaction_count integer;
  v_emoji_exists boolean;
begin
  -- Сериализуем изменения реакций для одного сообщения.
  perform 1
  from public.chat_messages as messages
  where messages.id = new.message_id
  for update;

  select
    count(distinct reactions.emoji),
    coalesce(bool_or(reactions.emoji = new.emoji), false)
  into v_message_emoji_count, v_emoji_exists
  from public.chat_message_reactions as reactions
  where reactions.message_id = new.message_id
    and reactions.id <> new.id;

  select count(*)
  into v_user_reaction_count
  from public.chat_message_reactions as reactions
  where reactions.message_id = new.message_id
    and reactions.user_id = new.user_id
    and reactions.id <> new.id;

  if v_user_reaction_count >= 3 then
    raise exception 'Один пользователь может поставить не больше трёх реакций на сообщение.';
  end if;

  if not v_emoji_exists and v_message_emoji_count >= 3 then
    raise exception 'Под сообщением может быть максимум три разные реакции.';
  end if;

  return new;
end;
$$;
