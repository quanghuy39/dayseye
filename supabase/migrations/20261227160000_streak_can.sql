-- Bình tưới hòa hôi (mục 2.26): món dùng một lần ở Cửa hàng để cứu một ngày bị lỡ và nối lại chuỗi.
-- Không sửa bảng cũ ngoài shop_items/garden_items, không sửa Code.gs, không gắn trigger vào entries và answers.

-- 1. shop_items: mở rộng check của role để thêm 'tool', thêm món streak_can (giá 20, min_days 0, position 6).
alter table public.shop_items drop constraint shop_items_role_check;
alter table public.shop_items add constraint shop_items_role_check
  check (role in ('animal', 'decor', 'tool'));

insert into public.shop_items (kind, place, role, price, min_days, position)
values ('streak_can', 'garden', 'tool', 20, 0, 6);

-- 2. garden_items: thêm cột used_day (ngày đã cứu bằng bình tưới) và unique index cho mỗi người/ngày.
--    Người dùng không có quyền ghi thẳng vào garden_items nên không thể tự sửa used_day.
alter table public.garden_items
  add column used_day date;

create unique index garden_items_user_used_day_uidx
  on public.garden_items (user_id, used_day)
  where used_day is not null;

-- 3. buy_item: giữ nguyên phần cũ, thêm nhánh role = 'tool' (không kiểm tra characters/giới hạn 3 con,
--    luôn ghi is_shown = false và x trống).
create or replace function public.buy_item(
  p_id uuid,
  p_kind text,
  p_is_shown boolean default true,
  p_x double precision default null
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_shop public.shop_items%rowtype;
  v_total int;
  v_written_days int;
  v_owned_count int;
  v_shown_count int;
  v_is_shown boolean := coalesce(p_is_shown, true);
  v_x double precision := p_x;
  v_item public.garden_items%rowtype;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;
  if p_id is null or p_kind is null then
    raise exception 'Thiếu thông tin món đồ';
  end if;

  -- Khóa dòng profiles trước khi kiểm tra số hạt và giới hạn.
  perform 1 from public.profiles where id = v_uid for update;

  -- Nếu mã mua này đã từng được ghi vào seed_log (kể cả khi món đã bán) thì không mua lần nữa.
  if exists (select 1 from public.seed_log where user_id = v_uid and reason = 'buy' and ref = p_id::text) then
    select coalesce(sum(amount), 0)::int into v_total from public.seed_log where user_id = v_uid;
    select * into v_item from public.garden_items where id = p_id and user_id = v_uid;
    return jsonb_build_object(
      'total', v_total,
      'item', case when found then to_jsonb(v_item) else null end,
      'already_bought', true
    );
  end if;

  select * into v_shop from public.shop_items where kind = p_kind;
  if not found then
    raise exception 'Không có món đồ này trong cửa hàng';
  end if;

  select coalesce(sum(amount), 0)::int into v_total from public.seed_log where user_id = v_uid;
  if v_total < v_shop.price then
    raise exception 'Bạn chưa đủ hạt giống';
  end if;

  if v_shop.place = 'pond' then
    select count(distinct day)::int into v_written_days
    from (
      select entry_date as day from public.entries
      where user_id = v_uid and status = 'done' and deleted_at is null
      union all
      select question_date from public.answers
      where user_id = v_uid
    ) w;
    if v_written_days < v_shop.min_days then
      raise exception 'Cần viết đủ % ngày để mở khóa món này', v_shop.min_days;
    end if;

    -- Kiểm tra giới hạn ao: 14 con vật và 12 phụ kiện. Đủ chỗ thì tự cất vào kho.
    select count(*)::int into v_shown_count
    from public.garden_items gi
    join public.shop_items si on si.kind = gi.kind
    where gi.user_id = v_uid and si.place = 'pond' and si.role = v_shop.role and gi.is_shown = true;

    if (v_shop.role = 'animal' and v_shown_count >= 14) or (v_shop.role = 'decor' and v_shown_count >= 12) then
      v_is_shown := false;
    end if;

    if v_shop.role = 'decor' then
      if v_x is null then
        v_x := 0.5;
      elsif v_x < 0 or v_x > 1 then
        raise exception 'Vị trí phụ kiện không hợp lệ';
      end if;
    else
      v_x := null;
    end if;
  elsif v_shop.role = 'tool' then
    -- Bình tưới hòa hôi: không cần mở khóa, không giới hạn số lượng, không hiện trong kho khu vườn.
    v_is_shown := false;
    v_x := null;
  else
    -- Nhân vật khu vườn: phải đã mở khóa trong characters và chưa đủ 3 con (tính cả con được tặng).
    if not exists (select 1 from public.characters where user_id = v_uid and kind = p_kind) then
      raise exception 'Chưa mở khóa nhân vật này';
    end if;
    select (1 + (select count(*)::int from public.garden_items where user_id = v_uid and kind = p_kind))
    into v_owned_count;
    if v_owned_count >= 3 then
      raise exception 'Đã đủ 3 con loại này';
    end if;
    v_x := null;
  end if;

  insert into public.seed_log (user_id, reason, ref, amount)
  values (v_uid, 'buy', p_id::text, -v_shop.price);

  insert into public.garden_items (id, user_id, kind, is_gift, is_shown, x)
  values (p_id, v_uid, p_kind, false, v_is_shown, v_x)
  returning * into v_item;

  v_total := v_total - v_shop.price;
  return jsonb_build_object('total', v_total, 'item', to_jsonb(v_item), 'already_bought', false);
end $$;

-- 4. sell_item: từ chối món có role = 'tool', phần còn lại giữ nguyên.
create or replace function public.sell_item(p_id uuid) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_item public.garden_items%rowtype;
  v_price int;
  v_role text;
  v_refund int;
  v_total int;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;
  if p_id is null then
    raise exception 'Thiếu mã món đồ';
  end if;

  perform 1 from public.profiles where id = v_uid for update;

  -- Gọi lại cùng mã thì không cộng thêm.
  if exists (select 1 from public.seed_log where user_id = v_uid and reason = 'sell' and ref = p_id::text) then
    select coalesce(sum(amount), 0)::int into v_total from public.seed_log where user_id = v_uid;
    return jsonb_build_object('total', v_total, 'sold', false, 'refund', 0);
  end if;

  select * into v_item from public.garden_items where id = p_id and user_id = v_uid;
  if not found then
    raise exception 'Không tìm thấy món đồ này';
  end if;
  if v_item.is_gift then
    raise exception 'Không bán được món được tặng';
  end if;

  select price, role into v_price, v_role from public.shop_items where kind = v_item.kind;
  if v_role = 'tool' then
    raise exception 'Không bán lại được bình tưới';
  end if;

  v_refund := floor(v_price / 2.0)::int;

  insert into public.seed_log (user_id, reason, ref, amount)
  values (v_uid, 'sell', p_id::text, v_refund);

  delete from public.garden_items where id = p_id and user_id = v_uid;

  select coalesce(sum(amount), 0)::int into v_total from public.seed_log where user_id = v_uid;
  return jsonb_build_object('total', v_total, 'sold', true, 'refund', v_refund);
end $$;

-- 5. rescue_day: dùng bình có sẵn (cũ nhất) hoặc mua và dùng ngay trong cùng một lần.
create or replace function public.rescue_day(
  p_day date,
  p_allow_buy boolean default false
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_first_on_time date;
  v_is_on_time boolean;
  v_can_id uuid;
  v_price int;
  v_total int;
  v_cans_left int;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  -- Khóa dòng profiles trước khi kiểm tra và trừ bình/hạt để hai tab bấm cùng lúc không bị trừ hai lần.
  perform 1 from public.profiles where id = v_uid for update;

  -- Kiểm tra đã cứu trước mọi bước khác để gọi lại khi mất mạng luôn trả already = true.
  if p_day is not null and exists (
    select 1 from public.garden_items
    where user_id = v_uid and used_day = p_day
  ) then
    select coalesce(sum(amount), 0)::int into v_total
    from public.seed_log where user_id = v_uid;
    select count(*)::int into v_cans_left
    from public.garden_items
    where user_id = v_uid and kind = 'streak_can' and used_day is null;
    return jsonb_build_object(
      'total', v_total,
      'cans_left', v_cans_left,
      'used_day', p_day,
      'already', true
    );
  end if;

  if p_day is null then
    raise exception 'Thiếu ngày cần cứu';
  end if;
  if p_day >= v_today or p_day < v_today - 30 then
    raise exception 'Chỉ cứu được các ngày trong 30 ngày gần đây trước hôm nay';
  end if;

  -- Tính ngày đúng ngày giống hệt get_written_days, bỏ qua bài nháp và bài đã xóa.
  with items as (
    select entry_date as day, published_at as done_at from public.entries
    where user_id = v_uid and status = 'done' and deleted_at is null
    union all
    select question_date, answered_at from public.answers
    where user_id = v_uid
  ),
  on_time_days as (
    select distinct day from items
    where (done_at at time zone 'Asia/Ho_Chi_Minh')::date = day
  )
  select
    min(day),
    coalesce(bool_or(day = p_day), false)
  into v_first_on_time, v_is_on_time
  from on_time_days;

  if v_is_on_time then
    raise exception 'Ngày này đã được tính đúng ngày rồi';
  end if;
  if v_first_on_time is null or p_day <= v_first_on_time then
    raise exception 'Chỉ cứu được ngày sau ngày viết đúng ngày đầu tiên';
  end if;

  select id into v_can_id
  from public.garden_items
  where user_id = v_uid and kind = 'streak_can' and used_day is null
  order by created_at asc, id asc
  limit 1;

  if v_can_id is not null then
    update public.garden_items
    set used_day = p_day
    where id = v_can_id and user_id = v_uid;
  else
    if not coalesce(p_allow_buy, false) then
      raise exception 'Bạn không còn bình nào';
    end if;

    select price into v_price from public.shop_items where kind = 'streak_can';
    if not found then
      raise exception 'Không có bình tưới trong cửa hàng';
    end if;

    select coalesce(sum(amount), 0)::int into v_total
    from public.seed_log where user_id = v_uid;
    if v_total < v_price then
      raise exception 'Bạn chưa đủ hạt giống';
    end if;

    v_can_id := gen_random_uuid();
    insert into public.seed_log (user_id, reason, ref, amount)
    values (v_uid, 'buy', v_can_id::text, -v_price);

    insert into public.garden_items (id, user_id, kind, is_gift, is_shown, x, used_day)
    values (v_can_id, v_uid, 'streak_can', false, false, null, p_day);
  end if;

  select coalesce(sum(amount), 0)::int into v_total
  from public.seed_log where user_id = v_uid;
  select count(*)::int into v_cans_left
  from public.garden_items
  where user_id = v_uid and kind = 'streak_can' and used_day is null;

  return jsonb_build_object(
    'total', v_total,
    'cans_left', v_cans_left,
    'used_day', p_day,
    'already', false
  );
end $$;

revoke all on function public.rescue_day(date, boolean) from public, anon;
grant execute on function public.rescue_day(date, boolean) to authenticated;

-- 6. get_written_days: giữ nguyên written, on_time, late; thêm saved là các used_day xếp tăng dần.
create or replace function public.get_written_days() returns json
language sql stable security invoker set search_path = ''
as $$
  with items as (
    select entry_date as day, published_at as done_at from public.entries
    where user_id = (select auth.uid()) and status = 'done' and deleted_at is null
    union all
    select question_date, answered_at from public.answers
    where user_id = (select auth.uid())
  ),
  on_time_days as (
    select distinct day from items
    where (done_at at time zone 'Asia/Ho_Chi_Minh')::date = day
  ),
  late_days as (
    select day, min(done_at) as done_at from items
    where (done_at at time zone 'Asia/Ho_Chi_Minh')::date between day + 1 and day + 3
      and day not in (select day from on_time_days)
    group by day
  )
  select json_build_object(
    'written', coalesce((select json_agg(distinct day order by day) from items), '[]'),
    'on_time', coalesce((select json_agg(day order by day) from on_time_days), '[]'),
    'late', coalesce(
      (select json_agg(json_build_object('day', day, 'done_at', done_at) order by day) from late_days),
      '[]'
    ),
    'saved', coalesce(
      (select json_agg(used_day order by used_day)
       from public.garden_items
       where user_id = (select auth.uid()) and used_day is not null),
      '[]'
    )
  )
$$;
