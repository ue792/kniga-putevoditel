-- Отметки о прочтении личных сообщений и настройка приватности.
alter table public.chat_messages
  add column if not exists read_at timestamptz;

alter table public.reader_profiles
  add column if not exists hide_read_receipts boolean not null default false;

drop policy if exists "Chat recipients mark messages as read" on public.chat_messages;
create policy "Chat recipients mark messages as read"
  on public.chat_messages for update to authenticated
  using (
    sender_id <> auth.uid()
    and exists (
      select 1 from public.chat_conversations as conversations
      where conversations.id = chat_messages.conversation_id
        and auth.uid() in (conversations.user_a, conversations.user_b)
    )
  )
  with check (
    sender_id <> auth.uid()
    and exists (
      select 1 from public.chat_conversations as conversations
      where conversations.id = chat_messages.conversation_id
        and auth.uid() in (conversations.user_a, conversations.user_b)
    )
  );

grant update (read_at) on public.chat_messages to authenticated;

-- Realtime уже подключён для chat_messages; обновления read_at передают статус отправителю.
