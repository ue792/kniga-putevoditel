-- Дополняем энциклопедию соавторами книги «YouTube: Путь к успеху».
-- Для Кирилла Жуковского и Романа Назарчука оставлены только подтверждённые
-- библиографические сведения; неподтверждённые даты и личные данные не выдумываем.

insert into public.authors (full_name, country, biography, profession, notable_works, interesting_facts)
select
  'Николай Соболев',
  'Россия',
  'Российский видеоблогер и автор, один из создателей интернет-проектов Rakamakafo и Ready Steady Go. Известен работой на YouTube и книгой о создании и продвижении видеоканала.',
  'Видеоблогер, автор, медиаперсона.',
  'YouTube: путь к успеху. Как получать фуры лайков и тонны денег; Новый YouTube. Путь к успеху. Как получать фуры лайков и тонны денег',
  'Родился в Санкт-Петербурге 18 июня 1993 года; библиографические источники указывают его как одного из трёх авторов книги.'
where not exists (
  select 1 from public.authors a
  where lower(trim(a.full_name)) = lower(trim('Николай Соболев'))
);

insert into public.authors (full_name, country, biography, profession, notable_works, interesting_facts)
select
  'Кирилл Жуковский',
  null,
  'Российский автор и соавтор книг о создании и развитии YouTube-каналов. В библиографических каталогах указан среди авторов книги «YouTube: путь к успеху. Как получать фуры лайков и тонны денег», изданной АСТ в 2017 году. Подробные биографические сведения в доступных каталогах ограничены.',
  'Автор, соавтор книг о видеоблогинге и интернет-маркетинге.',
  'YouTube: путь к успеху. Как получать фуры лайков и тонны денег; Новый YouTube. Путь к успеху. Как получать фуры лайков и тонны денег',
  'Указан в каталогах издательских и книжных площадок как соавтор серии «Звезда YouTube».'
where not exists (
  select 1 from public.authors a
  where lower(trim(a.full_name)) = lower(trim('Кирилл Жуковский'))
);

insert into public.authors (full_name, country, biography, profession, notable_works, interesting_facts)
select
  'Роман Назарчук',
  null,
  'Российский автор и соавтор книг о создании и развитии YouTube-каналов. Указан в библиографических каталогах как один из авторов книги «YouTube: путь к успеху. Как получать фуры лайков и тонны денег», выпущенной издательством АСТ в 2017 году. Подробные биографические сведения в доступных каталогах ограничены.',
  'Автор, соавтор книг о видеоблогинге и интернет-маркетинге.',
  'YouTube: путь к успеху. Как получать фуры лайков и тонны денег; Новый YouTube. Путь к успеху. Как получать фуры лайков и тонны денег',
  'В каталогах книжных площадок указан среди соавторов серии «Звезда YouTube».'
where not exists (
  select 1 from public.authors a
  where lower(trim(a.full_name)) = lower(trim('Роман Назарчук'))
);

-- Связываем конкретную книгу со всеми тремя авторами.
with target_book as (
  select id
  from public.books
  where title ilike '%Путь к успеху%'
    and author ilike '%Николай Соболев%'
),
ordered_authors as (
  select a.id as author_id, v.author_order
  from (values
    ('Николай Соболев', 1),
    ('Кирилл Жуковский', 2),
    ('Роман Назарчук', 3)
  ) as v(full_name, author_order)
  join public.authors a
    on lower(trim(a.full_name)) = lower(trim(v.full_name))
)
insert into public.book_authors (book_id, author_id, author_order)
select b.id, a.author_id, a.author_order
from target_book b
cross join ordered_authors a
on conflict (book_id, author_id)
do update set author_order = excluded.author_order;

-- Оставляем старое поле author_id для совместимости с прежними версиями интерфейса.
update public.books b
set author_id = a.id
from public.authors a
where b.title ilike '%Путь к успеху%'
  and b.author ilike '%Николай Соболев%'
  and lower(trim(a.full_name)) = lower(trim('Николай Соболев'));

-- Проверка: должны появиться три строки с одной и той же книгой.
select b.title, a.full_name, ba.author_order
from public.book_authors ba
join public.books b on b.id = ba.book_id
join public.authors a on a.id = ba.author_id
where b.title ilike '%Путь к успеху%'
  and b.author ilike '%Николай Соболев%'
order by ba.author_order;
