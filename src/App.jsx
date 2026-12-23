import { useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import './App.css'
import ReaderAccount from './ReaderAccount.jsx'
import ChatPanel from './ChatPanel.jsx'

const supabaseUrl = 'https://tvtalbmybqneagxizbsg.supabase.co'
const supabaseAnonKey = 'sb_publishable_X5Hbs6ldVsI-yp6DYxBXvg_OBHTSQw_'
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null

const starterBooks = [
  { id: 'b1', title: 'Цветы для Элджернона', author: 'Дэниел Киз', category: 'Эмпатия', description: 'История, которая помогает по-новому взглянуть на людей, доброту и человеческое достоинство.', color: 'cover-blue' },
  { id: 'b2', title: 'Маленький принц', author: 'Антуан де Сент-Экзюпери', category: 'Эмпатия', description: 'Напоминает о дружбе, любви и том, что действительно важно в жизни.', color: 'cover-sand' },
  { id: 'b3', title: 'Атомные привычки', author: 'Джеймс Клир', category: 'Мотивация', description: 'Помогает понять, как маленькие действия постепенно меняют нашу жизнь.', color: 'cover-green' },
  { id: 'b4', title: 'Человек в поисках смысла', author: 'Виктор Франкл', category: 'Мотивация', description: 'Книга о внутренней силе, надежде и поиске смысла даже в трудные времена.', color: 'cover-brown' },
  { id: 'b5', title: 'Думай медленно… решай быстро', author: 'Даниэль Канеман', category: 'Мышление', description: 'Рассказывает о том, как мы принимаем решения и почему иногда ошибаемся.', color: 'cover-red' },
  { id: 'b6', title: '1984', author: 'Джордж Оруэлл', category: 'Мышление', description: 'Заставляет задуматься о свободе, обществе и ценности собственного мнения.', color: 'cover-dark' },
  { id: 'b7', title: 'Понедельник начинается в субботу', author: 'Аркадий и Борис Стругацкие', category: 'Фантастика', description: 'Ироничное путешествие в мир науки, открытий и необыкновенных событий.', color: 'cover-blue' },
  { id: 'b8', title: 'Марсианин', author: 'Энди Вейер', category: 'Фантастика', description: 'История находчивости, научного мышления и силы человеческого характера.', color: 'cover-red' },
  { id: 'b9', title: 'Гордость и предубеждение', author: 'Джейн Остин', category: 'Отношения', description: 'Роман о чувствах, первых впечатлениях и умении понимать другого человека.', color: 'cover-sand' },
  { id: 'b10', title: 'Тонкое искусство пофигизма', author: 'Марк Мэнсон', category: 'Саморазвитие', description: 'Помогает разобраться с приоритетами и ответственностью за собственный выбор.', color: 'cover-green' },
  { id: 'b11', title: 'Вино из одуванчиков', author: 'Рэй Брэдбери', category: 'Эмпатия', description: 'Тёплая история о взрослении, памяти и внимании к простым моментам жизни.', color: 'cover-brown' },
  { id: 'b12', title: 'Sapiens. Краткая история человечества', author: 'Юваль Ной Харари', category: 'Мышление', description: 'Большой взгляд на историю людей, общества и идей, которые нас объединяют.', color: 'cover-dark' },
]

const quiz = [
  { q: 'Что тебе сейчас хочется получить от книги?', a: [
    ['Идеи для проекта, карьеры или своего дела', ['Бизнес и маркетинг', 'Саморазвитие и мотивация']],
    ['Лучше понять себя и других людей', ['Психология и эмпатия', 'Классика и философия']],
    ['Разобраться, как устроен мир', ['История и научпоп', 'Классика и философия']],
    ['Пережить захватывающую историю', ['Фантастика и фэнтези', 'Современная проза']]
  ]},
  { q: 'Какой сюжет скорее заставит тебя открыть книгу?', a: [
    ['Сильные чувства, отношения и сложный выбор', ['Романтика', 'Классика и философия']],
    ['Тайна, расследование и неожиданные повороты', ['Детективы и триллеры', 'Современная проза']],
    ['Необычный мир, магия или космос', ['Фантастика и фэнтези']],
    ['Реальная жизнь и узнаваемые герои', ['Современная проза', 'Психология и эмпатия']]
  ]},
  { q: 'Какой результат чтения был бы особенно ценен?', a: [
    ['Понять, как продвигать идеи и находить аудиторию', ['Бизнес и маркетинг']],
    ['Найти силы изменить привычки и двигаться вперёд', ['Саморазвитие и мотивация']],
    ['Посмотреть на людей и отношения глубже', ['Психология и эмпатия', 'Романтика']],
    ['Узнать новые факты и расширить кругозор', ['История и научпоп', 'Классика и философия']]
  ]},
  { q: 'Какой темп повествования тебе ближе?', a: [
    ['Медленный, атмосферный, с глубокими мыслями', ['Классика и философия', 'Современная проза']],
    ['Динамичный, чтобы хотелось читать дальше', ['Детективы и триллеры', 'Фантастика и фэнтези']],
    ['Эмоциональный, с яркими отношениями', ['Романтика', 'Современная проза']],
    ['Практичный: меньше сюжета, больше полезных идей', ['Бизнес и маркетинг', 'Саморазвитие и мотивация']]
  ]},
  { q: 'Какая тема тебе интереснее всего?', a: [
    ['Бренды, реклама, продажи и поведение покупателей', ['Бизнес и маркетинг']],
    ['Мозг, эмоции, характер и общение', ['Психология и эмпатия']],
    ['История, общество, наука и открытия', ['История и научпоп']],
    ['Смысл жизни, мораль и сложные решения', ['Классика и философия']]
  ]},
  { q: 'Какую полку ты бы изучила первой?', a: [
    ['Современные хиты и книги, о которых говорят в BookTok', ['Романтика', 'Фантастика и фэнтези', 'Современная проза']],
    ['Большие романы и проверенная временем классика', ['Классика и философия', 'Романтика']],
    ['Мрачные загадки, психологические триллеры', ['Детективы и триллеры', 'Психология и эмпатия']],
    ['Нон-фикшн о деньгах, истории и технологиях', ['Бизнес и маркетинг', 'История и научпоп']]
  ]},
  { q: 'Что чаще всего заставляет тебя выбрать книгу?', a: [
    ['Хочу развить дело, навык или карьеру', ['Бизнес и маркетинг', 'Саморазвитие и мотивация']],
    ['Хочу почувствовать сильные эмоции', ['Романтика', 'Современная проза']],
    ['Хочу разгадать загадку или испытать напряжение', ['Детективы и триллеры']],
    ['Хочу отправиться туда, где невозможное становится возможным', ['Фантастика и фэнтези']]
  ]}
]

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('kp-theme') || 'light')
  const [showQuiz, setShowQuiz] = useState(false)
  const [showCatalog, setShowCatalog] = useState(false)
  const [selectedGenres, setSelectedGenres] = useState([])
  const [mascotChoice, setMascotChoice] = useState(() => localStorage.getItem('kp-mascot-choice') || 'auto')
  const [mascotName, setMascotName] = useState(() => localStorage.getItem('kp-mascot-name') || '')
  const [shelfPosition, setShelfPosition] = useState(() => { try { return JSON.parse(localStorage.getItem('kp-shelf-position') || 'null') } catch { return null } })
  const [shelfMinimized, setShelfMinimized] = useState(false)
  const [shelfVisible, setShelfVisible] = useState(false)
  const [mascotMessage, setMascotMessage] = useState('')
  const [cabinetOpen, setCabinetOpen] = useState(false)
  const [mascotSettingsOpen, setMascotSettingsOpen] = useState(false)
  const [draggingShelf, setDraggingShelf] = useState(false)
  const dragOffset = useRef({ x: 0, y: 0 })
  const [search, setSearch] = useState('')
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem('kp-favorites') || '[]'))
  const [showFavorites, setShowFavorites] = useState(false)
  const [books, setBooks] = useState(starterBooks)
  const [authors, setAuthors] = useState([])
  const [authorForm, setAuthorForm] = useState({ full_name: '', birth_date: '', death_date: '', country: '', biography: '', education: '', profession: '', notable_works: '', interesting_facts: '', photo_url: '' })
  const [editingAuthor, setEditingAuthor] = useState(null)
  const [selectedAuthorId, setSelectedAuthorId] = useState('')
  const [selectedAuthorIds, setSelectedAuthorIds] = useState([])
  const [bookAuthorLinks, setBookAuthorLinks] = useState([])
  const [selectedAuthor, setSelectedAuthor] = useState(null)
  const [selectedBook, setSelectedBook] = useState(null)
  const [showSynopsis, setShowSynopsis] = useState(false)
  const [showLongSynopsis, setShowLongSynopsis] = useState(false)
  const [quizAnswers, setQuizAnswers] = useState({})
  const [quizResult, setQuizResult] = useState('')
  const [quizCategories, setQuizCategories] = useState([])
  const [feedback, setFeedback] = useState({ name: '', email: '', message: '' })
  const [feedbackStatus, setFeedbackStatus] = useState('')
  const [adminOpen, setAdminOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [session, setSession] = useState(null)
  const [recoveryMode, setRecoveryMode] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [adminMessage, setAdminMessage] = useState('')
  const [editing, setEditing] = useState(null)
  const [adminBookSearch, setAdminBookSearch] = useState('')
  const [bookForm, setBookForm] = useState({ title: '', author: '', category: '', description: '', short_synopsis: '', long_synopsis: '', age_rating: '12+', reading_url: '', purchase_url: '', audiobook_url: '' })
  const [coverFile, setCoverFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState('')
  const [coverBusy, setCoverBusy] = useState(false)
  const [messages, setMessages] = useState([])
  const [bookReviews, setBookReviews] = useState([])
  const [reviewForm, setReviewForm] = useState({ rating: 5, reviewer_name: '', review_text: '' })
  const [reviewStatus, setReviewStatus] = useState('')
  const [reviewBusy, setReviewBusy] = useState(false)
  const [adminReviews, setAdminReviews] = useState([])
  const [bookQuotes, setBookQuotes] = useState([])
  const [adminQuotes, setAdminQuotes] = useState([])
  const [favoriteQuotes, setFavoriteQuotes] = useState(() => JSON.parse(localStorage.getItem('kp-favorite-quotes') || '[]'))
  const [quoteForm, setQuoteForm] = useState({ book_id: '', quote_text: '', page_reference: '' })
  const [quoteStatus, setQuoteStatus] = useState('')
  const [quoteBusy, setQuoteBusy] = useState(false)
  const [bookQuizQuestions, setBookQuizQuestions] = useState([])
  const [adminQuizQuestions, setAdminQuizQuestions] = useState([])
  const [quizForm, setQuizForm] = useState({ book_id: '', question_text: '', options_text: '', correct_option: '1', explanation: '' })
  const [editingQuizQuestion, setEditingQuizQuestion] = useState(null)
  const [quizQuestionStatus, setQuizQuestionStatus] = useState('')
  const [quizQuestionBusy, setQuizQuestionBusy] = useState(false)
  const [bookQuizAnswers, setBookQuizAnswers] = useState({})
  const [bookQuizSubmitted, setBookQuizSubmitted] = useState(false)

  useEffect(() => { setShowSynopsis(false); setShowLongSynopsis(false); setReviewStatus(''); setReviewForm({ rating: 5, reviewer_name: session?.user?.user_metadata?.full_name || session?.user?.email?.split('@')[0] || '', review_text: '' }) }, [selectedBook?.id])
  useEffect(() => {
    let active = true
    async function loadBookReviews() {
      if (!supabase || !selectedBook?.id) { setBookReviews([]); return }
      const { data, error } = await supabase.from('book_reviews').select('*').eq('book_id', selectedBook.id).order('created_at', { ascending: false })
      if (active && !error) setBookReviews(data || [])
    }
    loadBookReviews()
    return () => { active = false }
  }, [selectedBook?.id, session, isAdmin])
  useEffect(() => { localStorage.setItem('kp-theme', theme) }, [theme])
  useEffect(() => { localStorage.setItem('kp-mascot-choice', mascotChoice) }, [mascotChoice])
  useEffect(() => { localStorage.setItem('kp-mascot-name', mascotName) }, [mascotName])
  useEffect(() => { if (shelfPosition) localStorage.setItem('kp-shelf-position', JSON.stringify(shelfPosition)) }, [shelfPosition])
  useEffect(() => {
    const update = () => setShelfVisible(window.scrollY > 420)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  useEffect(() => { localStorage.setItem('kp-favorites', JSON.stringify(favorites)) }, [favorites])
  useEffect(() => {
    let active = true
    async function syncPersonalFavorites() {
      if (!supabase || !session?.user?.id) return
      const userId = session.user.id
      const { data: savedBooks, error: booksError } = await supabase.from('reader_library').select('book_id').eq('user_id', userId).eq('is_favorite', true)
      if (active && !booksError) {
        const merged = [...new Set([...favorites, ...(savedBooks || []).map(item => item.book_id)])]
        setFavorites(merged)
        const existingIds = new Set((savedBooks || []).map(item => item.book_id))
        const missing = favorites.filter(id => !existingIds.has(id))
        if (missing.length) {
          await supabase.from('reader_library').upsert(missing.map(book_id => ({ user_id: userId, book_id, reading_status: 'want_to_read', is_favorite: true })), { onConflict: 'user_id,book_id' })
        }
      }
      const { data: savedQuotes, error: quotesError } = await supabase.from('reader_favorite_quotes').select('quote_id').eq('user_id', userId)
      if (active && !quotesError) {
        const mergedQuotes = [...new Set([...favoriteQuotes, ...(savedQuotes || []).map(item => item.quote_id)])]
        setFavoriteQuotes(mergedQuotes)
        const existingQuoteIds = new Set((savedQuotes || []).map(item => item.quote_id))
        const missingQuotes = favoriteQuotes.filter(id => !existingQuoteIds.has(id))
        if (missingQuotes.length) {
          await supabase.from('reader_favorite_quotes').upsert(missingQuotes.map(quote_id => ({ user_id: userId, quote_id })), { onConflict: 'user_id,quote_id' })
        }
      }
    }
    syncPersonalFavorites()
    return () => { active = false }
  }, [session?.user?.id])
  useEffect(() => { localStorage.setItem('kp-favorite-quotes', JSON.stringify(favoriteQuotes)) }, [favoriteQuotes])
  useEffect(() => {
    setBookQuizAnswers({})
    setBookQuizSubmitted(false)
    let active = true
    async function loadBookQuiz() {
      if (!supabase || !selectedBook?.id) { setBookQuizQuestions([]); return }
      const { data, error } = await supabase.from('book_quiz_questions').select('*').eq('book_id', selectedBook.id).order('sort_order', { ascending: true }).order('created_at', { ascending: true })
      if (active && !error) setBookQuizQuestions(data || [])
    }
    loadBookQuiz()
    return () => { active = false }
  }, [selectedBook?.id])
  useEffect(() => {
    let active = true
    async function loadQuotes() {
      if (!supabase || !selectedBook?.id) { setBookQuotes([]); return }
      const { data, error } = await supabase.from('book_quotes').select('*').eq('book_id', selectedBook.id).order('created_at', { ascending: true })
      if (active && !error) setBookQuotes(data || [])
    }
    loadQuotes()
    return () => { active = false }
  }, [selectedBook?.id])
  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true)
        setAdminOpen(true)
        setAdminMessage('Придумай новый пароль для входа в панель администратора.')
      }
    })
    return () => listener.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!supabase) return
    supabase.from('books').select('*').order('created_at', { ascending: false }).then(({ data }) => {
      if (data?.length) setBooks(data)
    })
    supabase.from('authors').select('*').order('full_name', { ascending: true }).then(({ data, error }) => {
      if (!error) setAuthors(data || [])
    })
    supabase.from('book_authors').select('book_id, author_id, author_order').order('author_order', { ascending: true }).then(({ data, error }) => {
      if (!error) setBookAuthorLinks(data || [])
    })
  }, [session])
  useEffect(() => {
    let active = true
    async function checkAdmin() {
      if (!supabase || !session?.user) { setIsAdmin(false); return }
      const { data } = await supabase.from('admin_users').select('user_id').eq('user_id', session.user.id).maybeSingle()
      if (active) setIsAdmin(Boolean(data))
    }
    checkAdmin()
    return () => { active = false }
  }, [session])
  useEffect(() => {
    if (supabase && isAdmin) {
      supabase.from('feedback').select('*').order('created_at', { ascending: false }).then(({ data }) => setMessages(data || []))
      supabase.from('book_reviews').select('*').order('created_at', { ascending: false }).then(({ data, error }) => { if (!error) setAdminReviews(data || []) })
      supabase.from('book_quotes').select('*').order('created_at', { ascending: false }).then(({ data, error }) => { if (!error) setAdminQuotes(data || []) })
      supabase.from('book_quiz_questions').select('*').order('created_at', { ascending: false }).then(({ data, error }) => { if (!error) setAdminQuizQuestions(data || []) })
    } else { setAdminReviews([]); setAdminQuotes([]); setAdminQuizQuestions([]) }
  }, [isAdmin])

  const availableGenres = useMemo(() => [...new Set(books.map(book => book.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ru')), [books])
  const adminFilteredBooks = useMemo(() => {
    const query = adminBookSearch.trim().toLocaleLowerCase('ru')
    if (!query) return books
    return books.filter(book => `${book.title || ''} ${book.author || ''} ${book.category || ''}`.toLocaleLowerCase('ru').includes(query))
  }, [books, adminBookSearch])
  const filteredBooks = useMemo(() => books.filter(book => {
    const matchesSearch = `${book.title} ${book.author} ${book.category}`.toLowerCase().includes(search.toLowerCase())
    const matchesGenre = selectedGenres.length === 0 || selectedGenres.includes(book.category)
    return matchesSearch && matchesGenre && (!showFavorites || favorites.includes(book.id)) && (!quizResult || quizCategories.includes(book.category))
  }), [books, search, selectedGenres, showFavorites, favorites, quizResult])
  const selectedBookAuthors = selectedBook ? (() => {
    const linkedIds = bookAuthorLinks.filter(link => link.book_id === selectedBook.id).sort((a, b) => a.author_order - b.author_order).map(link => link.author_id)
    const linked = linkedIds.map(id => authors.find(author => author.id === id)).filter(Boolean)
    if (linked.length) return linked
    const legacy = authors.find(author => author.id === selectedBook.author_id) || authors.find(author => (author.full_name || '').trim().toLocaleLowerCase('ru') === (selectedBook.author || '').trim().toLocaleLowerCase('ru'))
    return legacy ? [legacy] : []
  })() : []
  const activeMascot = mascotChoice === 'auto' ? (theme === 'light' ? 'raven' : 'snake') : mascotChoice
  const mascotImage = activeMascot === 'raven' ? '/images/raven-guardian.webp' : '/images/snake-guardian.webp'
  const mascotDefaultName = activeMascot === 'raven' ? 'Ворон' : 'Змея'
  const mascotPhrases = activeMascot === 'raven'
    ? [
        'Кар-р… В этой библиотеке даже тишина умеет хранить секреты.',
        'Хм. Неплохой выбор. Я бы, конечно, выбрал книгу потолще — солиднее выглядит.',
        'Не всякая блестящая обложка скрывает сокровище. Поверь моему клюву.',
        'Опять за книгами? Что ж, у тебя определённо правильные привычки.',
        'Я ничего не подслушивал. Просто у меня отличный слух. Кар-р!',
        'Некоторые истории лучше читать в сумерках. Так атмосфернее.',
        'Если книга заставила задуматься — не спеши закрывать её. Пусть посидит с тобой.',
        'Могу составить компанию. Но предупреждаю: я иногда комментирую сюжет.',
        'О, знакомый взгляд человека, который ищет приключения между страницами.',
        'Мудрость, говорят, приходит с возрастом. Я предпочитаю считать, что с количеством прочитанных книг.',
        'Тс-с… Кажется, одна из этих книг давно ждёт именно тебя.',
        'Кар-р! Не бойся выбрать что-то необычное. Скука и так повсюду.'
      ]
    : [
        'Не торопись. Даже самая длинная дорога начинается с тихого шага.',
        'Мудрость не любит шума. Иногда достаточно просто внимательно прочитать.',
        'У каждой истории свой час. Возможно, сейчас настал час именно этой книги.',
        'Не ищи в книге только ответы. Иногда верный вопрос ценнее.',
        'Спокойствие — тоже сила. Особенно когда вокруг столько непрочитанных страниц.',
        'Пусть прочитанное немного побудет с тобой. Хорошим мыслям нужно время.',
        'Не каждая тайна должна быть раскрыта сразу. Некоторые стоит бережно хранить.',
        'Выбирай не ту историю, что громче зовёт, а ту, рядом с которой становится тихо внутри.',
        'Страница за страницей даже запутанная мысль обретает ясность.',
        'Знание можно найти в строках. Понимание приходит, когда позволяешь им отозваться в себе.',
        'Не сравнивай свой путь с чужим. У каждой книги — свой темп повествования.',
        'Иногда лучший совет — сделать паузу, вдохнуть и продолжить чтение.'
      ]
  function speakToMascot() { setMascotMessage(mascotPhrases[Math.floor(Math.random() * mascotPhrases.length)]) }
  function toggleGenre(genre) { setSelectedGenres(current => current.includes(genre) ? current.filter(item => item !== genre) : [...current, genre]) }
  function handleShelfPointerDown(event) {
    if (event.button !== 0) return
    const rect = event.currentTarget.closest('.mascot-shelf').getBoundingClientRect()
    dragOffset.current = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    event.currentTarget.setPointerCapture(event.pointerId)
    setDraggingShelf(true)
  }
  function handleShelfPointerMove(event) {
    if (!draggingShelf) return
    setShelfPosition({ x: Math.max(8, Math.min(window.innerWidth - 180, event.clientX - dragOffset.current.x)), y: Math.max(8, Math.min(window.innerHeight - 170, event.clientY - dragOffset.current.y)) })
  }
  function handleShelfPointerUp() { setDraggingShelf(false) }

  async function toggleFavorite(id) {
    const wasFavorite = favorites.includes(id)
    setFavorites(current => wasFavorite ? current.filter(item => item !== id) : [...current, id])
    if (session?.user && supabase) {
      const existing = await supabase.from('reader_library').select('id').eq('user_id', session.user.id).eq('book_id', id).maybeSingle()
      if (existing.data) {
        await supabase.from('reader_library').update({ is_favorite: !wasFavorite, updated_at: new Date().toISOString() }).eq('user_id', session.user.id).eq('book_id', id)
      } else if (!wasFavorite) {
        await supabase.from('reader_library').insert({ user_id: session.user.id, book_id: id, reading_status: 'want_to_read', is_favorite: true })
      }
    }
  }
  function chooseQuiz(index, categories) { setQuizAnswers(current => ({ ...current, [index]: categories })) }
  async function finishQuiz() {
    const scores = {}
    Object.values(quizAnswers).forEach(categories => {
      categories.forEach(category => { scores[category] = (scores[category] || 0) + 1 })
    })
    const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1])
    if (!ranked.length) return
    const bestScore = ranked[0][1]
    const matches = ranked.filter(([, score]) => score >= bestScore * 0.65).slice(0, 3).map(([category]) => category)
    setQuizCategories(matches)
    setQuizResult(matches[0] || '')
    if (session?.user && supabase) {
      await supabase.from('reader_quiz_history').insert({
        user_id: session.user.id,
        quiz_type: 'recommendation',
        result: { categories: matches, answers: quizAnswers }
      })
      await supabase.rpc('award_reader_activity', { p_action_type: 'recommendation_quiz', p_book_id: null })
    }
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
  }
  async function sendFeedback(event) {
    event.preventDefault()
    if (!supabase) { setFeedbackStatus('Форма пока не подключена. Нужно завершить настройку базы данных.'); return }
    const { error } = await supabase.from('feedback').insert({ name: feedback.name, email: feedback.email, message: feedback.message })
    setFeedbackStatus(error ? 'Не удалось отправить сообщение. Попробуй ещё раз.' : 'Спасибо! Сообщение отправлено владельцу сайта.')
    if (!error) setFeedback({ name: '', email: '', message: '' })
  }
  async function updatePassword(event) {
    event.preventDefault()
    if (newPassword.length < 8) { setAdminMessage('Пароль должен содержать не менее 8 символов.'); return }
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) { setAdminMessage('Не удалось изменить пароль: ' + error.message); return }
    await supabase.auth.signOut()
    setRecoveryMode(false)
    setNewPassword('')
    setAdminPassword('')
    setIsAdmin(false)
    setAdminMessage('Пароль изменён! Теперь войди с новым паролем.')
  }
  async function signIn(event) {
    event.preventDefault()
    if (!supabase) { setAdminMessage('Сначала подключим базу данных Supabase — инструкция будет в настройках проекта.'); return }
    const { error } = await supabase.auth.signInWithPassword({ email: adminEmail, password: adminPassword })
    setAdminMessage(error ? 'Не удалось войти. Проверь почту и пароль администратора.' : 'Вход выполнен, проверяем права администратора…')
  }
  function chooseCover(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const allowedImageTypes = ['image/png', 'image/jpeg', 'image/webp']
    if (!allowedImageTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
      setAdminMessage('Выбери PNG, JPG/JPEG или WebP размером не больше 5 МБ.')
      event.target.value = ''
      return
    }
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
    setAdminMessage('')
  }
  async function saveAuthor(event) {
    event.preventDefault()
    if (!supabase || !isAdmin) return
    const payload = { ...authorForm, birth_date: authorForm.birth_date || null, death_date: authorForm.death_date || null }
    const result = editingAuthor
      ? await supabase.from('authors').update(payload).eq('id', editingAuthor)
      : await supabase.from('authors').insert(payload)
    if (result.error) { setAdminMessage('Не удалось сохранить автора: ' + result.error.message); return }
    const { data, error } = await supabase.from('authors').select('*').order('full_name', { ascending: true })
    if (error) { setAdminMessage('Автор сохранён, но список не удалось обновить: ' + error.message); return }
    setAuthors(data || [])
    const savedAuthor = (data || []).find(author => author.full_name === authorForm.full_name.trim())
    if (savedAuthor) {
      await supabase.from('books').update({ author_id: savedAuthor.id }).eq('author', savedAuthor.full_name).is('author_id', null)
      const { data: updatedBooks } = await supabase.from('books').select('*').order('created_at', { ascending: false })
      if (updatedBooks) setBooks(updatedBooks)
    }
    setAuthorForm({ full_name: '', birth_date: '', death_date: '', country: '', biography: '', education: '', profession: '', notable_works: '', interesting_facts: '', photo_url: '' })
    setEditingAuthor(null)
    setAdminMessage('Автор сохранён. Книги с точно таким же именем автора автоматически связаны с его профилем.')
  }
  async function saveBook(event) {
    event.preventDefault()
    if (!supabase || !isAdmin || coverBusy) return
    setCoverBusy(true)
    const authorIds = selectedAuthorIds.length ? selectedAuthorIds : (selectedAuthorId ? [selectedAuthorId] : [])
    const payload = { title: bookForm.title, author: bookForm.author, author_id: authorIds[0] || null, category: bookForm.category, description: bookForm.description, short_synopsis: bookForm.short_synopsis, long_synopsis: bookForm.long_synopsis, age_rating: bookForm.age_rating, reading_url: bookForm.reading_url, purchase_url: bookForm.purchase_url, audiobook_url: bookForm.audiobook_url }
    let bookId = editing
    let result
    if (editing) {
      result = await supabase.from('books').update(payload).eq('id', editing)
    } else {
      result = await supabase.from('books').insert(payload).select('id').single()
      if (!result.error) bookId = result.data.id
    }
    if (result.error) {
      setAdminMessage('Не удалось сохранить книгу: ' + result.error.message)
      setCoverBusy(false)
      return
    }
    const { error: clearAuthorLinksError } = await supabase.from('book_authors').delete().eq('book_id', bookId)
    if (clearAuthorLinksError) {
      setAdminMessage('Книга сохранена, но не удалось обновить список авторов: ' + clearAuthorLinksError.message)
      setCoverBusy(false)
      return
    }
    if (authorIds.length) {
      const links = authorIds.map((authorId, index) => ({ book_id: bookId, author_id: authorId, author_order: index + 1 }))
      const { error: linkError } = await supabase.from('book_authors').insert(links)
      if (linkError) {
        setAdminMessage('Книга сохранена, но связи авторов не обновились: ' + linkError.message)
        setCoverBusy(false)
        return
      }
    }
    if (coverFile) {
      const safeName = coverFile.name.replace(/[^a-zA-Z0-9._-]/g, '-')
      const storagePath = bookId + '/' + Date.now() + '-' + safeName
      const uploaded = await supabase.storage.from('book-covers').upload(storagePath, coverFile, { contentType: coverFile.type, upsert: false })
      if (uploaded.error) {
        setAdminMessage('Книга сохранена, но обложку загрузить не удалось: ' + uploaded.error.message)
        setCoverBusy(false)
        const { data } = await supabase.from('books').select('*').order('created_at', { ascending: false })
        setBooks(data || [])
        return
      }
      const publicUrl = supabase.storage.from('book-covers').getPublicUrl(storagePath).data.publicUrl
      const coverUpdate = await supabase.from('books').update({ cover_url: publicUrl }).eq('id', bookId)
      if (coverUpdate.error) {
        setAdminMessage('Файл загружен, но ссылку на обложку сохранить не удалось: ' + coverUpdate.error.message)
        setCoverBusy(false)
        return
      }
    }
    const { data } = await supabase.from('books').select('*').order('created_at', { ascending: false })
    setBooks(data || [])
    const { data: refreshedLinks } = await supabase.from('book_authors').select('book_id, author_id, author_order').order('author_order', { ascending: true })
    if (refreshedLinks) setBookAuthorLinks(refreshedLinks)
    setBookForm({ title: '', author: '', category: '', description: '', short_synopsis: '', long_synopsis: '', age_rating: '12+', reading_url: '', purchase_url: '', audiobook_url: '' })
    setEditing(null)
    setSelectedAuthorId('')
    setSelectedAuthorIds([])
    setCoverFile(null)
    setCoverPreview('')
    setCoverBusy(false)
    setAdminMessage('Книга сохранена.')
  }
  async function submitBookReview(event) {
    event.preventDefault()
    if (!supabase || !session?.user || !selectedBook?.id || reviewBusy) return
    setReviewBusy(true)
    setReviewStatus('')
    const payload = {
      book_id: selectedBook.id,
      user_id: session.user.id,
      reviewer_name: reviewForm.reviewer_name.trim() || session.user.email?.split('@')[0] || 'Читатель',
      rating: Number(reviewForm.rating),
      review_text: reviewForm.review_text.trim(),
      status: 'pending'
    }
    const { error } = await supabase.from('book_reviews').insert(payload)
    if (error) {
      setReviewStatus(error.code === '23505' ? 'Ты уже оставлял(а) оценку этой книге. Управление своим отзывом появится в личном кабинете.' : 'Не удалось отправить отзыв: ' + error.message)
    } else {
      setReviewStatus('Спасибо! Отзыв отправлен на проверку модератору.')
      setReviewForm(current => ({ ...current, review_text: '' }))
      const { data } = await supabase.from('book_reviews').select('*').eq('book_id', selectedBook.id).order('created_at', { ascending: false })
      setBookReviews(data || [])
      if (isAdmin) {
        const { data: allReviews } = await supabase.from('book_reviews').select('*').order('created_at', { ascending: false })
        setAdminReviews(allReviews || [])
      }
    }
    setReviewBusy(false)
  }
  async function moderateBookReview(reviewId, status) {
    if (!supabase || !isAdmin) return
    const { error } = await supabase.from('book_reviews').update({ status }).eq('id', reviewId)
    if (error) {
      setAdminMessage('Не удалось изменить статус отзыва: ' + error.message)
      return
    }
    const { data } = await supabase.from('book_reviews').select('*').order('created_at', { ascending: false })
    setAdminReviews(data || [])
    if (selectedBook?.id) {
      const { data: currentReviews } = await supabase.from('book_reviews').select('*').eq('book_id', selectedBook.id).order('created_at', { ascending: false })
      setBookReviews(currentReviews || [])
    }
  }
  async function deleteOwnBookReview(reviewId) {
    if (!supabase || !session?.user) return
    const { error } = await supabase.from('book_reviews').delete().eq('id', reviewId).eq('user_id', session.user.id)
    if (error) {
      setReviewStatus('Не удалось удалить отзыв: ' + error.message)
      return
    }
    const { data } = await supabase.from('book_reviews').select('*').eq('book_id', selectedBook.id).order('created_at', { ascending: false })
    setBookReviews(data || [])
    setReviewStatus('Твой отзыв удалён.')
  }
  async function addBookQuote(event) {
    event.preventDefault()
    if (!supabase || !isAdmin || quoteBusy) return
    if (!quoteForm.book_id || !quoteForm.quote_text.trim()) { setQuoteStatus('Выбери книгу и добавь текст цитаты.'); return }
    setQuoteBusy(true)
    setQuoteStatus('')
    const { error } = await supabase.from('book_quotes').insert({ book_id: quoteForm.book_id, quote_text: quoteForm.quote_text.trim(), page_reference: quoteForm.page_reference.trim() || null, created_by: session?.user?.id || null })
    if (error) setQuoteStatus('Не удалось сохранить цитату: ' + error.message)
    else {
      setQuoteStatus('Цитата добавлена в карточку книги.')
      setQuoteForm(current => ({ ...current, quote_text: '', page_reference: '' }))
      const { data } = await supabase.from('book_quotes').select('*').order('created_at', { ascending: false })
      setAdminQuotes(data || [])
      if (selectedBook?.id === quoteForm.book_id) {
        const { data: currentQuotes } = await supabase.from('book_quotes').select('*').eq('book_id', selectedBook.id).order('created_at', { ascending: true })
        setBookQuotes(currentQuotes || [])
      }
    }
    setQuoteBusy(false)
  }
  async function deleteBookQuote(quoteId) {
    if (!supabase || !isAdmin) return
    const { error } = await supabase.from('book_quotes').delete().eq('id', quoteId)
    if (error) { setQuoteStatus('Не удалось удалить цитату: ' + error.message); return }
    setAdminQuotes(current => current.filter(quote => quote.id !== quoteId))
    setBookQuotes(current => current.filter(quote => quote.id !== quoteId))
  }
  async function saveBookQuizQuestion(event) {
    event.preventDefault()
    if (!supabase || !isAdmin || quizQuestionBusy) return
    const options = quizForm.options_text.split('\n').map(option => option.trim()).filter(Boolean)
    if (!quizForm.book_id || !quizForm.question_text.trim() || options.length < 2 || options.length > 6) {
      setQuizQuestionStatus('Выбери книгу, напиши вопрос и добавь от 2 до 6 вариантов ответа — каждый с новой строки.')
      return
    }
    const correctOption = Number(quizForm.correct_option) - 1
    if (!Number.isInteger(correctOption) || correctOption < 0 || correctOption >= options.length) {
      setQuizQuestionStatus('Номер правильного ответа должен совпадать с одним из вариантов.')
      return
    }
    setQuizQuestionBusy(true)
    setQuizQuestionStatus('')
    const payload = { book_id: quizForm.book_id, question_text: quizForm.question_text.trim(), options, correct_option: correctOption, explanation: quizForm.explanation.trim(), sort_order: editingQuizQuestion ? (adminQuizQuestions.find(item => item.id === editingQuizQuestion)?.sort_order || 0) : (Math.max(0, ...adminQuizQuestions.filter(item => item.book_id === quizForm.book_id).map(item => Number(item.sort_order) || 0)) + 1) }
    const result = editingQuizQuestion ? await supabase.from('book_quiz_questions').update(payload).eq('id', editingQuizQuestion) : await supabase.from('book_quiz_questions').insert(payload)
    if (result.error) setQuizQuestionStatus('Не удалось сохранить вопрос: ' + result.error.message)
    else {
      setQuizQuestionStatus(editingQuizQuestion ? 'Вопрос обновлён.' : 'Вопрос добавлен в тест книги.')
      setQuizForm(current => ({ ...current, question_text: '', options_text: '', correct_option: '1', explanation: '' }))
      setEditingQuizQuestion(null)
      const { data } = await supabase.from('book_quiz_questions').select('*').order('created_at', { ascending: false })
      setAdminQuizQuestions(data || [])
      if (selectedBook?.id === payload.book_id) {
        const { data: currentQuestions } = await supabase.from('book_quiz_questions').select('*').eq('book_id', selectedBook.id).order('sort_order', { ascending: true }).order('created_at', { ascending: true })
        setBookQuizQuestions(currentQuestions || [])
        setBookQuizAnswers({})
        setBookQuizSubmitted(false)
      }
    }
    setQuizQuestionBusy(false)
  }
  function editBookQuizQuestion(question) {
    setEditingQuizQuestion(question.id)
    setQuizForm({ book_id: question.book_id, question_text: question.question_text, options_text: (question.options || []).join('\n'), correct_option: String(Number(question.correct_option) + 1), explanation: question.explanation || '' })
    setQuizQuestionStatus('')
    requestAnimationFrame(() => document.getElementById('admin-quiz-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  async function deleteBookQuizQuestion(questionId) {
    if (!supabase || !isAdmin) return
    const { error } = await supabase.from('book_quiz_questions').delete().eq('id', questionId)
    if (error) { setQuizQuestionStatus('Не удалось удалить вопрос: ' + error.message); return }
    setAdminQuizQuestions(current => current.filter(question => question.id !== questionId))
    setBookQuizQuestions(current => current.filter(question => question.id !== questionId))
  }
  async function toggleFavoriteQuote(quoteId) {
    const wasSaved = favoriteQuotes.includes(quoteId)
    setFavoriteQuotes(current => wasSaved ? current.filter(id => id !== quoteId) : [...current, quoteId])
    if (session?.user && supabase) {
      if (wasSaved) {
        await supabase.from('reader_favorite_quotes').delete().eq('user_id', session.user.id).eq('quote_id', quoteId)
      } else {
        await supabase.from('reader_favorite_quotes').upsert({ user_id: session.user.id, quote_id: quoteId }, { onConflict: 'user_id,quote_id' })
      }
    }
  }

  async function submitBookQuiz() {
    if (bookQuizSubmitted || !selectedBook?.id) return
    const score = bookQuizQuestions.filter(question => Number(bookQuizAnswers[question.id]) === Number(question.correct_option)).length
    setBookQuizSubmitted(true)
    if (session?.user && supabase) {
      await supabase.from('reader_quiz_history').insert({
        user_id: session.user.id,
        quiz_type: 'book',
        book_id: selectedBook.id,
        score,
        total_questions: bookQuizQuestions.length,
        result: { answers: bookQuizAnswers }
      })
      await supabase.rpc('award_reader_activity', { p_action_type: 'book_quiz', p_book_id: selectedBook.id })
    }
  }
  async function deleteBook(id) {
    if (!supabase || !isAdmin || !window.confirm('Удалить эту книгу?')) return
    const { error } = await supabase.from('books').delete().eq('id', id)
    if (!error) setBooks(current => current.filter(book => book.id !== id))
  }
  async function signOut() { await supabase?.auth.signOut(); setIsAdmin(false); setAdminMessage('Вы вышли из панели администратора.') }

  return (
    <div className={`site ${theme}`}>
      <header className="header">
        <a className="brand" href="#home"><span className="brand-icon">К</span><span>книга — твой путеводитель</span></a>
        <nav className="navigation"><a href="#home">Главная</a><a href="#quiz">Подбор книги</a><a href="#catalog">Каталог</a><a href="#about">О проекте</a><a href="#feedback">Обратная связь</a></nav>
        <div className="header-actions"><button className="theme-button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? '☾ Тёмная' : '☀ Светлая'}</button><button className="chat-link" onClick={() => setChatOpen(true)}>✉ Чат</button><button className="account-link" onClick={() => setAccountOpen(true)}>{session?.user ? 'Мой профиль' : 'Войти'}</button><button className="admin-link" onClick={() => setAdminOpen(true)}>Администратор</button></div>
      </header>
      <main>
        <section className="hero-section" id="home">
          <img className="hero-guardian" src={theme === "light" ? "/images/raven-guardian.webp" : "/images/snake-guardian.webp"} alt={theme === "light" ? "Ворон — хранитель светлой библиотеки" : "Светлая змея — хранитель тёмной библиотеки"} />
          <div className="hero-content"><div className="eyebrow">✦ ПРОСТРАНСТВО ДЛЯ ЛЮБИТЕЛЕЙ ЧТЕНИЯ</div><h1>Каждая книга —<br /><span>новый путь.</span></h1><p className="hero-description">Книги помогают нам лучше понимать себя, открывать новые горизонты и находить ответы на важные вопросы. Найди историю, которая станет твоим путеводителем.</p><div className="hero-actions"><a className="primary-button" href="#quiz">Подобрать книгу <span>→</span></a><a className="secondary-button" href="#about">Узнать о проекте</a></div><div className="hero-note">✧ Читай. Чувствуй. Открывай новое.</div></div>
          <div className="hero-art"><div className="art-circle" /><div className="floating-note note-one">истории</div><div className="floating-note note-two">вдохновение</div><div className="big-book"><div className="book-top">ТВОЯ ИСТОРИЯ</div><div className="book-star">✳</div><div className="book-title">Мир<br />между<br />строк</div><div className="book-bottom">КНИГА — ТВОЙ ПУТЕВОДИТЕЛЬ</div></div><div className="art-sparkle sparkle-one">✦</div><div className="art-sparkle sparkle-two">✧</div></div>
        </section>
        <section className="benefits"><div><span>✧</span><strong>Новые знания</strong><small>Открывай неизведанное</small></div><div><span>♡</span><strong>Понимание себя</strong><small>Лучше узнавай себя</small></div><div><span>⌁</span><strong>Вдохновение</strong><small>Находи новые идеи</small></div></section>
        <section className="quiz-section" id="quiz"><div className="eyebrow">НАЧНИ С НЕБОЛЬШОГО ТЕСТА</div><button className="quiz-toggle" onClick={() => setShowQuiz(value => !value)} aria-expanded={showQuiz}><span><h2>Какая книга тебе сейчас нужна?</h2><p className="quiz-intro">Ответь на пять коротких вопросов — и мы подберём направление для чтения.</p></span><span className="quiz-toggle-mark">{showQuiz ? "−" : "+"}</span></button>{showQuiz && <><div className="quiz-list">{quiz.map((item, index) => <div className="quiz-question" key={item.q}><h3>{index + 1}. {item.q}</h3><div className="quiz-options">{item.a.map(([label, category]) => <button key={label} className={quizAnswers[index]?.join('|') === category.join('|') ? 'quiz-option chosen' : 'quiz-option'} onClick={() => chooseQuiz(index, category)}>{label}</button>)}</div></div>)}</div><div className="quiz-actions"><button className="primary-button quiz-submit" disabled={Object.keys(quizAnswers).length !== quiz.length} onClick={finishQuiz}>Показать мои книги →</button>{quizResult && <button className="text-button" onClick={() => { setQuizResult(''); setQuizCategories([]); setQuizAnswers({}) }}>Пройти заново</button>}</div>{quizResult && <p className="quiz-result">Тебе могут подойти направления: <strong>{quizCategories.join(', ')}</strong>. Мы подобрали книги по совокупности твоих ответов.</p>}</>}</section>
        <section className="catalog-section" id="catalog"><button type="button" className="catalog-toggle" onClick={() => setShowCatalog(value => !value)} aria-expanded={showCatalog}><span><span className="eyebrow">ТВОЯ СЛЕДУЮЩАЯ ИСТОРИЯ</span><strong>Книжная полка</strong><small>{books.length} книг в подборке · {showCatalog ? 'нажми, чтобы свернуть' : 'нажми, чтобы открыть все книги'}</small></span><span className="catalog-toggle-mark">{showCatalog ? '−' : '+'}</span></button>{showCatalog && <><div className="catalog-tools"><input className="search-input" placeholder="⌕  Найти книгу или автора..." value={search} onChange={e => setSearch(e.target.value)} /><button className={showFavorites ? 'filter-button active' : 'filter-button'} onClick={() => setShowFavorites(!showFavorites)}>♡ Избранное: {favorites.length}</button>{quizResult && <button className="filter-button" onClick={() => setQuizResult('')}>Сбросить тест ×</button>}</div><div className="genre-filters" aria-label="Фильтр по жанрам"><button className={selectedGenres.length === 0 ? "genre-chip active" : "genre-chip"} onClick={() => setSelectedGenres([])}>Все жанры</button>{availableGenres.map(genre => <button key={genre} className={selectedGenres.includes(genre) ? "genre-chip active" : "genre-chip"} onClick={() => toggleGenre(genre)}>{genre}</button>)}</div><div className="book-grid">{filteredBooks.map(book => <article className="book-card" key={book.id} role="button" tabIndex={0} onClick={() => setSelectedBook(book)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelectedBook(book) } }}>{book.cover_url ? <img className="book-cover uploaded-cover" src={book.cover_url} alt={'Обложка книги «' + book.title + '»'} /> : <div className={`book-cover ${book.color || 'cover-blue'}`}><span className="cover-symbol">✦</span><span className="cover-category">{book.category}</span><span className="cover-name">{book.title}</span><span className="cover-author">{book.author}</span></div>}<div className="book-info"><div className="book-category">{book.category}</div><h3>{book.title}</h3><p className="book-author">{book.author}</p><button className={favorites.includes(book.id) ? 'favorite-button selected' : 'favorite-button'} onClick={e => { e.stopPropagation(); toggleFavorite(book.id) }}>{favorites.includes(book.id) ? '♥ В избранном' : '♡ В избранное'}</button></div></article>)}{filteredBooks.length === 0 && <p className="empty-message">Ничего не найдено. Измени поиск или фильтр.</p>}</div></>}</section>
        <section className="about-section" id="about"><div className="about-decoration">❝</div><div className="eyebrow">НЕ ПРОСТО ЧТЕНИЕ</div><h2>Книга может стать<br /><span>твоим путеводителем.</span></h2><p>Этот проект создан, чтобы показать: книги — не просто страницы с текстом. Это возможность увидеть мир глазами другого человека, найти вдохновение и открыть в себе что-то новое.</p><div className="author-card"><div className="author-monogram">МЗ</div><div className="author-caption">ВЛАДЕЛЕЦ САЙТА</div><h3>Захарова Маргарита Максимовна</h3><p>Омский филиал РАНХиГС · группа ЭО-261</p><span>Индивидуальный исследовательский проект · 2026</span></div><div className="author-card"><div className="author-monogram">АС</div><div className="author-caption">ОТДЕЛЬНАЯ БЛАГОДАРНОСТЬ</div><h3>Симоновой Анне Сергеевне</h3><p>За креативный вклад в развитие проекта.</p></div></section>
        <section className="feedback-section" id="feedback"><div><div className="eyebrow">ДАВАЙ СОЗДАВАТЬ ПОДБОРКУ ВМЕСТЕ</div><h2>Какую книгу добавить?</h2><p>Предложи книгу или оставь отзыв — сообщение попадёт владельцу сайта.</p></div><form className="feedback-form" onSubmit={sendFeedback}><input required placeholder="Твоё имя" value={feedback.name} onChange={e => setFeedback({ ...feedback, name: e.target.value })} /><input type="email" placeholder="Электронная почта (необязательно)" value={feedback.email} onChange={e => setFeedback({ ...feedback, email: e.target.value })} /><textarea required rows="4" placeholder="Твоё сообщение..." value={feedback.message} onChange={e => setFeedback({ ...feedback, message: e.target.value })} /><button className="primary-button" type="submit">Отправить сообщение →</button>{feedbackStatus && <p className="form-status">{feedbackStatus}</p>}</form></section>
      </main>
      {shelfVisible && !cabinetOpen && <aside className={`mascot-shelf-wrap ${shelfMinimized ? 'minimized' : ''}`} style={shelfPosition ? { left: shelfPosition.x, top: shelfPosition.y, right: 'auto', bottom: 'auto' } : undefined}>
        <div className="mascot-shelf">
          <div className="mascot-shelf-handle" onPointerDown={handleShelfPointerDown} onPointerMove={handleShelfPointerMove} onPointerUp={handleShelfPointerUp} onPointerCancel={handleShelfPointerUp} title="Перетащи полочку">⠿ ПЕРЕМЕСТИТЬ</div>
          <div className="mascot-shelf-actions"><button onClick={() => setMascotSettingsOpen(value => !value)} aria-label="Настройки">⚙</button><button onClick={() => setShelfMinimized(true)} aria-label="Свернуть">−</button></div>
          {!shelfMinimized && <><button className="mascot-shelf-character" onClick={speakToMascot} onDoubleClick={() => { setCabinetOpen(true); setMascotMessage('') }} aria-label="Нажми для фразы, дважды — для кабинета"><img src={mascotImage} alt={mascotDefaultName}/><span>{mascotName.trim() || mascotDefaultName}</span></button><div className="mascot-shelf-books"><span className="shelf-book-stack shelf-book-stack-left"><i/><i/><i/></span><span className="shelf-book-stack shelf-book-stack-right"><i/><i/></span></div><div className="mascot-shelf-plank"/></>}
          {mascotMessage && !shelfMinimized && <div className="mascot-speech">{mascotMessage}</div>}
          {mascotSettingsOpen && <div className="mascot-settings"><strong>Твой хранитель</strong><select value={mascotChoice} onChange={e => setMascotChoice(e.target.value)}><option value="auto">По теме сайта</option><option value="raven">Ворон</option><option value="snake">Змея</option></select><input value={mascotName} onChange={e => setMascotName(e.target.value)} placeholder="Имя хранителя"/><button onClick={() => setMascotSettingsOpen(false)}>Готово</button></div>}
        </div>
      </aside>}
      {shelfVisible && shelfMinimized && !cabinetOpen && <button className="mascot-shelf-restore" onClick={() => setShelfMinimized(false)}>✦ Вернуть хранителя</button>}
      {cabinetOpen && <div className="guardian-cabinet-backdrop" onClick={() => setCabinetOpen(false)}><section className="guardian-cabinet" role="dialog" aria-modal="true" aria-label="Кабинет хранителя" onClick={e => e.stopPropagation()}>
        <button className="guardian-cabinet-close" onClick={() => setCabinetOpen(false)}>×</button><div className="guardian-cabinet-eyebrow">ЛИЧНОЕ ПРОСТРАНСТВО ХРАНИТЕЛЯ</div><h2>Кабинет {mascotName.trim() || mascotDefaultName}</h2>
        <div className="guardian-cabinet-scene"><div className="cabinet-book-stack"><span/><span/><span/></div><img src={mascotImage} alt={mascotDefaultName}/><div className="cabinet-desk"><span>✒</span><span>✧</span><span>📖</span></div></div>
        <div className="guardian-cabinet-intro"><h3>{activeMascot === 'raven' ? 'Рад тебя видеть!' : 'Добро пожаловать.'}</h3><p>{activeMascot === 'raven' ? 'Здесь мы будем искать самые любопытные истории и обсуждать прочитанное.' : 'Устраивайся поудобнее. Здесь можно будет искать книги и разгадывать их тайны.'}</p><p className="cabinet-coming-soon">Скоро здесь появится личное общение с ИИ-хранителем и умные книжные рекомендации.</p></div>
        <div className="guardian-cabinet-chat"><input disabled placeholder="Здесь скоро можно будет написать хранителю…"/><button disabled>Отправить</button></div>
      </section></div>}
      {selectedAuthor && <div className="book-detail-backdrop author-detail-backdrop" onClick={() => setSelectedAuthor(null)}><section className="book-detail-modal author-detail-modal" role="dialog" aria-modal="true" aria-label={'Автор ' + selectedAuthor.full_name} onClick={e => e.stopPropagation()}><button className="book-detail-close" onClick={() => setSelectedAuthor(null)} aria-label="Закрыть">×</button><div className="author-detail-layout">{selectedAuthor.photo_url && <img src={selectedAuthor.photo_url} alt={selectedAuthor.full_name} />}<div><div className="eyebrow">ЭНЦИКЛОПЕДИЯ АВТОРОВ</div><h2>{selectedAuthor.full_name}</h2>{selectedAuthor.isPlaceholder ? <div className="author-profile-empty"><p>Профиль этого автора пока не добавлен в энциклопедию.</p><p>Администратор может создать его в панели управления — после этого здесь появятся биография, даты жизни, фотография и другие книги автора.</p></div> : <><p className="author-detail-meta">{[selectedAuthor.birth_date, selectedAuthor.death_date ? '† ' + selectedAuthor.death_date : '', selectedAuthor.country].filter(Boolean).join(' · ')}</p>{selectedAuthor.education && <p><strong>Образование:</strong> {selectedAuthor.education}</p>}{selectedAuthor.profession && <p><strong>Профессия:</strong> {selectedAuthor.profession}</p>}{selectedAuthor.biography && <div><h3>Биография</h3><p>{selectedAuthor.biography}</p></div>}{selectedAuthor.notable_works && <div><h3>Известные произведения</h3><p>{selectedAuthor.notable_works}</p></div>}{selectedAuthor.interesting_facts && <div><h3>Интересные факты</h3><p>{selectedAuthor.interesting_facts}</p></div>}<h3>Книги автора в библиотеке</h3><div className="author-book-links">{books.filter(book => (selectedAuthor.id && (book.author_id === selectedAuthor.id || bookAuthorLinks.some(link => link.book_id === book.id && link.author_id === selectedAuthor.id))) || (book.author || '').split(/\s*,\s*/).some(name => name.trim().toLocaleLowerCase('ru') === (selectedAuthor.full_name || '').trim().toLocaleLowerCase('ru'))).map(book => <button key={book.id} type="button" onClick={() => { setSelectedAuthor(null); setSelectedBook(book) }}>{book.title}</button>)}</div></>}</div></div></section></div>}
      {selectedBook && <div className="book-detail-backdrop" onClick={() => setSelectedBook(null)}>
        <section className="book-detail-modal" role="dialog" aria-modal="true" aria-label={"Книга «" + selectedBook.title + "»"} onClick={e => e.stopPropagation()}>
          <button className="book-detail-close" onClick={() => { setSelectedBook(null); setShowSynopsis(false) }} aria-label="Закрыть">×</button>
          <div className="book-detail-layout">
            <div className="book-detail-art">{selectedBook.cover_url ? <img src={selectedBook.cover_url} alt={"Обложка книги «" + selectedBook.title + "»"} /> : <div className={"book-cover " + (selectedBook.color || "cover-blue")}><span className="cover-symbol">✦</span><span className="cover-category">{selectedBook.category}</span><span className="cover-name">{selectedBook.title}</span><span className="cover-author">{selectedBook.author}</span></div>}</div>
            <div className="book-detail-content">
              <div className="eyebrow">СТРАНИЦА КНИГИ</div><div className="book-category">{selectedBook.category}</div>
              <h2>{selectedBook.title}</h2><section className="book-author-profile"><small>ОБ АВТОРАХ</small><div className="book-authors-list">{(selectedBookAuthors.length ? selectedBookAuthors : (selectedBook.author || '').split(/\s*,\s*/).filter(Boolean).map(name => ({ id: null, full_name: name, isPlaceholder: true }))).map(author => <article className="book-author-item" key={author.id || author.full_name}>{author.photo_url && <img src={author.photo_url} alt={author.full_name} />}<div><button type="button" onClick={() => setSelectedAuthor(author.id ? author : { id: null, full_name: author.full_name, isPlaceholder: true })}>{author.full_name} ↗</button>{author.biography && <p>{author.biography}</p>}<button type="button" className="text-button" onClick={() => setSelectedAuthor(author.id ? author : { id: null, full_name: author.full_name, isPlaceholder: true })}>Подробнее об авторе →</button></div></article>)}</div></section>
              <div className="book-detail-description"><h3>О книге</h3><p>{selectedBook.description || "Описание этой книги пока не добавлено."}</p></div>{selectedBook.short_synopsis?.trim() && <div className="book-detail-synopsis"><button type="button" className="synopsis-toggle" aria-expanded={showSynopsis} onClick={() => setShowSynopsis(value => !value)}><span><strong>Краткое содержание</strong><small>Без спойлеров</small></span><span className="synopsis-toggle-icon">{showSynopsis ? '−' : '+'}</span></button>{showSynopsis && <div className="synopsis-content"><p>{selectedBook.short_synopsis}</p></div>}</div>}{selectedBook.long_synopsis?.trim() && <div className="book-detail-synopsis long-synopsis"><button type="button" className="synopsis-toggle" aria-expanded={showLongSynopsis} onClick={() => setShowLongSynopsis(value => !value)}><span><strong>Подробный пересказ</strong><small>Полный сюжет, включая развязку</small></span><span className="synopsis-toggle-icon">{showLongSynopsis ? '−' : '+'}</span></button>{showLongSynopsis && <div className="synopsis-content long-synopsis-content"><p>{selectedBook.long_synopsis}</p></div>}</div>}
              {selectedBook.age_rating && <div className="book-age-rating"><span>{selectedBook.age_rating}</span><small>Возрастная рекомендация</small></div>}{(selectedBook.pages || selectedBook.year || selectedBook.reading_time) && <div className="book-detail-facts">{selectedBook.pages && <span><strong>Страниц:</strong> {selectedBook.pages}</span>}{selectedBook.year && <span><strong>Год:</strong> {selectedBook.year}</span>}{selectedBook.reading_time && <span><strong>Время чтения:</strong> {selectedBook.reading_time}</span>}</div>}
              {selectedBook.interesting_facts && <div className="book-detail-description"><h3>Интересные факты</h3><p>{selectedBook.interesting_facts}</p></div>}
              <div className="book-resource-links">{selectedBook.reading_url && <a className="primary-button" href={selectedBook.reading_url} target="_blank" rel="noreferrer">Найти электронную версию ↗</a>}{selectedBook.purchase_url && <a className="secondary-button" href={selectedBook.purchase_url} target="_blank" rel="noreferrer">Найти печатное издание ↗</a>}{selectedBook.audiobook_url && <a className="secondary-button" href={selectedBook.audiobook_url} target="_blank" rel="noreferrer">Найти аудиокнигу ↗</a>}</div>
              {bookQuizQuestions.length > 0 && <section className="book-quiz-section"><div className="eyebrow">ПРОВЕРЬ СЕБЯ</div><h3>Мини-тест по книге</h3><p className="book-quiz-intro">Ответь на вопросы по содержанию и узнай, насколько внимательно ты запомнила историю.</p><div className="book-quiz-questions">{bookQuizQuestions.map((question, index) => <article className="book-quiz-question" key={question.id}><h4>{index + 1}. {question.question_text}</h4><div className="book-quiz-options">{(question.options || []).map((option, optionIndex) => { const selected = Number(bookQuizAnswers[question.id]) === optionIndex; const correct = Number(question.correct_option) === optionIndex; return <button type="button" key={optionIndex} disabled={bookQuizSubmitted} className={'book-quiz-option' + (bookQuizSubmitted && correct ? ' correct' : '') + (bookQuizSubmitted && selected && !correct ? ' incorrect' : '') + (selected ? ' chosen' : '')} onClick={() => setBookQuizAnswers(current => ({ ...current, [question.id]: optionIndex }))}>{option}</button> })}</div>{bookQuizSubmitted && question.explanation && <p className="book-quiz-explanation">{question.explanation}</p>}</article>)}</div><div className="book-quiz-actions">{!bookQuizSubmitted ? <button type="button" className="primary-button" disabled={bookQuizQuestions.some(question => bookQuizAnswers[question.id] === undefined)} onClick={submitBookQuiz}>Проверить ответы</button> : <><strong className="book-quiz-score">Результат: {bookQuizQuestions.filter(question => Number(bookQuizAnswers[question.id]) === Number(question.correct_option)).length} из {bookQuizQuestions.length}</strong><button type="button" className="secondary-button" onClick={() => { setBookQuizAnswers({}); setBookQuizSubmitted(false) }}>Пройти ещё раз</button></>}</div></section>}
              <button className={favorites.includes(selectedBook.id) ? "favorite-button selected" : "favorite-button"} onClick={() => toggleFavorite(selectedBook.id)}>{favorites.includes(selectedBook.id) ? "♥ В избранном" : "♡ В избранное"}</button>
              <section className="book-quotes-section">
                <div className="eyebrow">МЕЖДУ СТРОК</div><h3>Цитаты из книги</h3>
                {bookQuotes.length ? <div className="book-quotes-list">{bookQuotes.map(quote => <article className="book-quote-card" key={quote.id}><span className="book-quote-mark">“</span><blockquote>{quote.quote_text}</blockquote><div className="book-quote-footer"><small>{quote.page_reference ? 'Страница: ' + quote.page_reference : selectedBook.title}</small><button type="button" className={favoriteQuotes.includes(quote.id) ? 'quote-save-button saved' : 'quote-save-button'} onClick={() => toggleFavoriteQuote(quote.id)}>{favoriteQuotes.includes(quote.id) ? '♥ Сохранено' : '♡ Сохранить цитату'}</button></div></article>)}</div> : <p className="book-review-empty">Красивые строки из этой книги скоро появятся здесь.</p>}
                <p className="quote-library-note">Сохранённые цитаты останутся в личном кабинете после входа. Без аккаунта они сохраняются только в этом браузере.</p>
              </section>
              <section className="book-community-section">
                <div className="eyebrow">МНЕНИЯ ЧИТАТЕЛЕЙ</div>
                <h3>Оценки и отзывы</h3>
                {(() => {
                  const approved = bookReviews.filter(review => review.status === 'approved')
                  const average = approved.length ? (approved.reduce((sum, review) => sum + Number(review.rating || 0), 0) / approved.length).toFixed(1) : null
                  return <div className="book-rating-summary"><strong>{average || '—'}</strong><span className="book-rating-stars">{average ? '★'.repeat(Math.round(Number(average))) : '☆☆☆☆☆'}</span><small>{approved.length ? approved.length + ' ' + (approved.length === 1 ? 'оценка' : approved.length < 5 ? 'оценки' : 'оценок') : 'Пока нет оценок'}</small></div>
                })()}
                {session?.user ? <form className="book-review-form" onSubmit={submitBookReview}>
                  <label>Твоё имя<input value={reviewForm.reviewer_name} onChange={event => setReviewForm({ ...reviewForm, reviewer_name: event.target.value })} maxLength="60" placeholder="Как тебя подписать?" /></label>
                  <div className="review-rating-picker"><span>Твоя оценка</span><div>{[1, 2, 3, 4, 5].map(value => <button key={value} type="button" aria-label={'Оценка ' + value} aria-pressed={Number(reviewForm.rating) === value} onClick={() => setReviewForm({ ...reviewForm, rating: value })}>{value <= Number(reviewForm.rating) ? '★' : '☆'}</button>)}</div></div>
                  <label>Отзыв (необязательно)<textarea rows="3" maxLength="1500" value={reviewForm.review_text} onChange={event => setReviewForm({ ...reviewForm, review_text: event.target.value })} placeholder="Поделись впечатлениями без спойлеров…" /></label>
                  <button className="primary-button" type="submit" disabled={reviewBusy}>{reviewBusy ? 'Отправляем…' : 'Отправить оценку'}</button>
                  {reviewStatus && <p className="form-status">{reviewStatus}</p>}
                </form> : <p className="book-review-login-note">Оставлять оценки и отзывы можно будет после регистрации читательского аккаунта. Мы добавим её на следующем этапе.</p>}
                <div className="book-review-list">
                  {bookReviews.filter(review => review.status === 'approved' || review.user_id === session?.user?.id).map(review => <article className="book-review-card" key={review.id}>
                    <div className="book-review-card-head"><strong>{review.reviewer_name || 'Читатель'}</strong><span>{'★'.repeat(Number(review.rating || 0))}{'☆'.repeat(5 - Number(review.rating || 0))}</span></div>
                    {review.review_text && <p>{review.review_text}</p>}
                    {review.status === 'pending' && <small className="review-pending-label">На проверке у модератора</small>}
                    {review.user_id === session?.user?.id && <button className="text-button" type="button" onClick={() => deleteOwnBookReview(review.id)}>Удалить мой отзыв</button>}
                  </article>)}
                  {!bookReviews.some(review => review.status === 'approved') && <p className="book-review-empty">Пока никто не поделился впечатлениями. Будь первым читателем!</p>}
                </div>
              </section>
            </div>
          </div>
        </section>
      </div>}
      <footer className="footer"><a className="brand" href="#home"><span className="brand-icon">К</span><span>книга — твой путеводитель</span></a><div className="footer-credits"><span>Индивидуальный исследовательский проект · 2026</span><small>Учебный некоммерческий проект. Создан в образовательных целях и не предназначен для получения прибыли.</small></div></footer>
      {chatOpen && <ChatPanel supabase={supabase} session={session} isAdmin={isAdmin} onClose={() => setChatOpen(false)} onLogin={() => { setChatOpen(false); setAccountOpen(true) }} />}
      {accountOpen && <ReaderAccount supabase={supabase} session={session} isAdmin={isAdmin} books={books} onClose={() => setAccountOpen(false)} onBookFavoriteChange={(bookId, saved) => setFavorites(current => saved ? [...new Set([...current, bookId])] : current.filter(id => id !== bookId))} onFavoriteQuoteChange={(quoteId, saved) => setFavoriteQuotes(current => saved ? [...new Set([...current, quoteId])] : current.filter(id => id !== quoteId))} onMascotUpdate={(choice, name) => { setMascotChoice(choice); setMascotName(name) }} />}
      {adminOpen && <div className="modal-backdrop" onClick={() => setAdminOpen(false)}><section className="admin-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setAdminOpen(false)}>×</button><div className="eyebrow">ТОЛЬКО ДЛЯ ВЛАДЕЛЬЦА САЙТА</div><h2>Панель администратора</h2>{recoveryMode ? <form className="admin-login" onSubmit={updatePassword}><p>Придумай новый пароль. Используй не менее 8 символов.</p><input type="password" required minLength="8" placeholder="Новый пароль" value={newPassword} onChange={e => setNewPassword(e.target.value)} /><button className="primary-button" type="submit">Сохранить новый пароль →</button>{adminMessage && <p className="form-status">{adminMessage}</p>}</form> : !isAdmin ? <form className="admin-login" onSubmit={signIn}><p>Вход доступен только аккаунту, которому владелец выдал права администратора.</p><input type="email" required placeholder="Электронная почта администратора" value={adminEmail} onChange={e => setAdminEmail(e.target.value)} /><input type="password" required placeholder="Пароль" value={adminPassword} onChange={e => setAdminPassword(e.target.value)} /><button className="primary-button" type="submit">Войти →</button>{adminMessage && <p className="form-status">{adminMessage}</p>}</form> : <div className="admin-dashboard"><p>Вход выполнен: {session?.user?.email}</p><button className="text-button" onClick={signOut}>Выйти</button><details id="admin-author-editor" className="admin-collapsible" open={Boolean(editingAuthor)}><summary>{editingAuthor ? 'Редактировать автора' : 'Добавить автора'}</summary><form className="admin-book-form" onSubmit={saveAuthor}><input required placeholder="Полное имя автора" value={authorForm.full_name} onChange={e => setAuthorForm({ ...authorForm, full_name: e.target.value })} /><div className="author-admin-dates"><label>Дата рождения<input type="date" value={authorForm.birth_date} onChange={e => setAuthorForm({ ...authorForm, birth_date: e.target.value })} /></label><label>Дата смерти<input type="date" value={authorForm.death_date} onChange={e => setAuthorForm({ ...authorForm, death_date: e.target.value })} /></label></div><input placeholder="Страна" value={authorForm.country} onChange={e => setAuthorForm({ ...authorForm, country: e.target.value })} /><input placeholder="Образование" value={authorForm.education} onChange={e => setAuthorForm({ ...authorForm, education: e.target.value })} /><input placeholder="Профессия" value={authorForm.profession} onChange={e => setAuthorForm({ ...authorForm, profession: e.target.value })} /><input type="url" placeholder="Ссылка на фотографию автора (https://…)" value={authorForm.photo_url} onChange={e => setAuthorForm({ ...authorForm, photo_url: e.target.value })} /><textarea rows="5" placeholder="Биография автора" value={authorForm.biography} onChange={e => setAuthorForm({ ...authorForm, biography: e.target.value })} /><textarea rows="3" placeholder="Известные произведения" value={authorForm.notable_works} onChange={e => setAuthorForm({ ...authorForm, notable_works: e.target.value })} /><textarea rows="3" placeholder="Интересные факты" value={authorForm.interesting_facts} onChange={e => setAuthorForm({ ...authorForm, interesting_facts: e.target.value })} /><button className="primary-button" type="submit">{editingAuthor ? 'Сохранить автора' : 'Добавить автора'}</button>{editingAuthor && <button className="text-button" type="button" onClick={() => { setEditingAuthor(null); setAuthorForm({ full_name: '', birth_date: '', death_date: '', country: '', biography: '', education: '', profession: '', notable_works: '', interesting_facts: '', photo_url: '' }) }}>Отменить редактирование</button>}</form></details><details className="admin-collapsible"><summary>Авторы библиотеки ({authors.length})</summary><div className="admin-book-list">{authors.map(author => <div key={author.id}><span><strong>{author.full_name}</strong><small>{author.country || 'Страна не указана'}</small></span><button type="button" onClick={() => { setEditingAuthor(author.id); requestAnimationFrame(() => document.getElementById('admin-author-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' })); setAuthorForm({ full_name: author.full_name || '', birth_date: author.birth_date || '', death_date: author.death_date || '', country: author.country || '', biography: author.biography || '', education: author.education || '', profession: author.profession || '', notable_works: author.notable_works || '', interesting_facts: author.interesting_facts || '', photo_url: author.photo_url || '' }) }}>Изменить</button></div>)}</div></details><details className="admin-collapsible"><summary>Книги библиотеки ({books.length})</summary><div className="admin-book-search"><input type="search" value={adminBookSearch} onChange={event => setAdminBookSearch(event.target.value)} placeholder="⌕  Найти книгу по названию или автору…" aria-label="Поиск книги в панели администратора" /><button type="button" className="text-button" onClick={() => setAdminBookSearch('')} disabled={!adminBookSearch}>Очистить</button><small>Найдено: {adminFilteredBooks.length} из {books.length}</small></div><div className="admin-book-list">{adminFilteredBooks.length ? adminFilteredBooks.map(book => <div key={book.id}><span><strong>{book.title}</strong><small>{book.author}</small></span><button onClick={() => { setEditing(book.id); requestAnimationFrame(() => document.getElementById('admin-book-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' })); setSelectedAuthorId(book.author_id || ''); setSelectedAuthorIds(bookAuthorLinks.filter(link => link.book_id === book.id).sort((a, b) => a.author_order - b.author_order).map(link => link.author_id).length ? bookAuthorLinks.filter(link => link.book_id === book.id).sort((a, b) => a.author_order - b.author_order).map(link => link.author_id) : (book.author_id ? [book.author_id] : [])); setBookForm({ title: book.title, author: book.author, category: book.category, description: book.description, short_synopsis: book.short_synopsis || '', long_synopsis: book.long_synopsis || '', age_rating: book.age_rating || '12+', reading_url: book.reading_url || '', purchase_url: book.purchase_url || '', audiobook_url: book.audiobook_url || '' }); setCoverFile(null); setCoverPreview(book.cover_url || '') }}>Изменить</button><button onClick={() => deleteBook(book.id)}>Удалить</button></div>) : <p className="empty-message">Книги не найдены. Проверь название или автора.</p>}</div></details><details id="admin-book-editor" className="admin-collapsible" open={Boolean(editing)}><summary>{editing ? 'Редактировать выбранную книгу' : 'Добавить новую книгу'}</summary><form className="admin-book-form" onSubmit={saveBook}><input required placeholder="Название" value={bookForm.title} onChange={e => setBookForm({ ...bookForm, title: e.target.value })} /><input required placeholder="Автор (имя для отображения)" value={bookForm.author} onChange={e => { setBookForm({ ...bookForm, author: e.target.value }); setSelectedAuthorId(''); setSelectedAuthorIds([]) }} /><fieldset className="synopsis-admin-field author-multi-select"><legend>Связать с профилями авторов</legend><div className="author-checkbox-list">{authors.map(author => <label key={author.id}><input type="checkbox" checked={selectedAuthorIds.includes(author.id)} onChange={e => setSelectedAuthorIds(current => e.target.checked ? [...current, author.id] : current.filter(id => id !== author.id))} />{author.full_name}</label>)}</div><small>Можно выбрать одного или нескольких авторов. Порядок имён в карточке книги задаётся порядком выбора.</small></fieldset><input required placeholder="Категория" value={bookForm.category} onChange={e => setBookForm({ ...bookForm, category: e.target.value })} /><textarea required placeholder="Описание" rows="3" value={bookForm.description} onChange={e => setBookForm({ ...bookForm, description: e.target.value })} /><label className="synopsis-admin-field">Краткое содержание без спойлеров<textarea rows="5" placeholder="Кратко опиши завязку и атмосферу книги. Не раскрывай финал и важные повороты сюжета." value={bookForm.short_synopsis} onChange={e => setBookForm({ ...bookForm, short_synopsis: e.target.value })} /><small>Посетители увидят его только после нажатия кнопки.</small></label><label className="synopsis-admin-field">Подробный пересказ<textarea rows="10" placeholder="Подробно изложи сюжет от начала до конца, включая важные события и развязку." value={bookForm.long_synopsis} onChange={e => setBookForm({ ...bookForm, long_synopsis: e.target.value })} /><small>Посетители откроют его отдельно; пересказ содержит спойлеры.</small></label><label className="synopsis-admin-field">Возрастное ограничение<select value={bookForm.age_rating} onChange={e => setBookForm({ ...bookForm, age_rating: e.target.value })}><option>0+</option><option>6+</option><option>12+</option><option>16+</option><option>18+</option></select><small>Рекомендательный возрастной ориентир; при необходимости сверь с конкретным изданием.</small></label><label className="synopsis-admin-field">Ссылка на электронную версию<input type="url" placeholder="https://…" value={bookForm.reading_url} onChange={e => setBookForm({ ...bookForm, reading_url: e.target.value })} /></label><label className="synopsis-admin-field">Ссылка на покупку<input type="url" placeholder="https://…" value={bookForm.purchase_url} onChange={e => setBookForm({ ...bookForm, purchase_url: e.target.value })} /></label><label className="synopsis-admin-field">Ссылка на аудиокнигу<input type="url" placeholder="https://…" value={bookForm.audiobook_url} onChange={e => setBookForm({ ...bookForm, audiobook_url: e.target.value })} /></label><label className="cover-upload-label">Обложка книги (PNG, JPG/JPEG или WebP, до 5 МБ)<input type="file" accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp" onChange={chooseCover} /></label>{coverPreview && <div className="cover-preview-wrap"><img className="cover-preview" src={coverPreview} alt="Предпросмотр обложки" /><button className="text-button" type="button" onClick={() => { setCoverFile(null); setCoverPreview('') }}>Убрать выбранную обложку</button></div>}<button className="primary-button" type="submit" disabled={coverBusy}>{coverBusy ? 'Сохраняем…' : 'Сохранить книгу'}</button><button className="text-button" type="button" onClick={() => { setEditing(null); setSelectedAuthorId(''); setSelectedAuthorIds([]); setBookForm({ title: '', author: '', category: '', description: '', short_synopsis: '', long_synopsis: '', age_rating: '12+', reading_url: '', purchase_url: '', audiobook_url: '' }); setCoverFile(null); setCoverPreview('') }}>Очистить форму</button></form></details><p className="form-status">{adminMessage}</p><details className="admin-collapsible"><summary>Модерация отзывов ({adminReviews.filter(review => review.status === 'pending').length} ожидают)</summary><div className="admin-book-list">{adminReviews.length ? adminReviews.map(review => <div key={review.id} className="admin-review-row"><span><strong>{review.reviewer_name} · {'★'.repeat(Number(review.rating || 0))}</strong><small>{books.find(book => book.id === review.book_id)?.title || 'Книга удалена'} · {review.status === 'pending' ? 'На проверке' : review.status === 'approved' ? 'Опубликован' : 'Отклонён'}{review.review_text ? ' — ' + review.review_text : ''}</small></span><div className="admin-review-actions">{review.status !== 'approved' && <button type="button" onClick={() => moderateBookReview(review.id, 'approved')}>Опубликовать</button>}{review.status !== 'rejected' && <button type="button" onClick={() => moderateBookReview(review.id, 'rejected')}>Отклонить</button>}</div></div>) : <p>Пока отзывов нет.</p>}</div></details><details id="admin-quiz-editor" className="admin-collapsible" open={Boolean(editingQuizQuestion)}><summary>{editingQuizQuestion ? "Редактировать вопрос теста" : "Конструктор тестов по книгам"}</summary><form className="admin-book-form quiz-admin-form" onSubmit={saveBookQuizQuestion}><label>Книга<select required value={quizForm.book_id} onChange={event => setQuizForm({ ...quizForm, book_id: event.target.value })}><option value="">Выбери книгу</option>{books.map(book => <option key={book.id} value={book.id}>{book.title}</option>)}</select></label><label>Вопрос<textarea required rows="2" maxLength="600" value={quizForm.question_text} onChange={event => setQuizForm({ ...quizForm, question_text: event.target.value })} placeholder="Напиши вопрос по содержанию книги…" /></label><label>Варианты ответа<textarea required rows="5" value={quizForm.options_text} onChange={event => setQuizForm({ ...quizForm, options_text: event.target.value })} placeholder={"Каждый вариант — с новой строки.\nПервый вариант\nВторой вариант\nТретий вариант\nЧетвёртый вариант"} /></label><label>Номер правильного варианта<input required type="number" min="1" max="6" value={quizForm.correct_option} onChange={event => setQuizForm({ ...quizForm, correct_option: event.target.value })} /></label><label>Пояснение к правильному ответу (необязательно)<textarea rows="2" maxLength="600" value={quizForm.explanation} onChange={event => setQuizForm({ ...quizForm, explanation: event.target.value })} placeholder="Коротко объясни, почему этот ответ правильный…" /></label><button className="primary-button" type="submit" disabled={quizQuestionBusy}>{quizQuestionBusy ? "Сохраняем…" : editingQuizQuestion ? "Сохранить вопрос" : "Добавить вопрос"}</button>{editingQuizQuestion && <button className="text-button" type="button" onClick={() => { setEditingQuizQuestion(null); setQuizForm({ book_id: "", question_text: "", options_text: "", correct_option: "1", explanation: "" }); setQuizQuestionStatus("") }}>Отменить редактирование</button>}{quizQuestionStatus && <p className="form-status">{quizQuestionStatus}</p>}</form><div className="admin-book-list">{books.map(book => { const questions = adminQuizQuestions.filter(question => question.book_id === book.id); return <details className="admin-collapsible quiz-admin-book" key={book.id}><summary>{book.title} · {questions.length} вопросов</summary>{questions.length ? questions.map(question => <div key={question.id}><span><strong>{question.question_text}</strong><small>{(question.options || []).length} вариантов ответа</small></span><button type="button" onClick={() => editBookQuizQuestion(question)}>Изменить</button><button type="button" onClick={() => deleteBookQuizQuestion(question.id)}>Удалить</button></div>) : <p className="empty-message">Для этой книги вопросы пока не добавлены.</p>}</details> })}</div></details><details className="admin-collapsible"><summary>Цитаты из книг</summary><form className="admin-book-form quote-admin-form" onSubmit={addBookQuote}><label>Книга<select required value={quoteForm.book_id} onChange={event => setQuoteForm({ ...quoteForm, book_id: event.target.value })}><option value="">Выбери книгу</option>{books.map(book => <option key={book.id} value={book.id}>{book.title}</option>)}</select></label><label>Текст цитаты<textarea required rows="3" maxLength="700" value={quoteForm.quote_text} onChange={event => setQuoteForm({ ...quoteForm, quote_text: event.target.value })} placeholder="Добавь короткую цитату из книги…" /></label><label>Страница или источник (необязательно)<input maxLength="80" value={quoteForm.page_reference} onChange={event => setQuoteForm({ ...quoteForm, page_reference: event.target.value })} placeholder="Например: страница 42" /></label><button className="primary-button" type="submit" disabled={quoteBusy}>{quoteBusy ? 'Сохраняем…' : 'Добавить цитату'}</button>{quoteStatus && <p className="form-status">{quoteStatus}</p>}</form><div className="admin-book-list">{adminQuotes.map(quote => <div key={quote.id}><span><strong>{books.find(book => book.id === quote.book_id)?.title || 'Книга удалена'}</strong><small>{quote.quote_text}</small></span><button type="button" onClick={() => deleteBookQuote(quote.id)}>Удалить</button></div>)}</div></details><details className="admin-collapsible"><summary>Сообщения посетителей ({messages.length})</summary><div className="admin-messages">{messages.map(message => <article key={message.id}><strong>{message.name}</strong> · {message.email || 'без почты'}<p>{message.message}</p></article>)}</div></details></div>}</section></div>}
    </div>
  )
}

export default App
