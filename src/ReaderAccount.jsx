import { useEffect, useMemo, useState } from 'react'

const emptyProfile = {
  display_name: '',
  bio: '',
  avatar_url: '',
  avatar_decoration: '',
  mascot_choice: 'auto',
  mascot_name: ''
}

export default function ReaderAccount({ supabase, session, isAdmin, books, onClose, onBookFavoriteChange, onFavoriteQuoteChange, onMascotUpdate }) {
  const [mode, setMode] = useState('login')
  const [tab, setTab] = useState('profile')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordAgain, setPasswordAgain] = useState('')
  const [newName, setNewName] = useState('')
  const [profile, setProfile] = useState(emptyProfile)
  const [library, setLibrary] = useState([])
  const [customBooks, setCustomBooks] = useState([])
  const [showCustomBookForm, setShowCustomBookForm] = useState(false)
  const [customBookBusy, setCustomBookBusy] = useState(false)
  const [customBookForm, setCustomBookForm] = useState({ title: '', author: '', category: '', cover_url: '', page_count: '', published_year: '', description: '' })
  const [history, setHistory] = useState([])
  const [favoriteQuotes, setFavoriteQuotes] = useState([])
  const [reviews, setReviews] = useState([])
  const [pointsLedger, setPointsLedger] = useState([])
  const [pointsBalance, setPointsBalance] = useState(0)
  const [visitStreak, setVisitStreak] = useState(0)
  const [leaderboard, setLeaderboard] = useState([])
  const [adminPointEmail, setAdminPointEmail] = useState('')
  const [adminReaders, setAdminReaders] = useState([])
  const [adminReaderSearch, setAdminReaderSearch] = useState('')
  const [adminPointAmount, setAdminPointAmount] = useState('100')
  const [adminPointReason, setAdminPointReason] = useState('Награда активному читателю')
  const [newBookId, setNewBookId] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [avatarBusy, setAvatarBusy] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')

  const booksById = useMemo(() => new Map(books.map(book => [book.id, book])), [books])

  useEffect(() => {
    let active = true
    async function loadAdminReaders() {
      if (!isAdmin || !session?.user?.id) return
      const { data, error } = await supabase.rpc('admin_list_readers')
      if (!active) return
      if (error) setMessage('Не удалось загрузить список пользователей: ' + error.message)
      else setAdminReaders(data || [])
    }
    loadAdminReaders()
    return () => { active = false }
  }, [isAdmin, session?.user?.id, supabase])

  useEffect(() => {
    let active = true
    async function loadAccount() {
      if (!session?.user?.id) return
      const userId = session.user.id
      await supabase.rpc('award_reader_activity', { p_action_type: 'daily_visit', p_book_id: null })
      const [profileResult, libraryResult, customBooksResult, historyResult, quoteResult, reviewResult, pointsResult, leaderboardResult] = await Promise.all([
        supabase.from('reader_profiles').select('*').eq('user_id', userId).maybeSingle(),
        supabase.from('reader_library').select('*').eq('user_id', userId).order('updated_at', { ascending: false }),
        supabase.from('reader_custom_books').select('*').eq('user_id', userId).order('updated_at', { ascending: false }),
        supabase.from('reader_quiz_history').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(30),
        supabase.from('reader_favorite_quotes').select('quote_id, created_at').eq('user_id', userId).order('created_at', { ascending: false }),
        supabase.from('book_reviews').select('id, book_id, rating, review_text, status, created_at').eq('user_id', userId).order('created_at', { ascending: false }),
        supabase.from('reader_points_ledger').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
        supabase.rpc('get_reader_leaderboard')
      ])
      if (!active) return
      if (profileResult.data) setProfile({ ...emptyProfile, ...profileResult.data })
      else setProfile({ ...emptyProfile, display_name: session.user.user_metadata?.display_name || session.user.email?.split('@')[0] || 'Читатель' })
      if (libraryResult.error) setMessage('Не удалось загрузить личную библиотеку. Проверь, выполнен ли SQL этапа 7.')
      else setLibrary(libraryResult.data || [])
      if (!customBooksResult.error) setCustomBooks(customBooksResult.data || [])
      else setMessage('Не удалось загрузить собственные книги: ' + customBooksResult.error.message)
      if (historyResult.error && !message) setMessage('История тестов пока недоступна. Возможно, SQL этапа 7 ещё не запускался.')
      else setHistory(historyResult.data || [])
      if (quoteResult.error) setFavoriteQuotes([])
      else if (quoteResult.data?.length) {
        const ids = quoteResult.data.map(item => item.quote_id)
        const { data: quotes } = await supabase.from('book_quotes').select('*').in('id', ids)
        if (active) setFavoriteQuotes((quotes || []).map(quote => ({ ...quote, saved_at: quoteResult.data.find(item => item.quote_id === quote.id)?.created_at })))
      } else setFavoriteQuotes([])
      setReviews(reviewResult.data || [])
      const ledger = pointsResult.data || []
      setPointsLedger(ledger)
      setLeaderboard(leaderboardResult.data || [])
      setPointsBalance(ledger.reduce((total, item) => total + Number(item.amount || 0), 0))
      const visitDays = [...new Set(ledger.filter(item => item.action_type === 'daily_visit').map(item => new Date(item.created_at).toLocaleDateString('en-CA')))].sort().reverse()
      let streak = 0
      const today = new Date()
      for (let i = 0; i < visitDays.length; i++) {
        const expected = new Date(today)
        expected.setDate(today.getDate() - i)
        if (visitDays[i] !== expected.toLocaleDateString('en-CA')) break
        streak++
      }
      setVisitStreak(streak)
    }
    loadAccount()
    return () => { active = false }
  }, [session?.user?.id, supabase])

  async function submitAuth(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setMessage('')
    if (mode === 'signup') {
      if (password.length < 8) {
        setMessage('Пароль должен содержать не менее 8 символов.')
        setBusy(false)
        return
      }
      if (password !== passwordAgain) {
        setMessage('Пароли не совпадают.')
        setBusy(false)
        return
      }
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { display_name: newName.trim() || email.split('@')[0] },
          emailRedirectTo: window.location.origin
        }
      })
      if (error) {
        const waitMatch = error.message?.match(/after (\d+) seconds?/i)
        if (error.code === 'over_email_send_rate_limit' || waitMatch) {
          const seconds = waitMatch ? Number(waitMatch[1]) : 60
          setMessage(`Защитная пауза Supabase: подожди ещё примерно ${seconds} сек. и нажми «Создать аккаунт» один раз. Это ограничение отправки письма, а не ошибка сайта.`)
        } else {
          setMessage('Не удалось создать аккаунт: ' + error.message)
        }
      } else if (data.session) setMessage('Аккаунт создан! Добро пожаловать в библиотеку.')
      else setMessage('Почти готово! Проверь почту и подтверди регистрацию по ссылке из письма.')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      setMessage(error ? 'Не удалось войти. Проверь почту и пароль.' : 'Вход выполнен!')
    }
    setBusy(false)
  }

  async function saveProfile(event) {
    event.preventDefault()
    if (!session?.user?.id || savingProfile) return
    setSavingProfile(true)
    const payload = {
      user_id: session.user.id,
      display_name: profile.display_name.trim() || 'Читатель',
      bio: profile.bio.trim(),
      avatar_url: profile.avatar_url.trim(),
      avatar_decoration: profile.avatar_decoration || '',
      mascot_choice: profile.mascot_choice,
      mascot_name: profile.mascot_name.trim()
    }
    const { error } = await supabase.from('reader_profiles').upsert(payload, { onConflict: 'user_id' })
    setMessage(error ? 'Не удалось сохранить профиль: ' + error.message : 'Профиль сохранён!')
    if (!error) onMascotUpdate?.(payload.mascot_choice, payload.mascot_name)
    setSavingProfile(false)
  }

  async function uploadAvatar(event) {
    const file = event.target.files?.[0]
    if (!file || !session?.user?.id) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setMessage('Выбери PNG, JPG или WebP размером не больше 5 МБ.')
      event.target.value = ''
      return
    }
    setAvatarBusy(true)
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
    const path = session.user.id + '/' + Date.now() + '-' + safeName
    const { error } = await supabase.storage.from('reader-avatars').upload(path, file, { contentType: file.type, upsert: false })
    if (error) setMessage('Не удалось загрузить аватар: ' + error.message)
    else {
      const publicUrl = supabase.storage.from('reader-avatars').getPublicUrl(path).data.publicUrl
      setProfile(current => ({ ...current, avatar_url: publicUrl }))
      setMessage('Аватар загружен. Не забудь сохранить профиль.')
    }
    setAvatarBusy(false)
    event.target.value = ''
  }

  async function changePassword() {
    if (newPassword.length < 8) { setMessage('Новый пароль должен содержать не менее 8 символов.'); return }
    if (newPassword !== repeatPassword) { setMessage('Новые пароли не совпадают.'); return }
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    setMessage(error ? 'Не удалось изменить пароль: ' + error.message : 'Пароль успешно изменён.')
    if (!error) { setNewPassword(''); setRepeatPassword('') }
  }

  async function addBookToLibrary() {
    if (!newBookId || !session?.user?.id) return
    const existing = library.find(item => item.book_id === newBookId)
    if (existing) {
      setMessage('Эта книга уже есть в твоей библиотеке.')
      return
    }
    const { data, error } = await supabase.from('reader_library').insert({
      user_id: session.user.id,
      book_id: newBookId,
      reading_status: 'want_to_read'
    }).select().single()
    if (error) setMessage('Не удалось добавить книгу: ' + error.message)
    else {
      setLibrary(current => [data, ...current])
      setNewBookId('')
      setMessage('Книга добавлена в твою библиотеку!')
    }
  }

  async function updateBookStatus(item, reading_status) {
    if (item.is_custom) {
      const { data, error } = await supabase.from('reader_custom_books').update({ reading_status, updated_at: new Date().toISOString() }).eq('user_id', session.user.id).eq('id', item.custom_book_id).select().single()
      if (error) setMessage('Не удалось обновить статус книги: ' + error.message)
      else setCustomBooks(current => current.map(book => book.id === item.custom_book_id ? data : book))
      return
    }
    const { data, error } = await supabase.from('reader_library').update({ reading_status, updated_at: new Date().toISOString() }).eq('user_id', session.user.id).eq('book_id', item.book_id).select().single()
    if (error) setMessage('Не удалось обновить статус книги: ' + error.message)
    else setLibrary(current => current.map(row => row.book_id === item.book_id ? data : row))
  }

  async function toggleBookFavorite(item) {
    if (item.is_custom) {
      const { data, error } = await supabase.from('reader_custom_books').update({ is_favorite: !item.is_favorite, updated_at: new Date().toISOString() }).eq('user_id', session.user.id).eq('id', item.custom_book_id).select().single()
      if (error) setMessage('Не удалось изменить избранное: ' + error.message)
      else setCustomBooks(current => current.map(book => book.id === item.custom_book_id ? data : book))
      return
    }
    const { data, error } = await supabase.from('reader_library').update({ is_favorite: !item.is_favorite, updated_at: new Date().toISOString() }).eq('user_id', session.user.id).eq('book_id', item.book_id).select().single()
    if (error) setMessage('Не удалось изменить избранное: ' + error.message)
    else {
      setLibrary(current => current.map(row => row.book_id === item.book_id ? data : row))
      onBookFavoriteChange?.(item.book_id, data.is_favorite)
    }
  }

  async function removeBook(item) {
    if (item.is_custom) {
      const { error } = await supabase.from('reader_custom_books').delete().eq('user_id', session.user.id).eq('id', item.custom_book_id)
      if (error) setMessage('Не удалось удалить свою книгу: ' + error.message)
      else setCustomBooks(current => current.filter(book => book.id !== item.custom_book_id))
      return
    }
    const { error } = await supabase.from('reader_library').delete().eq('user_id', session.user.id).eq('book_id', item.book_id)
    if (error) setMessage('Не удалось удалить книгу: ' + error.message)
    else setLibrary(current => current.filter(row => row.book_id !== item.book_id))
  }

  async function createCustomBook(event) {
    event.preventDefault()
    if (customBookBusy) return
    const title = customBookForm.title.trim()
    const author = customBookForm.author.trim()
    if (!title || !author) { setMessage('Укажи название книги и автора.'); return }
    let coverUrl = ''
    if (customBookForm.cover_url.trim()) {
      try {
        const parsed = new URL(customBookForm.cover_url.trim())
        if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('protocol')
        coverUrl = parsed.href
      } catch { setMessage('Ссылка на обложку должна начинаться с https:// или http://.'); return }
    }
    const pageCount = customBookForm.page_count.trim() ? Number(customBookForm.page_count) : null
    const publishedYear = customBookForm.published_year.trim() ? Number(customBookForm.published_year) : null
    if (pageCount !== null && (!Number.isInteger(pageCount) || pageCount < 1 || pageCount > 100000)) { setMessage('Проверь количество страниц.'); return }
    if (publishedYear !== null && (!Number.isInteger(publishedYear) || publishedYear < 1 || publishedYear > 3000)) { setMessage('Проверь год издания.'); return }
    setCustomBookBusy(true)
    const { data, error } = await supabase.from('reader_custom_books').insert({
      user_id: session.user.id, title, author,
      category: customBookForm.category.trim(), cover_url: coverUrl,
      page_count: pageCount, published_year: publishedYear,
      description: customBookForm.description.trim(), reading_status: 'want_to_read'
    }).select().single()
    if (error) setMessage('Не удалось добавить свою книгу: ' + error.message)
    else {
      setCustomBooks(current => [data, ...current])
      setCustomBookForm({ title: '', author: '', category: '', cover_url: '', page_count: '', published_year: '', description: '' })
      setShowCustomBookForm(false)
      setMessage('Твоя книга добавлена в личную библиотеку. В общий каталог она не попадёт.')
    }
    setCustomBookBusy(false)
  }

  async function removeFavoriteQuote(quoteId) {
    const { error } = await supabase.from('reader_favorite_quotes').delete()
      .eq('user_id', session.user.id).eq('quote_id', quoteId)
    if (error) setMessage('Не удалось убрать цитату из избранного: ' + error.message)
    else {
      setFavoriteQuotes(current => current.filter(item => item.id !== quoteId))
      onFavoriteQuoteChange?.(quoteId, false)
    }
  }

  async function adjustReaderPoints(event) {
    event.preventDefault()
    const amount = Number(adminPointAmount)
    if (!adminPointEmail.trim() || !Number.isInteger(amount) || amount === 0 || Math.abs(amount) > 10000 || !adminPointReason.trim()) {
      setMessage('Проверь почту, сумму от -10000 до 10000 и причину начисления.')
      return
    }
    const { data, error } = await supabase.rpc('admin_adjust_reader_points', { p_user_email: adminPointEmail.trim(), p_amount: amount, p_reason: adminPointReason.trim() })
    if (error) setMessage('Не удалось изменить баллы: ' + error.message)
    else setMessage('Баллы изменены. Новый баланс пользователя: ' + data)
    setAdminPointEmail('')
  }

  async function adjustReaderById(event, readerId) {
    event.preventDefault()
    const amount = Number(adminPointAmount)
    if (!Number.isInteger(amount) || amount === 0 || Math.abs(amount) > 10000 || !adminPointReason.trim()) {
      setMessage('Укажи целое число от -10000 до 10000 и причину.')
      return
    }
    const { data, error } = await supabase.rpc('admin_adjust_reader_points_by_id', {
      p_user_id: readerId,
      p_amount: amount,
      p_reason: adminPointReason.trim()
    })
    if (error) setMessage('Не удалось изменить баллы: ' + error.message)
    else {
      setMessage('Баллы изменены. Новый баланс: ' + data)
      const { data: readers } = await supabase.rpc('admin_list_readers')
      if (readers) setAdminReaders(readers)
    }
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) setMessage('Не удалось выйти: ' + error.message)
    else setMessage('Ты вышел(ла) из аккаунта.')
  }

  if (!session?.user) {
    return (
      <div className="account-backdrop" onClick={onClose}>
        <section className="account-modal" onClick={event => event.stopPropagation()}>
          <button className="modal-close" onClick={onClose} aria-label="Закрыть">×</button>
          <div className="eyebrow">ТВОЁ ЛИЧНОЕ ПРОСТРАНСТВО</div>
          <h2>{mode === 'signup' ? 'Создать аккаунт' : 'С возвращением!'}</h2>
          <p className="account-lead">Каталог и подбор книг доступны всем. Аккаунт нужен только для личной библиотеки и сохранения твоего прогресса.</p>
          <form className="account-form" onSubmit={submitAuth}>
            {mode === 'signup' && <input value={newName} onChange={event => setNewName(event.target.value)} placeholder="Как тебя называть? (необязательно)" maxLength={40} />}
            <input type="email" required autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="Электронная почта" />
            <input type="password" required minLength={8} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={event => setPassword(event.target.value)} placeholder="Пароль (не менее 8 символов)" />
            {mode === 'signup' && <input type="password" required minLength={8} autoComplete="new-password" value={passwordAgain} onChange={event => setPasswordAgain(event.target.value)} placeholder="Повтори пароль" />}
            <button className="primary-button" type="submit" disabled={busy}>{busy ? 'Подожди…' : mode === 'signup' ? 'Зарегистрироваться →' : 'Войти →'}</button>
          </form>
          {message && <p className="account-message" role="status">{message}</p>}
          <p className="account-switch">{mode === 'signup' ? 'Уже есть аккаунт?' : 'Впервые в нашей библиотеке?'} <button type="button" className="text-button" onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setMessage('') }}>{mode === 'signup' ? 'Войти' : 'Создать аккаунт'}</button></p>
        </section>
      </div>
    )
  }

  const listedBooks = [
    ...library.map(item => ({ ...item, book: booksById.get(item.book_id), is_custom: false })),
    ...customBooks.map(book => ({ ...book, book_id: 'custom:' + book.id, custom_book_id: book.id, is_custom: true, book }))
  ].filter(item => item.book)
  const statusLabels = { want_to_read: 'Хочу прочитать', reading: 'Читаю сейчас', read: 'Прочитано' }

  return (
    <div className="account-backdrop" onClick={onClose}>
      <section className="account-modal account-modal-wide" onClick={event => event.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Закрыть">×</button>
        <div className="account-heading">
          <div className="account-avatar account-avatar-decorated">
            {profile.avatar_url ? <img src={profile.avatar_url} alt="Аватар профиля" /> : (profile.display_name || session.user.email || 'Ч').slice(0, 1).toUpperCase()}
            {profile.avatar_decoration && <img className={`profile-decoration profile-decoration-${profile.avatar_decoration}`} src={`https://tvtalbmybqneagxizbsg.supabase.co/storage/v1/object/public/book-covers/profile-decorations/${profile.avatar_decoration}.png`} alt="" aria-hidden="true" />}
          </div>
          <div><div className="eyebrow">ЛИЧНАЯ БИБЛИОТЕКА</div><h2>{profile.display_name || session.user.email}</h2><p>{session.user.email}{isAdmin ? ' · Администратор' : ''}</p></div>
        </div>
        <nav className="account-tabs">
          <button className={tab === 'profile' ? 'active' : ''} onClick={() => setTab('profile')}>Профиль</button>
          <button className={tab === 'library' ? 'active' : ''} onClick={() => setTab('library')}>Моя библиотека ({listedBooks.length})</button>
          <button className={tab === 'favorites' ? 'active' : ''} onClick={() => setTab('favorites')}>Избранное ({listedBooks.filter(item => item.is_favorite).length + favoriteQuotes.length})</button>
          <button className={tab === 'history' ? 'active' : ''} onClick={() => setTab('history')}>История тестов</button>
          <button className={tab === 'points' ? 'active' : ''} onClick={() => setTab('points')}>Баллы и достижения</button>
        </nav>

        {tab === 'profile' && <form className="account-form profile-form" onSubmit={saveProfile}>
          <label>Имя в профиле<input required maxLength={40} value={profile.display_name} onChange={event => setProfile(current => ({ ...current, display_name: event.target.value }))} /></label>
          <label>Ссылка на аватар (необязательно)<input type="url" placeholder="https://…" value={profile.avatar_url} onChange={event => setProfile(current => ({ ...current, avatar_url: event.target.value }))} /></label>
          <label>Или загрузи изображение (PNG, JPG или WebP, до 5 МБ)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadAvatar} disabled={avatarBusy} /></label>
          {avatarBusy && <small className="account-upload-status">Загружаем аватар…</small>}
          <label>Украшение над аватаром<select value={profile.avatar_decoration || ''} onChange={event => setProfile(current => ({ ...current, avatar_decoration: event.target.value }))}><option value="">Без украшения</option><option value="ornament-topper">Золотая верхушка ёлочной игрушки</option><option value="gift">Подарок</option><option value="reindeer-antlers">Оленьи рожки</option><option value="santa-hat">Новогодняя шапка</option><option value="pink-bow">Розовый бант</option></select></label>
          <small className="account-upload-status">Украшение появится над аватаром после сохранения профиля.</small>
          <label>О себе<textarea rows="3" maxLength={300} placeholder="Пара слов о себе и своих книжных интересах…" value={profile.bio} onChange={event => setProfile(current => ({ ...current, bio: event.target.value }))} /></label>
          <div className="profile-settings-grid">
            <label>Хранитель библиотеки<select value={profile.mascot_choice} onChange={event => setProfile(current => ({ ...current, mascot_choice: event.target.value }))}><option value="auto">Автоматически по теме</option><option value="raven">Ворон</option><option value="snake">Змея</option></select></label>
            <label>Имя хранителя<input maxLength={30} placeholder="Например, Эдгар" value={profile.mascot_name} onChange={event => setProfile(current => ({ ...current, mascot_name: event.target.value }))} /></label>
          </div>
          <p className="account-joined">В библиотеке с {new Date(session.user.created_at).toLocaleDateString('ru-RU')}</p>
          <button className="primary-button" type="submit" disabled={savingProfile}>{savingProfile ? 'Сохраняем…' : 'Сохранить профиль →'}</button>
          <div className="account-password-box"><h3>Безопасность</h3><label>Новый пароль<input type="password" minLength={8} autoComplete="new-password" value={newPassword} onChange={event => setNewPassword(event.target.value)} placeholder="Не менее 8 символов" /></label><label>Повтори новый пароль<input type="password" minLength={8} autoComplete="new-password" value={repeatPassword} onChange={event => setRepeatPassword(event.target.value)} placeholder="Повтори пароль" /></label><button className="text-button" type="button" onClick={changePassword}>Изменить пароль</button></div>
        </form>}

        {tab === 'library' && <div className="account-library">
          <div className="account-add-book"><select value={newBookId} onChange={event => setNewBookId(event.target.value)}><option value="">Выбери книгу для своей полки</option>{books.filter(book => !library.some(item => item.book_id === book.id)).map(book => <option key={book.id} value={book.id}>{book.title} — {book.author}</option>)}</select><button className="primary-button" type="button" disabled={!newBookId} onClick={addBookToLibrary}>Добавить</button></div>
          <button className="text-button account-custom-book-toggle" type="button" onClick={() => setShowCustomBookForm(value => !value)}>{showCustomBookForm ? '− Скрыть форму' : '+ Добавить свою книгу, которой нет в каталоге'}</button>
          {showCustomBookForm && <form className="account-custom-book-form" onSubmit={createCustomBook}>
            <p>Эта книга будет видна только в твоей личной библиотеке и не появится в общем каталоге.</p>
            <label>Название книги *<input required maxLength={180} value={customBookForm.title} onChange={event => setCustomBookForm(current => ({ ...current, title: event.target.value }))} placeholder="Например, название книги" /></label>
            <label>Автор *<input required maxLength={160} value={customBookForm.author} onChange={event => setCustomBookForm(current => ({ ...current, author: event.target.value }))} placeholder="Имя автора" /></label>
            <div className="profile-settings-grid">
              <label>Жанр<input maxLength={80} value={customBookForm.category} onChange={event => setCustomBookForm(current => ({ ...current, category: event.target.value }))} placeholder="Например, фэнтези" /></label>
              <label>Количество страниц<input type="number" min="1" max="100000" value={customBookForm.page_count} onChange={event => setCustomBookForm(current => ({ ...current, page_count: event.target.value }))} placeholder="Например, 320" /></label>
              <label>Год издания<input type="number" min="1" max="3000" value={customBookForm.published_year} onChange={event => setCustomBookForm(current => ({ ...current, published_year: event.target.value }))} placeholder="Например, 2024" /></label>
              <label>Ссылка на обложку<input type="url" value={customBookForm.cover_url} onChange={event => setCustomBookForm(current => ({ ...current, cover_url: event.target.value }))} placeholder="https://…" /></label>
            </div>
            <label>Описание (необязательно)<textarea rows="3" maxLength={2000} value={customBookForm.description} onChange={event => setCustomBookForm(current => ({ ...current, description: event.target.value }))} placeholder="Коротко о книге…" /></label>
            <button className="primary-button" type="submit" disabled={customBookBusy}>{customBookBusy ? 'Добавляем…' : 'Добавить в мою библиотеку →'}</button>
          </form>}
          {listedBooks.length ? listedBooks.map(item => <article className="account-book-row" key={item.book_id}>
            <div className="account-book-cover">{item.book.cover_url ? <img src={item.book.cover_url} alt="" /> : <span>К</span>}</div>
            <div className="account-book-main"><strong>{item.book.title}</strong><small>{item.book.author}</small>{item.is_custom && <small className="account-book-custom-label">Твоя личная книга</small>}{(item.book.category || item.book.page_count || item.book.published_year) && <small>{[item.book.category, item.book.page_count ? item.book.page_count + ' стр.' : '', item.book.published_year || ''].filter(Boolean).join(' · ')}</small>}<select value={item.reading_status} onChange={event => updateBookStatus(item, event.target.value)}><option value="want_to_read">Хочу прочитать</option><option value="reading">Читаю сейчас</option><option value="read">Прочитано</option></select></div>
            <div className="account-book-actions"><button type="button" onClick={() => toggleBookFavorite(item)}>{item.is_favorite ? '♥' : '♡'}</button><button type="button" onClick={() => removeBook(item)} aria-label="Убрать книгу">×</button></div>
          </article>) : <p className="account-empty">Пока полка пуста. Добавь первую книгу из списка выше.</p>}
        </div>}

        {tab === 'favorites' && <div className="account-library">
          <h3>Любимые книги</h3>
          {listedBooks.filter(item => item.is_favorite).map(item => <article className="account-book-row" key={item.book_id}><div className="account-book-cover">{item.book.cover_url ? <img src={item.book.cover_url} alt="" /> : <span>К</span>}</div><div className="account-book-main"><strong>{item.book.title}</strong><small>{item.book.author}</small><span>{statusLabels[item.reading_status]}</span></div><button className="text-button" type="button" onClick={() => toggleBookFavorite(item)}>Убрать ♥</button></article>)}
          <h3>Любимые цитаты</h3>
          {favoriteQuotes.map(quote => <article className="account-quote-row" key={quote.id}><blockquote>«{quote.quote_text}»</blockquote><small>{booksById.get(quote.book_id)?.title || 'Книга'}</small><button className="text-button" type="button" onClick={() => removeFavoriteQuote(quote.id)}>Убрать из избранного</button></article>)}
          {!listedBooks.some(item => item.is_favorite) && !favoriteQuotes.length && <p className="account-empty">Здесь будут книги и цитаты, которые ты отметишь сердечком.</p>}
        </div>}

        {tab === 'points' && <div className="account-library">
          <div className="reader-gamification-summary"><article><span>✦</span><strong>{pointsBalance}</strong><small>баллов</small></article><article><span>🔥</span><strong>{visitStreak}</strong><small>дней подряд</small></article></div>
          <h3>Достижения</h3>
          <div className="reader-achievements">
            <article className={history.length >= 1 ? 'unlocked' : ''}><span>📖</span><strong>Первый шаг</strong><small>Пройди любой тест</small></article>
            <article className={history.length >= 10 ? 'unlocked' : ''}><span>🧠</span><strong>Знаток историй</strong><small>Пройди 10 тестов</small></article>
            <article className={listedBooks.filter(item => item.reading_status === 'read').length >= 5 ? 'unlocked' : ''}><span>🏅</span><strong>Книжный марафон</strong><small>Отметь 5 прочитанных книг</small></article>
            <article className={pointsBalance >= 100 ? 'unlocked' : ''}><span>✨</span><strong>Коллекционер</strong><small>Набери 100 баллов</small></article>
            <article className={visitStreak >= 7 ? 'unlocked' : ''}><span>🔥</span><strong>Неделя в библиотеке</strong><small>Заходи 7 дней подряд</small></article>
          </div>
          <h3>Рейтинг читателей</h3>
          {leaderboard.length ? <div className="reader-leaderboard">{leaderboard.map(item => <article key={item.rank_position}><strong>#{item.rank_position}</strong><span>{item.avatar_url ? <img src={item.avatar_url} alt="" /> : '📚'}</span><div><b>{item.display_name}</b><small>🔥 {item.current_streak} · {item.total_points} баллов</small></div></article>)}</div> : <p className="account-empty">Рейтинг появится, когда читатели начнут зарабатывать баллы.</p>}
          <h3>Как получить баллы</h3>
          <p className="account-lead">+10 — за тест подбора книги (один раз в день). +5 — за тест по каждой книге (один раз в день на книгу). +2 — за ежедневное посещение.</p>
          <h3>История баллов</h3>
          {pointsLedger.length ? pointsLedger.map(item => <article className="account-history-row" key={item.id}><strong>{item.amount > 0 ? '+' : ''}{item.amount} баллов</strong><small>{item.reason} · {new Date(item.created_at).toLocaleString('ru-RU')}</small></article>) : <p className="account-empty">История появится после первых действий.</p>}
          {isAdmin && <section className="account-admin-points">
            <h3>Пользователи сайта</h3>
            <p>Здесь видны только никнеймы и балансы. Почты других читателей не отображаются.</p>
            <input type="search" value={adminReaderSearch} onChange={event => setAdminReaderSearch(event.target.value)} placeholder="Найти по никнейму…" />
            <input type="number" min="-10000" max="10000" step="1" value={adminPointAmount} onChange={event => setAdminPointAmount(event.target.value)} placeholder="Баллы: например, 100 или -20" />
            <input maxLength="240" value={adminPointReason} onChange={event => setAdminPointReason(event.target.value)} placeholder="Причина начисления или списания" />
            <div className="admin-reader-list">
              {adminReaders.filter(reader => (reader.display_name || '').toLocaleLowerCase().includes(adminReaderSearch.trim().toLocaleLowerCase())).map(reader => <article className="admin-reader-row" key={reader.user_id}>
                <div className="admin-reader-identity">
                  {reader.avatar_url ? <img src={reader.avatar_url} alt="" /> : <span>📚</span>}
                  <div><strong>{reader.display_name}</strong><small>В библиотеке с {new Date(reader.joined_at).toLocaleDateString('ru-RU')} · {reader.total_points} баллов</small></div>
                </div>
                <form onSubmit={event => adjustReaderById(event, reader.user_id)}>
                  <button className="primary-button" type="submit" disabled={!Number.isInteger(Number(adminPointAmount)) || Number(adminPointAmount) === 0}>Применить</button>
                </form>
              </article>)}
              {!adminReaders.length && <p className="account-empty">Пользователи пока не загрузились или список пуст.</p>}
              {adminReaders.length > 0 && !adminReaders.some(reader => (reader.display_name || '').toLocaleLowerCase().includes(adminReaderSearch.trim().toLocaleLowerCase())) && <p className="account-empty">По этому нику никого не найдено.</p>}
            </div>
          </section>}
        </div>}

        {tab === 'history' && <div className="account-library">
          {history.length ? history.map(item => <article className="account-history-row" key={item.id}><strong>{item.quiz_type === 'book' ? 'Тест по книге' : 'Тест подбора книги'}</strong><small>{item.book_id ? booksById.get(item.book_id)?.title || 'Книга' : 'Подборка по интересам'} · {new Date(item.created_at).toLocaleString('ru-RU')}</small>{item.score !== null && <span>Результат: {item.score} из {item.total_questions}</span>}</article>) : <p className="account-empty">Здесь появятся результаты пройденных тестов.</p>}
          {reviews.length > 0 && <><h3>Мои отзывы</h3>{reviews.map(review => <article className="account-history-row" key={review.id}><strong>{booksById.get(review.book_id)?.title || 'Книга'} · {'★'.repeat(review.rating)}</strong><small>{review.status === 'approved' ? 'Опубликован' : review.status === 'pending' ? 'На проверке' : 'Отклонён'} · {new Date(review.created_at).toLocaleDateString('ru-RU')}</small><p>{review.review_text}</p></article>)}</>}
        </div>}

        {message && <p className="account-message" role="status">{message}</p>}
        <div className="account-footer"><button type="button" className="text-button" onClick={signOut}>Выйти из аккаунта</button><button type="button" className="text-button" onClick={onClose}>Закрыть</button></div>
      </section>
    </div>
  )
}
