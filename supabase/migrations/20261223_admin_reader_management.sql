-- Этап 8.1: безопасный список пользователей и начисление баллов по внутреннему ID.
create or replace function public.admin_list_readers()
returns table(
  user_id uuid,
  display_name text,
  avatar_url text,
  joined_at timestamptz,
  total_points bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not exists (
    select 1 from public.admin_users as admins where admins.user_id = auth.uid()
  ) then
    raise exception 'Недостаточно прав.';
  end if;

  return query
  select
    users.id,
    coalesce(nullif(profiles.display_name, ''), 'Читатель')::text,
    profiles.avatar_url,
    users.created_at,
    coalesce(points.total_points, 0)::bigint
  from auth.users as users
  left join public.reader_profiles as profiles on profiles.user_id = users.id
  left join (
    select ledger.user_id, sum(ledger.amount)::bigint as total_points
    from public.reader_points_ledger as ledger
    group by ledger.user_id
  ) as points on points.user_id = users.id
  order by users.created_at desc;
end;
$$;

create or replace function public.admin_adjust_reader_points_by_id(
  p_user_id uuid,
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
  v_balance bigint;
begin
  if v_admin is null or not exists (
    select 1 from public.admin_users as admins where admins.user_id = v_admin
  ) then
    raise exception 'Недостаточно прав.';
  end if;
  if p_user_id is null or not exists (select 1 from auth.users where id = p_user_id) then
    raise exception 'Пользователь не найден.';
  end if;
  if p_amount = 0 or abs(p_amount) > 10000 then
    raise exception 'Укажи сумму от -10000 до 10000, кроме нуля.';
  end if;
  if nullif(trim(p_reason), '') is null or char_length(p_reason) > 240 then
    raise exception 'Укажи причину начисления или списания.';
  end if;

  insert into public.reader_points_ledger(user_id, amount, reason, action_type, action_key, created_by)
  values (
    p_user_id,
    p_amount,
    trim(p_reason),
    'admin_adjustment',
    'admin:' || gen_random_uuid()::text,
    v_admin
  );

  select coalesce(sum(amount), 0) into v_balance
  from public.reader_points_ledger as ledger where ledger.user_id = p_user_id;

  return v_balance;
end;
$$;

revoke all on function public.admin_list_readers() from public;
grant execute on function public.admin_list_readers() to authenticated;
revoke all on function public.admin_adjust_reader_points_by_id(uuid, integer, text) from public;
grant execute on function public.admin_adjust_reader_points_by_id(uuid, integer, text) to authenticated;
