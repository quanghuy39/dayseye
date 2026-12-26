-- Giai đoạn 9, phần A (gồm cả phần database mà phần B sẽ dùng):
--   shop_items, seed_log, garden_items, mở rộng characters (thêm 8 loại),
--   thêm flower_taps và apple_drops vào profiles, các hàm RPC (collect_seeds, buy_item,
--   sell_item, open_pond, update_item, get_special_progress, add_taps),
--   và cập nhật backup_rows thêm seed_log, garden_items.
-- KHÔNG gắn trigger nào vào entries và answers để việc lưu nhật ký không bị ảnh hưởng bởi hạt giống.

-- 1. Bảng shop_items: bảng giá chung của 5 nhân vật khu vườn và 12 món ao sen.
create table public.shop_items (
  kind text primary key,
  place text not null check (place in ('garden', 'pond')),
  role text not null check (role in ('animal', 'decor')),
  price int not null check (price > 0),
  min_days int not null default 0 check (min_days >= 0),
  position int not null
);

insert into public.shop_items (kind, place, role, price, min_days, position) values
  -- Nhân vật khu vườn (mục 2.19): min_days là mốc chuỗi, kiểm tra qua bảng characters.
  ('butterfly', 'garden', 'animal', 20, 3, 1),
  ('bee',       'garden', 'animal', 30, 7, 2),
  ('snail',     'garden', 'animal', 40, 14, 3),
  ('bird',      'garden', 'animal', 60, 30, 4),
  ('rabbit',    'garden', 'animal', 90, 60, 5),
  -- Con vật dưới ao (mục 2.18): min_days là tổng số ngày đã viết.
  ('goldfish',  'pond',   'animal', 5,  30, 10),
  ('tadpole',   'pond',   'animal', 5,  40, 11),
  ('duck',      'pond',   'animal', 10, 50, 12),
  ('crab',      'pond',   'animal', 8,  70, 13),
  ('turtle',    'pond',   'animal', 15, 90, 14),
  ('koi',       'pond',   'animal', 20, 200, 15),
  -- Phụ kiện dưới ao (mục 2.18): tất cả mở từ 30 ngày.
  ('weed',      'pond',   'decor',  3,  30, 20),
  ('pebble',    'pond',   'decor',  3,  30, 21),
  ('lily',      'pond',   'decor',  4,  30, 22),
  ('glow',      'pond',   'decor',  6,  30, 23),
  ('chest',     'pond',   'decor',  8,  30, 24),
  ('castle',    'pond',   'decor',  10, 30, 25);

alter table public.shop_items enable row level security;
revoke all on public.shop_items from public, anon, authenticated;
grant select on public.shop_items to authenticated;
create policy "đọc bảng giá cửa hàng" on public.shop_items
  for select to authenticated using (true);

-- 2. Bảng seed_log: sổ ghi mọi khoản cộng/trừ hạt giống. Không trùng (user_id, reason, ref).
--    Người dùng chỉ đọc dòng của mình, không thêm/sửa/xóa thẳng được.
create table public.seed_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  reason text not null check (reason in ('entry', 'answer', 'character', 'buy', 'sell')),
  ref text not null,
  amount int not null,
  created_at timestamptz not null default now(),
  unique (user_id, reason, ref)
);
create index on public.seed_log (user_id);

alter table public.seed_log enable row level security;
revoke all on public.seed_log from public, anon, authenticated;
grant select on public.seed_log to authenticated;
create policy "đọc sổ hạt của mình" on public.seed_log
  for select to authenticated using (user_id = (select auth.uid()));

-- 3. Bảng garden_items: nhân vật mua thêm và mọi đồ dưới ao (kể cả cá vàng tặng).
--    id do web đặt để gọi lại buy_item không tạo trùng.
--    Người dùng chỉ đọc dòng của mình, không thêm/sửa/xóa thẳng được.
create table public.garden_items (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null references public.shop_items (kind),
  is_gift boolean not null default false,
  is_shown boolean not null default true,
  x double precision check (x is null or (x >= 0 and x <= 1)),
  created_at timestamptz not null default now()
);
create index on public.garden_items (user_id);

alter table public.garden_items enable row level security;
revoke all on public.garden_items from public, anon, authenticated;
grant select on public.garden_items to authenticated;
create policy "đọc đồ vườn và ao của mình" on public.garden_items
  for select to authenticated using (user_id = (select auth.uid()));

-- 4. Mở rộng bảng characters: thêm 8 nhân vật đặc biệt (mục 2.20).
alter table public.characters drop constraint characters_kind_check;
alter table public.characters add constraint characters_kind_check check (
  kind in (
    'butterfly', 'bee', 'snail', 'bird', 'rabbit',
    'frog', 'pigeon', 'ladybug', 'hedgehog', 'dragonfly', 'squirrel', 'owl', 'chick'
  )
);

-- 5. Mở rộng bảng profiles: thêm flower_taps và apple_drops (cho phép NULL để khôi phục file cũ).
--    KHÔNG cấp grant update để người dùng không ghi thẳng được, chỉ cập nhật qua add_taps.
alter table public.profiles
  add column flower_taps int default 0 check (flower_taps is null or flower_taps >= 0),
  add column apple_drops int default 0 check (apple_drops is null or apple_drops >= 0);

-- 6. Hàm collect_seeds: tìm trong entries, answers, characters những khoản chưa có trong seed_log
--    rồi cộng thêm. Bỏ qua bài nháp và bài đã xóa, dùng đúng logic ngày như get_written_days.
create or replace function public.collect_seeds() returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_added jsonb;
  v_total int;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  -- Khóa dòng profiles của người gọi để tránh hai tab gọi cùng lúc tính lệch.
  perform 1 from public.profiles where id = v_uid for update;

  with
    entry_days as (
      select
        entry_date as day,
        bool_or((published_at at time zone 'Asia/Ho_Chi_Minh')::date = entry_date) as has_on_time,
        bool_or((published_at at time zone 'Asia/Ho_Chi_Minh')::date between entry_date + 1 and entry_date + 3) as has_late
      from public.entries
      where user_id = v_uid and status = 'done' and deleted_at is null
      group by entry_date
    ),
    answer_days as (
      select
        question_date as day,
        (answered_at at time zone 'Asia/Ho_Chi_Minh')::date = question_date as is_on_time,
        (answered_at at time zone 'Asia/Ho_Chi_Minh')::date between question_date + 1 and question_date + 3 as is_late
      from public.answers
      where user_id = v_uid
    ),
    candidates as (
      select 'entry'::text as reason, day::text as ref, case when has_on_time then 5 else 2 end as amount
      from entry_days
      where has_on_time or has_late
      union all
      select 'answer'::text, day::text, case when is_on_time then 3 else 1 end
      from answer_days
      where is_on_time or is_late
      union all
      select 'character'::text, kind, 10
      from public.characters
      where user_id = v_uid
    ),
    inserted as (
      insert into public.seed_log (user_id, reason, ref, amount)
      select v_uid, reason, ref, amount from candidates
      on conflict (user_id, reason, ref) do nothing
      returning reason, ref, amount
    )
  select coalesce(jsonb_agg(jsonb_build_object('reason', reason, 'ref', ref, 'amount', amount) order by reason, ref), '[]'::jsonb)
  into v_added
  from inserted;

  select coalesce(sum(amount), 0)::int into v_total
  from public.seed_log
  where user_id = v_uid;

  return jsonb_build_object('total', v_total, 'added', v_added);
end $$;

-- 7. Hàm buy_item: mua nhân vật vườn hoặc đồ ao sen. Gọi lại cùng p_id thì không mua lần nữa.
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

-- 8. Hàm sell_item: bán lại món đồ không phải quà tặng, nhận nửa giá làm tròn xuống.
create or replace function public.sell_item(p_id uuid) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_item public.garden_items%rowtype;
  v_price int;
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

  select price into v_price from public.shop_items where kind = v_item.kind;
  v_refund := floor(v_price / 2.0)::int;

  insert into public.seed_log (user_id, reason, ref, amount)
  values (v_uid, 'sell', p_id::text, v_refund);

  delete from public.garden_items where id = p_id and user_id = v_uid;

  select coalesce(sum(amount), 0)::int into v_total from public.seed_log where user_id = v_uid;
  return jsonb_build_object('total', v_total, 'sold', true, 'refund', v_refund);
end $$;

-- 9. Hàm open_pond: mở trang Ao sen. Đủ 30 ngày viết thì tặng 1 cá vàng nếu chưa từng tặng.
create or replace function public.open_pond() returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_written_days int;
  v_gifted boolean := false;
  v_total int;
  v_items jsonb;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  perform 1 from public.profiles where id = v_uid for update;

  select count(distinct day)::int into v_written_days
  from (
    select entry_date as day from public.entries
    where user_id = v_uid and status = 'done' and deleted_at is null
    union all
    select question_date from public.answers
    where user_id = v_uid
  ) w;

  if v_written_days >= 30 and not exists (
    select 1 from public.garden_items where user_id = v_uid and kind = 'goldfish' and is_gift = true
  ) then
    insert into public.garden_items (id, user_id, kind, is_gift, is_shown, x)
    values (gen_random_uuid(), v_uid, 'goldfish', true, true, null);
    v_gifted := true;
  end if;

  select coalesce(sum(amount), 0)::int into v_total from public.seed_log where user_id = v_uid;

  select coalesce(jsonb_agg(to_jsonb(gi) order by gi.created_at, gi.id), '[]'::jsonb)
  into v_items
  from public.garden_items gi
  join public.shop_items si on si.kind = gi.kind
  where gi.user_id = v_uid and si.place = 'pond';

  return jsonb_build_object(
    'written_days', v_written_days,
    'total', v_total,
    'items', v_items,
    'gifted', v_gifted
  );
end $$;

-- 10. Hàm update_item: cất, thả hoặc dời vị trí x của phụ kiện dưới ao.
create or replace function public.update_item(
  p_id uuid,
  p_is_shown boolean default null,
  p_x double precision default null
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_item public.garden_items%rowtype;
  v_shop public.shop_items%rowtype;
  v_new_shown boolean;
  v_new_x double precision;
  v_shown_count int;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;
  if p_id is null then
    raise exception 'Thiếu mã món đồ';
  end if;

  perform 1 from public.profiles where id = v_uid for update;

  select * into v_item from public.garden_items where id = p_id and user_id = v_uid;
  if not found then
    raise exception 'Không tìm thấy món đồ này';
  end if;

  select * into v_shop from public.shop_items where kind = v_item.kind;
  v_new_shown := coalesce(p_is_shown, v_item.is_shown);
  v_new_x := coalesce(p_x, v_item.x);

  if v_shop.place = 'pond' and v_new_shown = true and v_item.is_shown = false then
    select count(*)::int into v_shown_count
    from public.garden_items gi
    join public.shop_items si on si.kind = gi.kind
    where gi.user_id = v_uid and si.place = 'pond' and si.role = v_shop.role and gi.is_shown = true;

    if v_shop.role = 'animal' and v_shown_count >= 14 then
      raise exception 'Ao đã đủ 14 con vật, cất bớt một con nhé';
    end if;
    if v_shop.role = 'decor' and v_shown_count >= 12 then
      raise exception 'Ao đã đủ 12 phụ kiện, cất bớt một món nhé';
    end if;
  end if;

  if v_shop.place = 'pond' and v_shop.role = 'decor' and v_new_x is not null then
    if v_new_x < 0 or v_new_x > 1 then
      raise exception 'Vị trí phụ kiện không hợp lệ';
    end if;
  elsif not (v_shop.place = 'pond' and v_shop.role = 'decor') then
    v_new_x := null;
  end if;

  update public.garden_items
  set is_shown = v_new_shown, x = v_new_x
  where id = p_id and user_id = v_uid
  returning * into v_item;

  return to_jsonb(v_item);
end $$;

-- 11. Hàm get_special_progress: trả về các con số tiến độ nhân vật đặc biệt (mục 2.20),
--     trừ số ngày được tưới (tính ở src/lib/garden.js).
create or replace function public.get_special_progress() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_opened_letters int;
  v_max_month_moods int;
  v_answers_count int;
  v_flower_taps int;
  v_apple_drops int;
  v_night_days int;
  v_morning_days int;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  select count(*)::int into v_opened_letters
  from public.letters
  where user_id = v_uid and deleted_at is null and opened_at is not null;

  select coalesce(max(mood_count), 0)::int into v_max_month_moods
  from (
    select to_char(entry_date, 'YYYY-MM') as ym, count(distinct mood_id)::int as mood_count
    from public.entries
    where user_id = v_uid and status = 'done' and deleted_at is null and mood_id is not null
    group by to_char(entry_date, 'YYYY-MM')
  ) m;

  select count(*)::int into v_answers_count
  from public.answers
  where user_id = v_uid;

  select coalesce(flower_taps, 0), coalesce(apple_drops, 0)
  into v_flower_taps, v_apple_drops
  from public.profiles
  where id = v_uid;

  -- Giờ viết lấy theo published_at ở múi giờ Hà Nội. Từ 0:00 đến 4:59 tính vào đêm hôm trước.
  select
    count(distinct case
      when extract(hour from local_ts) >= 22 then local_ts::date
      when extract(hour from local_ts) < 5 then (local_ts::date - 1)
    end)::int,
    count(distinct case
      when extract(hour from local_ts) between 5 and 6 then local_ts::date
    end)::int
  into v_night_days, v_morning_days
  from (
    select (published_at at time zone 'Asia/Ho_Chi_Minh') as local_ts
    from public.entries
    where user_id = v_uid and status = 'done' and deleted_at is null and published_at is not null
  ) t;

  return jsonb_build_object(
    'opened_letters', v_opened_letters,
    'max_month_moods', v_max_month_moods,
    'answers_count', v_answers_count,
    'flower_taps', coalesce(v_flower_taps, 0),
    'apple_drops', coalesce(v_apple_drops, 0),
    'night_days', v_night_days,
    'morning_days', v_morning_days
  );
end $$;

-- 12. Hàm add_taps: cộng dồn số lần chạm hoa và làm rụng táo (mỗi lần từ 0 đến 50).
create or replace function public.add_taps(p_flowers int default 0, p_apples int default 0) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_f int := coalesce(p_flowers, 0);
  v_a int := coalesce(p_apples, 0);
  v_flower_taps int;
  v_apple_drops int;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;
  if v_f < 0 or v_f > 50 or v_a < 0 or v_a > 50 then
    raise exception 'Số lần chạm không hợp lệ (chỉ nhận từ 0 đến 50)';
  end if;

  update public.profiles
  set
    flower_taps = coalesce(flower_taps, 0) + v_f,
    apple_drops = coalesce(apple_drops, 0) + v_a
  where id = v_uid
  returning coalesce(flower_taps, 0), coalesce(apple_drops, 0)
  into v_flower_taps, v_apple_drops;

  return jsonb_build_object('flower_taps', v_flower_taps, 'apple_drops', v_apple_drops);
end $$;

-- Chỉ cho người đã đăng nhập gọi các hàm trên.
revoke all on function public.collect_seeds() from public, anon;
grant execute on function public.collect_seeds() to authenticated;

revoke all on function public.buy_item(uuid, text, boolean, double precision) from public, anon;
grant execute on function public.buy_item(uuid, text, boolean, double precision) to authenticated;

revoke all on function public.sell_item(uuid) from public, anon;
grant execute on function public.sell_item(uuid) to authenticated;

revoke all on function public.open_pond() from public, anon;
grant execute on function public.open_pond() to authenticated;

revoke all on function public.update_item(uuid, boolean, double precision) from public, anon;
grant execute on function public.update_item(uuid, boolean, double precision) to authenticated;

revoke all on function public.get_special_progress() from public, anon;
grant execute on function public.get_special_progress() to authenticated;

revoke all on function public.add_taps(int, int) from public, anon;
grant execute on function public.add_taps(int, int) to authenticated;

-- 13. Cập nhật backup_rows thêm seed_log và garden_items.
create or replace function public.backup_rows(p_token text, p_table text, p_after text default null) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  key text := case p_table when 'letter_contents' then 'letter_id' else 'id' end;
  source text := format('select * from public.%I', p_table);
  result jsonb;
begin
  if p_token is null or not exists (
    select 1 from public.backup_access
    where token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
  ) then
    raise exception 'Sai mã sao lưu' using errcode = '42501';
  end if;
  if p_table is null or p_table not in (
    'profiles', 'characters', 'seed_log', 'garden_items', 'categories', 'moods',
    'entries', 'answers', 'letters', 'letter_contents', 'drafts', 'app_settings'
  ) then
    raise exception 'Không có bảng này trong danh sách sao lưu';
  end if;

  if p_table = 'profiles' then
    source := 'select p.*, u.email from public.profiles p join auth.users u on u.id = p.id';
  end if;

  execute format(
    'select coalesce(jsonb_agg(to_jsonb(page)), ''[]'') from (
       select * from (%s) source
       where $1 is null or %2$I::text collate "C" > $1
       order by %2$I::text collate "C" limit 500
     ) page', source, key)
  into result using p_after;

  return jsonb_build_object(
    'rows', result,
    'counts', jsonb_build_object(
      'profiles', (select count(*) from public.profiles),
      'characters', (select count(*) from public.characters),
      'seed_log', (select count(*) from public.seed_log),
      'garden_items', (select count(*) from public.garden_items),
      'categories', (select count(*) from public.categories),
      'moods', (select count(*) from public.moods),
      'entries', (select count(*) from public.entries),
      'answers', (select count(*) from public.answers),
      'letters', (select count(*) from public.letters),
      'letter_contents', (select count(*) from public.letter_contents),
      'drafts', (select count(*) from public.drafts),
      'app_settings', (select count(*) from public.app_settings)
    )
  );
end $$;
