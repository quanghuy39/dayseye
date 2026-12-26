-- Giai đoạn 8, phần A: tưới cây (thêm late vào get_written_days), bảng characters,
-- hai cột mới trong profiles (show_characters, table_bouquet), và thêm characters vào backup_rows.

-- 1. Cập nhật get_written_days: giữ nguyên written và on_time, thêm late: [{ day, done_at }].
--    late là các ngày KHÔNG đúng ngày nhưng có bài hoàn thành (chưa xóa) hoặc câu trả lời
--    hoàn thành từ ngày D+1 đến hết D+3 theo giờ Việt Nam. done_at là giờ sớm nhất trong khoảng đó.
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
    )
  )
$$;

-- 2. Bảng characters: lưu các nhân vật đã mở khóa của từng người dùng.
--    user_id tự điền là người đang đăng nhập, không cho đổi kind/unlocked_at, không cho xóa.
create table public.characters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('butterfly', 'bee', 'snail', 'bird', 'rabbit')),
  unlocked_at timestamptz not null default now(),
  is_shown boolean not null default true,
  unique (user_id, kind)
);
create index on public.characters (user_id);

alter table public.characters enable row level security;
revoke all on public.characters from public, anon, authenticated;
grant select, insert (kind), update (is_shown) on public.characters to authenticated;

create policy "đọc nhân vật của mình" on public.characters
  for select to authenticated using (user_id = (select auth.uid()));
create policy "thêm nhân vật của mình" on public.characters
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "sửa trạng thái hiện nhân vật của mình" on public.characters
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- 3. Thêm show_characters và table_bouquet vào profiles.
--    show_characters cho phép NULL (web coi NULL như true) để khôi phục file sao lưu cũ không bị lỗi.
--    table_bouquet để dành cho phần B (dạng YYYY-MM, có thể trống).
alter table public.profiles
  add column show_characters boolean default true,
  add column table_bouquet text check (table_bouquet is null or table_bouquet ~ '^\d{4}-(0[1-9]|1[0-2])$');

grant update (show_characters, table_bouquet) on public.profiles to authenticated;

-- 4. Sao lưu thêm bảng characters.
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
    'profiles', 'characters', 'categories', 'moods', 'entries', 'answers', 'letters', 'letter_contents', 'drafts', 'app_settings'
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
