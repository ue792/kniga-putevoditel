-- Этап 8: безопасная система баллов и ежедневной активности.
create table if not exists public.reader_points_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount integer not null check (amount <> 0),
  reason text not null check (char_length(reason) between 1 and 240),
  action_type text not null,
  action_key text not null,
  book_id uuid references public.books(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, action_key)
);

create index if not exists reader_points_user_created_idx
  on public.reader_points_ledger(user_id, created_at desc);

alter table public.reader_points_ledger enable row level security;

drop policy if exists "Readers view their own points" on public.reader_points_ledger;
create policy "Readers view their own points"
  on public.reader_points_ledger for select to authenticated
  using (user_id = auth.uid());

grant select on public.reader_points_ledger to authenticated;

create or replace function public.award_reader_activity(
  p_action_type text,
  p_book_id uuid default null
)
returns table(points_balance bigint, awarded integer, current_streak integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_points integer;
  v_action_key text;
  v_reason text;
  v_balance bigint;
  v_streak integer := 0;
begin
  if v_user_id is null then
    raise exception 'Необходим вход в аккаунт.';
  end if;

  if p_action_type not in ('recommendation_quiz', 'book_quiz', 'daily_visit') then
    raise exception 'Неизвестный тип активности.';
  end if;

  if p_action_type = 'book_quiz' and p_book_id is null then
    raise exception 'Для теста по книге необходимо указать книгу.';
  end if;

  v_points := case p_action_type
    when 'recommendation_quiz' then 10
    when 'book_quiz' then 5
    when 'daily_visit' then 2
  end;

  v_reason := case p_action_type
    when 'recommendation_quiz' then 'Прохождение теста подбора книги'
    when 'book_quiz' then 'Прохождение теста по книге'
    when 'daily_visit' then 'Ежедневное посещение'
  end;

  v_action_key := p_action_type || ':' || current_date::text ||
    case when p_action_type = 'book_quiz' then ':' || p_book_id::text else '' end;

  insert into public.reader_points_ledger(user_id, amount, reason, action_type, action_key, book_id)
  values (v_user_id, v_points, v_reason, p_action_type, v_action_key, p_book_id)
  on conflict (user_id, action_key) do nothing;

  get diagnostics v_points = row_count;
  if v_points = 0 then
    v_points := 0;
  else
    v_points := case p_action_type
      when 'recommendation_quiz' then 10
      when 'book_quiz' then 5
      when 'daily_visit' then 2
    end;
  end if;

  select coalesce(sum(amount), 0) into v_balance
  from public.reader_points_ledger where user_id = v_user_id;

  select count(*)::integer into v_streak
  from (
    select visit_day,
      row_number() over (order by visit_day desc) - 1 as day_offset
    from (
      select distinct (created_at at time zone 'UTC')::date as visit_day
      from public.reader_points_ledger
      where user_id = v_user_id and action_type = 'daily_visit'
        and created_at >= now() - interval '400 days'
    ) days
  ) streak_days
  where visit_day = current_date - day_offset::integer;

  return query select v_balance, v_points, v_streak;
end;
$$;

create or replace function public.admin_adjust_reader_points(
  p_user_email text,
  p_amount integer,
  p_reason text
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := auth.uid();
  v_target uuid;
  v_balance bigint;
begin
  if v_admin is null or not exists (
    select 1 from public.admin_users where user_id = v_admin
  ) then
    raise exception 'Недостаточно прав.';
  end if;
  if p_amount = 0 or abs(p_amount) > 10000 then
    raise exception 'Укажи сумму от -10000 до 10000, кроме нуля.';
  end if;
  if nullif(trim(p_reason), '') is null or char_length(p_reason) > 240 then
    raise exception 'Укажи причину начисления или списания.';
  end if;

  select id into v_target from auth.users
  where lower(email) = lower(trim(p_user_email))
  limit 1;

  if v_target is null then
    raise exception 'Пользователь с такой почтой не найден.';
  end if;

  insert into public.reader_points_ledger(user_id, amount, reason, action_type, action_key, created_by)
  values (
    v_target,
    p_amount,
    trim(p_reason),
    'admin_adjustment',
    'admin:' || gen_random_uuid()::text,
    v_admin
  );

  select coalesce(sum(amount), 0) into v_balance
  from public.reader_points_ledger where user_id = v_target;

  return v_balance;
end;
$$;

create or replace function public.get_reader_leaderboard()
returns table(rank_position bigint, display_name text, avatar_url text, total_points bigint, current_streak bigint)
language sql
stable
security definer
set search_path = ''
as $$
  with balances as (
    select user_id, sum(amount)::bigint as total_points
    from public.reader_points_ledger
    group by user_id
  ),
  visit_days as (
    select distinct user_id, (created_at at time zone 'UTC')::date as visit_day
    from public.reader_points_ledger
    where action_type = 'daily_visit'
  ),
  numbered_days as (
    select user_id, visit_day,
      row_number() over (partition by user_id order by visit_day desc) - 1 as day_offset
    from visit_days
  ),
  streaks as (
    select user_id, count(*)::bigint as current_streak
    from numbered_days
    where visit_day = current_date - day_offset::integer
    group by user_id
  )
  select
    row_number() over (order by balances.total_points desc, profiles.display_name asc) as rank_position,
    profiles.display_name,
    profiles.avatar_url,
    balances.total_points,
    coalesce(streaks.current_streak, 0)::bigint as current_streak
  from balances
  join public.reader_profiles profiles on profiles.user_id = balances.user_id
  left join streaks on streaks.user_id = balances.user_id
  where balances.total_points > 0
  order by balances.total_points desc, profiles.display_name asc
  limit 20;
$$;

revoke all on function public.award_reader_activity(text, uuid) from public;
grant execute on function public.award_reader_activity(text, uuid) to authenticated;
revoke all on function public.admin_adjust_reader_points(text, integer, text) from public;
grant execute on function public.admin_adjust_reader_points(text, integer, text) to authenticated;
revoke all on function public.get_reader_leaderboard() from public;
grant execute on function public.get_reader_leaderboard() to authenticated;
