import { useEffect, useRef, useState } from 'react'

export default function ChatPanel({ supabase, session, isAdmin, onClose, onLogin }) {
  const [conversations, setConversations] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [messages, setMessages] = useState([])
  const [messageReactions, setMessageReactions] = useState([])
  const [reactionPickerId, setReactionPickerId] = useState('')
  const [expandedReceiptId, setExpandedReceiptId] = useState('')
  const [otherTyping, setOtherTyping] = useState(false)
  const [search, setSearch] = useState('')
  const [readers, setReaders] = useState([])
  const [loadingReaders, setLoadingReaders] = useState(false)
  const [draft, setDraft] = useState('')
  const [status, setStatus] = useState('')
  const [hideReadReceipts, setHideReadReceipts] = useState(false)
  const [readPreferenceLoaded, setReadPreferenceLoaded] = useState(false)
  const [savingReadPreference, setSavingReadPreference] = useState(false)
  const [loadingList, setLoadingList] = useState(false)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [sending, setSending] = useState(false)
  const messageEndRef = useRef(null)
  const typingChannelRef = useRef(null)
  const typingTimeoutRef = useRef(null)
  const currentUserId = session?.user?.id
  const starterReactions = ["\ud83e","\udd79","\ud83d","\ude02","\ud83d","\ude07","\ud83d","\ude0d","\ud83e","\udd70","\ud83d","\ude0b","\ud83d","\ude42","‍","↕","️","\ud83e","\udd73","\ud83d","\ude1b","\ud83d","\ude21","\ud83e","\udd2f","\ud83d","\ude28","\ud83d","\ude44","\ud83e","\udee9","\ud83e","\udeea","\ud83d","\ude08","\ud83d","\udc7f","\ud83d","\udc80","\ud83e","\udd15","\ud83d","\udca9","\ud83e","\udef6","\ud83d","\ude4f","\ud83d","\udd95","✍","️","\ud83d","\udc8b","\ud83d","\udc40","\ud83e","\udd37","‍","♀","️","\ud83e","\udd37","\ud83d","\udc69","‍","\ud83e","\uddbd","‍","➡","️","\ud83d","\udc69","‍","❤","️","‍","\ud83d","\udc68","\ud83d","\udc69","‍","❤","️","‍","\ud83d","\udc69","\ud83d","\udc91","\ud83d","\udc68","‍","❤","️","‍","\ud83d","\udc68","\ud83e","\udd84","\ud83d","\udc2c","\ud83e","\udebc","\ud83d","\udc31","\ud83d","\udc36","\ud83c","\udf39","\ud83c","\udf38","⭐","️","\ud83c","\udf1f","✨","\ud83d","\udd25","⚡","️","\ud83c","\udfc6","\ud83c","\udfb0","\ud83d","\udcb5","⌛","️","\ud83d","\udcb3","\ud83e","\ude77","❤","️","\ud83e","\udde1","\ud83d","\udc9b","\ud83d","\udc9a","\ud83e","\ude75","\ud83d","\udc99","\ud83d","\udc9c","\ud83d","\udda4","\ud83e","\ude76","\ud83e","\udd0d","\ud83e","\udd0e","\ud83d","\udc94","❤","️","‍","\ud83d","\udd25","❤","️","‍","\ud83e","\ude79","❣","️","\ud83d","\udc95","\ud83d","\udc9e","\ud83d","\udc93","\ud83d","\udc97","\ud83d","\udc96","\ud83d","\udc98","\ud83d","\udc9d","\ud83d","\udca4","\ud83c","\udfb5","\ud83c","\udfb6"];

  async function loadConversations(preferredId = '') {
    if (!currentUserId) return
    setLoadingList(true)
    const { data, error } = await supabase.rpc('chat_list_conversations')
    if (error) setStatus('Не удалось загрузить диалоги: ' + error.message)
    else {
      const rows = data || []
      setConversations(rows)
      if (preferredId) setSelectedId(preferredId)
      else if (!selectedId && rows.length) setSelectedId(rows[0].conversation_id)
    }
    setLoadingList(false)
  }

  useEffect(() => {
    loadConversations()
    loadReaders()
    loadReadPreference()
  }, [currentUserId])

  async function loadReadPreference() {
    if (!currentUserId) return
    const { data, error } = await supabase.from('reader_profiles').select('hide_read_receipts').eq('user_id', currentUserId).maybeSingle()
    if (error) setHideReadReceipts(true)
    else setHideReadReceipts(Boolean(data?.hide_read_receipts))
    setReadPreferenceLoaded(true)
  }

  async function toggleReadReceipts(event) {
    const nextValue = event.target.checked
    setSavingReadPreference(true)
    const { error } = await supabase.from('reader_profiles').upsert({ user_id: currentUserId, hide_read_receipts: nextValue }, { onConflict: 'user_id' })
    if (error) setStatus('Не удалось сохранить настройку: ' + error.message)
    else {
      setHideReadReceipts(nextValue)
      if (nextValue) {
        const { error: clearError } = await supabase.from('chat_messages').update({ read_at: null }).neq('sender_id', currentUserId)
        if (clearError) setStatus('Настройка сохранена, но не удалось скрыть старые отметки: ' + clearError.message)
      } else {
        setStatus('Отметки о прочтении включены. Новые прочитанные сообщения будут отмечаться двумя галочками.')
      }
    }
    setSavingReadPreference(false)
  }

  async function loadMessageReactions(messageRows = messages) {
    const ids = (messageRows || []).map(item => item.id)
    if (!ids.length) { setMessageReactions([]); return }
    const { data, error } = await supabase.from('chat_message_reactions')
      .select('id, message_id, user_id, emoji')
      .in('message_id', ids)
    if (error) { setStatus('Не удалось загрузить реакции: ' + error.message); return }
    const userIds = [...new Set((data || []).map(item => item.user_id))]
    let profiles = []
    if (userIds.length) {
      const { data: profileRows } = await supabase.from('reader_profiles').select('user_id, display_name').in('user_id', userIds)
      profiles = profileRows || []
    }
    const names = Object.fromEntries(profiles.map(profile => [profile.user_id, profile.display_name || 'Читатель']))
    setMessageReactions((data || []).map(item => ({ ...item, display_name: names[item.user_id] || 'Читатель' })))
  }

  async function toggleMessageReaction(messageId, emoji) {
    const ownReaction = messageReactions.find(item => item.message_id === messageId && item.user_id === currentUserId)
    if (ownReaction?.emoji === emoji) {
      const { error } = await supabase.from('chat_message_reactions').delete().eq('id', ownReaction.id)
      if (error) setStatus(error.message)
    } else {
      const { error } = await supabase.from('chat_message_reactions').upsert(
        { message_id: messageId, user_id: currentUserId, emoji },
        { onConflict: 'message_id,user_id' }
      )
      if (error) setStatus(error.message.includes('максимум три') ? 'Под сообщением уже есть три разные реакции.' : 'Не удалось поставить реакцию: ' + error.message)
    }
    setReactionPickerId('')
    await loadMessageReactions()
  }

  async function loadReaders() {
    if (!currentUserId) return
    setLoadingReaders(true)
    const { data, error } = await supabase.rpc('chat_list_readers')
    if (error) setStatus('Не удалось загрузить список читателей: ' + error.message)
    else setReaders(data || [])
    setLoadingReaders(false)
  }

  useEffect(() => {
    let active = true
    async function loadMessages() {
      if (!selectedId || !currentUserId || !readPreferenceLoaded) {
        setMessages([])
        return
      }
      setLoadingMessages(true)
      const { data, error } = await supabase
        .from('chat_messages')
        .select('id, conversation_id, sender_id, body, created_at, read_at')
        .eq('conversation_id', selectedId)
        .order('created_at', { ascending: true })
      if (!active) return
      if (error) setStatus('Не удалось загрузить сообщения: ' + error.message)
      else {
        setMessages(data || [])
        await loadMessageReactions(data || [])
        if (!hideReadReceipts) {
          const unreadIncoming = (data || []).filter(item => item.sender_id !== currentUserId && !item.read_at)
          if (unreadIncoming.length) {
            const readAt = new Date().toISOString()
            const { error: readError } = await supabase.from('chat_messages').update({ read_at: readAt }).eq('conversation_id', selectedId).neq('sender_id', currentUserId).is('read_at', null)
            if (!readError && active) setMessages(current => current.map(item => item.sender_id !== currentUserId && !item.read_at ? { ...item, read_at: readAt } : item))
          }
        }
      }
      setLoadingMessages(false)
    }
    loadMessages()
    return () => { active = false }
  }, [selectedId, currentUserId, hideReadReceipts, readPreferenceLoaded])

  useEffect(() => {
    if (!selectedId) return undefined
    const channel = supabase
      .channel('chat-messages-' + selectedId)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: 'conversation_id=eq.' + selectedId
      }, payload => {
        setMessages(current => current.some(item => item.id === payload.new.id) ? current : [...current, payload.new])
        if (payload.new.sender_id !== currentUserId && !hideReadReceipts) {
          const readAt = new Date().toISOString()
          supabase.from('chat_messages').update({ read_at: readAt }).eq('id', payload.new.id).is('read_at', null).then(({ error }) => {
            if (!error) setMessages(current => current.map(item => item.id === payload.new.id ? { ...item, read_at: readAt } : item))
          })
        }
        loadConversations(selectedId)
      })
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'chat_messages', filter: 'conversation_id=eq.' + selectedId
      }, payload => {
        setMessages(current => current.map(item => item.id === payload.new.id ? payload.new : item))
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_message_reactions' }, () => {
        loadMessageReactions()
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [selectedId, currentUserId, hideReadReceipts])

  useEffect(() => {
    if (!selectedId || !currentUserId) {
      setOtherTyping(false)
      return undefined
    }
    const channel = supabase.channel('chat-typing-' + selectedId, {
      config: { presence: { key: currentUserId } }
    })
    typingChannelRef.current = channel
    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState()
        const typing = Object.entries(state).some(([userId, entries]) =>
          userId !== currentUserId && (entries || []).some(entry => entry.typing === true)
        )
        setOtherTyping(typing)
      })
      .subscribe()

    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
      typingChannelRef.current = null
      supabase.removeChannel(channel)
      setOtherTyping(false)
    }
  }, [selectedId, currentUserId])

  function updateDraft(event) {
    const value = event.target.value
    setDraft(value)
    const channel = typingChannelRef.current
    if (!channel || channel.state !== 'joined') return
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    if (!value.trim()) {
      channel.untrack()
      return
    }
    channel.track({ typing: true, updated_at: new Date().toISOString() })
    typingTimeoutRef.current = setTimeout(() => {
      channel.untrack()
    }, 1800)
  }

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages])

  function searchReaders(event) {
    event.preventDefault()
  }

  async function openConversation(reader) {
    setStatus('')
    const { data, error } = await supabase.rpc('chat_start_conversation', { p_other_user_id: reader.reader_id })
    if (error) {
      setStatus('Не удалось открыть переписку: ' + error.message)
      return
    }
    await loadConversations(data)
    setSelectedId(data)
    setSearch('')
  }

  async function sendMessage(event) {
    event.preventDefault()
    const body = draft.trim()
    if (!body || !selectedId || sending) return
    setSending(true)
    setStatus('')
    const { data, error } = await supabase
      .from('chat_messages')
      .insert({ conversation_id: selectedId, sender_id: currentUserId, body })
      .select('id, conversation_id, sender_id, body, created_at, read_at')
      .single()
    if (error) setStatus('Не удалось отправить сообщение: ' + error.message)
    else {
      setMessages(current => current.some(item => item.id === data.id) ? current : [...current, data])
      setDraft('')
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
      typingChannelRef.current?.untrack()
      await loadConversations(selectedId)
    }
    setSending(false)
  }

  const selectedConversation = conversations.find(item => item.conversation_id === selectedId)
  const initials = value => (value || 'Ч').trim().slice(0, 1).toLocaleUpperCase('ru-RU')
  const formatTime = value => value ? new Date(value).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) : ''
  const formatDay = value => {
    if (!value) return ''
    const date = new Date(value)
    const today = new Date()
    const yesterday = new Date()
    yesterday.setDate(today.getDate() - 1)
    const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
    if (sameDay(date, today)) return 'Сегодня'
    if (sameDay(date, yesterday)) return 'Вчера'
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric' })
  }

  return (
    <div className="chat-backdrop">
      <section className="chat-modal" role="dialog" aria-modal="true" aria-label="Личные сообщения">
        <header className="chat-header">
          <div><span className="eyebrow">КНИЖНОЕ СООБЩЕСТВО</span><h2>Сообщения</h2></div>
          <button type="button" className="chat-back-button" onClick={onClose}>← К библиотеке</button>
        </header>
        {!currentUserId ? (
          <div className="chat-login-prompt">
            <p>Чтобы переписываться с читателями, войди в аккаунт или зарегистрируйся.</p>
            <button type="button" className="primary-button" onClick={onLogin}>Войти или зарегистрироваться</button>
          </div>
        ) : (
          <>
            {isAdmin && <p className="chat-admin-note">Ты вошла как администратор. Можно найти читателя по нику и написать ему от своего аккаунта.</p>}
            <label className="chat-read-setting"><input type="checkbox" checked={hideReadReceipts} onChange={toggleReadReceipts} disabled={savingReadPreference} /> Не показывать собеседникам, что я прочитала сообщения</label>
            <div className={`chat-layout ${selectedId ? "mobile-thread-open" : ""}`}>
              
              <aside className="chat-sidebar">
                <form className="chat-search" onSubmit={searchReaders}>
                  <label htmlFor="chat-reader-search">Все читатели сайта</label>
                  <div><input id="chat-reader-search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Фильтр по нику…" /><button type="button" onClick={loadReaders} aria-label="Обновить список читателей">↻</button></div>
                </form>
                <div className="chat-reader-directory">
                  {loadingReaders && <p className="chat-empty">Загружаем читателей…</p>}
                  {!loadingReaders && readers.filter(reader => (reader.display_name || '').toLocaleLowerCase('ru-RU').includes(search.trim().toLocaleLowerCase('ru-RU'))).map(reader => <button type="button" key={reader.reader_id} onClick={() => openConversation(reader)}><span className="chat-avatar">{reader.avatar_url ? <img src={reader.avatar_url} alt="" /> : initials(reader.display_name)}</span><span>{reader.display_name}</span><small>Написать</small></button>)}
                  {!loadingReaders && !readers.some(reader => (reader.display_name || '').toLocaleLowerCase('ru-RU').includes(search.trim().toLocaleLowerCase('ru-RU'))) && <p className="chat-empty">{search.trim() ? 'По этому нику никого не найдено.' : 'Пока нет других зарегистрированных читателей.'}</p>}
                </div>
                <div className="chat-conversation-heading"><strong>Мои диалоги</strong><button type="button" onClick={() => loadConversations()} aria-label="Обновить список">↻</button></div>
                <div className="chat-conversation-list">
                  {conversations.map(conversation => <button type="button" key={conversation.conversation_id} className={selectedId === conversation.conversation_id ? 'active' : ''} onClick={() => setSelectedId(conversation.conversation_id)}>
                    <span className="chat-avatar">{conversation.avatar_url ? <img src={conversation.avatar_url} alt="" /> : initials(conversation.display_name)}</span>
                    <span className="chat-conversation-copy"><strong>{conversation.display_name}</strong><small>{conversation.last_message || 'Начни общение'}</small></span>
                    <time>{formatTime(conversation.last_message_at)}</time>
                  </button>)}
                  {!conversations.length && <p className="chat-empty">Пока нет диалогов. Выбери читателя из списка выше, чтобы написать первым.</p>}
                </div>
              </aside>
              <section className="chat-thread">
                {selectedConversation ? (
                  <>
                    <div className="chat-thread-heading"><button type="button" className="chat-mobile-back" onClick={() => setSelectedId("")}>← Диалоги</button><span className="chat-avatar">{selectedConversation.avatar_url ? <img src={selectedConversation.avatar_url} alt="" /> : initials(selectedConversation.display_name)}</span><strong>{selectedConversation.display_name}</strong></div>
                    <div className="chat-messages">
                      {loadingMessages && <p className="chat-empty">Загружаем сообщения…</p>}
                      {!loadingMessages && !messages.length && <p className="chat-empty">Это начало вашей переписки. Напиши первое сообщение!</p>}
                      {messages.map((message, index) => {
                        const previousMessage = messages[index - 1]
                        const isNewDay = !previousMessage || new Date(previousMessage.created_at).toDateString() !== new Date(message.created_at).toDateString()
                        const isMine = message.sender_id === currentUserId
                        const showReceiptTime = isMine && message.read_at && expandedReceiptId === message.id
                        return (
                          <div className="chat-message-group" key={message.id}>
                            {isNewDay && <div className="chat-date-divider"><span>{formatDay(message.created_at)}</span></div>}
                            <article
                              className={'chat-message ' + (isMine ? 'mine' : 'theirs')}
                              onClick={() => isMine && message.read_at && setExpandedReceiptId(current => current === message.id ? '' : message.id)}
                              aria-label={isMine && message.read_at ? 'Показать время прочтения' : undefined}
                            >
                              <p>{message.body}</p>
                              <time>{formatTime(message.created_at)} {isMine && <span className={'chat-message-receipt' + (message.read_at ? ' is-read' : '')} aria-label={message.read_at ? 'Прочитано' : 'Доставлено'}>{message.read_at ? '✓✓' : '✓'}</span>}</time>
                              {showReceiptTime && <small className="chat-message-read-time">✓✓ {formatTime(message.read_at)}</small>}
                              <div className="chat-reaction-row">
                                {Object.entries(messageReactions.filter(item => item.message_id === message.id).reduce((groups, item) => {
                                  const group = groups[item.emoji] || { count: 0, names: [], mine: false }
                                  group.count += 1
                                  group.names.push(item.display_name)
                                  group.mine = group.mine || item.user_id === currentUserId
                                  groups[item.emoji] = group
                                  return groups
                                }, {})).map(([emoji, group]) => (
                                  <button type="button" key={emoji} className={'chat-reaction-chip' + (group.mine ? ' mine' : '')} title={group.names.join(', ')} onClick={() => toggleMessageReaction(message.id, emoji)}>{emoji} <small>{group.count}</small></button>
                                ))}
                                <button type="button" className="chat-reaction-add" aria-label="Добавить реакцию" title="Добавить реакцию" onClick={() => setReactionPickerId(current => current === message.id ? '' : message.id)}>＋</button>
                              </div>
                              {reactionPickerId === message.id && <div className="chat-reaction-picker">{starterReactions.map(emoji => <button type="button" key={emoji} onClick={() => toggleMessageReaction(message.id, emoji)}>{emoji}</button>)}</div>}
                            </article>
                          </div>
                        )
                      })}
                      {otherTyping && <p className="chat-typing-indicator">{selectedConversation.display_name} печатает…</p>}
                      <div ref={messageEndRef} />
                    </div>
                    <form className="chat-compose" onSubmit={sendMessage}>
                      <textarea value={draft} onChange={updateDraft} maxLength={2000} rows={2} placeholder="Напиши сообщение…" />
                      <button type="submit" className="primary-button" disabled={!draft.trim() || sending}>{sending ? 'Отправляем…' : 'Отправить'}</button>
                    </form>
                  </>
                ) : <div className="chat-no-selection"><span>✉</span><strong>Выбери диалог</strong><p>Или найди читателя по нику, чтобы начать общение.</p></div>}
              </section>
            </div>
          </>
        )}
        {status && <p className="chat-status" role="status">{status}</p>}
      </section>
    </div>
  )
}
