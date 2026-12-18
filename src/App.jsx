
import { useState } from 'react'
import './App.css'

const books = [
  {
    title: 'Цветы для Элджернона',
    author: 'Дэниел Киз',
    category: 'Эмпатия',
    description: 'История, которая помогает по-новому взглянуть на людей, доброту и человеческое достоинство.',
    color: 'cover-blue',
    symbol: '✿',
  },
  {
    title: 'Маленький принц',
    author: 'Антуан де Сент-Экзюпери',
    category: 'Эмпатия',
    description: 'Напоминает о дружбе, любви и том, что действительно важно в жизни.',
    color: 'cover-sand',
    symbol: '✦',
  },
  {
    title: 'Атомные привычки',
    author: 'Джеймс Клир',
    category: 'Мотивация',
    description: 'Помогает понять, как маленькие действия постепенно меняют нашу жизнь.',
    color: 'cover-green',
    symbol: '↗',
  },
  {
    title: 'Человек в поисках смысла',
    author: 'Виктор Франкл',
    category: 'Мотивация',
    description: 'Книга о внутренней силе, надежде и поиске смысла даже в трудные времена.',
    color: 'cover-brown',
    symbol: '∞',
  },
  {
    title: 'Думай медленно… решай быстро',
    author: 'Даниэль Канеман',
    category: 'Мышление',
    description: 'Рассказывает о том, как мы принимаем решения и почему иногда ошибаемся.',
    color: 'cover-red',
    symbol: '◈',
  },
  {
    title: '1984',
    author: 'Джордж Оруэлл',
    category: 'Мышление',
    description: 'Заставляет задуматься о свободе, обществе и ценности собственного мнения.',
    color: 'cover-dark',
    symbol: '1984',
  },
]

function App() {
  const [theme, setTheme] = useState('light')
  const [search, setSearch] = useState('')
  const [favorites, setFavorites] = useState([])

  const filteredBooks = books.filter((book) =>
    `${book.title} ${book.author} ${book.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  function toggleFavorite(title) {
    setFavorites((current) =>
      current.includes(title)
        ? current.filter((item) => item !== title)
        : [...current, title]
    )
  }

  return (
    <div className={`site ${theme}`}>
      <header className="header">
        <a className="brand" href="#home">
          <span className="brand-icon">К</span>
          <span>книга — твой путеводитель</span>
        </a>

        <nav className="navigation">
          <a href="#home">Главная</a>
          <a href="#catalog">Каталог</a>
          <a href="#about">О проекте</a>
          <a href="#feedback">Обратная связь</a>
        </nav>

        <button
          className="theme-button"
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        >
          {theme === 'light' ? '☾ Тёмная' : '☀ Светлая'}
        </button>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-content">
            <div className="eyebrow">
              <span>✦</span> ПРОСТРАНСТВО ДЛЯ ЛЮБИТЕЛЕЙ ЧТЕНИЯ
            </div>

            <h1>
              Каждая книга —
              <br />
              <span>новый путь.</span>
            </h1>

            <p className="hero-description">
              Книги помогают нам лучше понимать себя, открывать новые
              горизонты и находить ответы на важные вопросы.
              Найди историю, которая станет твоим путеводителем.
            </p>

            <div className="hero-actions">
              <a className="primary-button" href="#catalog">
                Найти свою книгу <span>→</span>
              </a>
              <a className="secondary-button" href="#about">
                Узнать о проекте
              </a>
            </div>

            <div className="hero-note">
              <span>✧</span> Читай. Чувствуй. Открывай новое.
            </div>
          </div>

          <div className="hero-art">
            <div className="art-circle"></div>
            <div className="floating-note note-one">истории</div>
            <div className="floating-note note-two">вдохновение</div>
            <div className="big-book">
              <div className="book-top">ТВОЯ ИСТОРИЯ</div>
              <div className="book-star">✳</div>
              <div className="book-title">Мир<br />между<br />строк</div>
              <div className="book-bottom">КНИГА — ТВОЙ ПУТЕВОДИТЕЛЬ</div>
            </div>
            <div className="art-sparkle sparkle-one">✦</div>
            <div className="art-sparkle sparkle-two">✧</div>
          </div>
        </section>

        <section className="benefits">
          <div><span>✧</span><strong>Новые знания</strong><small>Открывай неизведанное</small></div>
          <div><span>♡</span><strong>Понимание себя</strong><small>Лучше узнавай себя</small></div>
          <div><span>⌁</span><strong>Вдохновение</strong><small>Находи новые идеи</small></div>
        </section>

        <section className="catalog-section" id="catalog">
          <div className="section-heading">
            <div>
              <div className="eyebrow">ТВОЯ СЛЕДУЮЩАЯ ИСТОРИЯ</div>
              <h2>Книжная полка</h2>
              <p>Подборка книг, которые могут изменить твой взгляд на мир.</p>
            </div>
            <div className="book-count">{books.length} книг в подборке</div>
          </div>

          <div className="catalog-tools">
            <input
              className="search-input"
              placeholder="⌕  Найти книгу или автора..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <span className="favorites-count">♡ Избранное: {favorites.length}</span>
          </div>

          <div className="book-grid">
            {filteredBooks.map((book) => (
              <article className="book-card" key={book.title}>
                <div className={`book-cover ${book.color}`}>
                  <span className="cover-symbol">{book.symbol}</span>
                  <span className="cover-category">{book.category}</span>
                  <span className="cover-name">{book.title}</span>
                  <span className="cover-author">{book.author}</span>
                </div>
                <div className="book-info">
                  <div className="book-category">{book.category}</div>
                  <h3>{book.title}</h3>
                  <p className="book-author">{book.author}</p>
                  <p className="book-description">{book.description}</p>
                  <button
                    className={`favorite-button ${favorites.includes(book.title) ? 'selected' : ''}`}
                    onClick={() => toggleFavorite(book.title)}
                  >
                    {favorites.includes(book.title) ? '♥ В избранном' : '♡ В избранное'}
                  </button>
                </div>
              </article>
            ))}
            {filteredBooks.length === 0 && (
              <p className="empty-message">Книги не найдены. Попробуй другой запрос.</p>
            )}
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="about-decoration">❝</div>
          <div className="eyebrow">НЕ ПРОСТО ЧТЕНИЕ</div>
          <h2>Книга может стать<br /><span>твоим путеводителем.</span></h2>
          <p>
            Этот проект создан, чтобы показать: книги — не просто страницы
            с текстом. Это возможность увидеть мир глазами другого человека,
            найти вдохновение и открыть в себе что-то новое.
          </p>
        </section>

        <section className="feedback-section" id="feedback">
          <div>
            <div className="eyebrow">ДАВАЙ СОЗДАВАТЬ ПОДБОРКУ ВМЕСТЕ</div>
            <h2>Какую книгу добавить?</h2>
            <p>У тебя есть идея? Поделись книгой, которая заслуживает места на нашей полке.</p>
          </div>
          <a className="primary-button" href="mailto:">
            Предложить книгу <span>→</span>
          </a>
        </section>
      </main>

      <footer className="footer">
        <a className="brand" href="#home">
          <span className="brand-icon">К</span>
          <span>книга — твой путеводитель</span>
        </a>
        <span>Индивидуальный исследовательский проект · 2026</span>
      </footer>
    </div>
  )
}

export default App
