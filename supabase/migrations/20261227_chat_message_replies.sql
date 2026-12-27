-- Ответы на сообщения в личных диалогах.
-- Цитата хранит ссылку на исходное сообщение; при удалении исходного сообщения ссылка очищается.

alter table public.chat_messages
  add column if not exists reply_to_message_id uuid
  references public.chat_messages(id) on delete set null;

create index if not exists chat_messages_reply_to_idx
  on public.chat_messages(reply_to_message_id);

-- Ограничиваем возможность отвечать только на сообщение из того же диалога.
create or replace function public.chat_validate_reply_target()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.reply_to_message_id is not null and not exists (
    select 1
    from public.chat_messages as original
    where original.id = new.reply_to_message_id
      and original.conversation_id = new.conversation_id
  ) then
    raise exception 'Можно отвечать только на сообщение из этого диалога.';
  end if;
  return new;
end;
$$;

drop trigger if exists chat_messages_validate_reply_target on public.chat_messages;
create trigger chat_messages_validate_reply_target
before insert or update of reply_to_message_id, conversation_id
on public.chat_messages
for each row execute function public.chat_validate_reply_target();
