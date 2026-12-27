-- Giai đoạn 13, Chặng 3 (mục 2.11, 2.29, 6):
--   - Thêm 4 cột cho phép null trên public.profiles: daily_note_on, daily_note_unlocked, daily_note_day, month_greeted.
--   - Tạo 3 bảng mới: note_kinds, notes, achievements (có RLS, quyền tối thiểu, khóa ngoại kèm user_id).
--   - Tạo 3 loại lời nhắc mặc định cho tài khoản đang có và cập nhật handle_new_user cho tài khoản mới.
--   - Tạo 3 hàm RPC: delete_note_kind, claim_daily_note, claim_month_greeting.
--   - Cập nhật backup_rows thêm note_kinds, notes, achievements.
-- KHÔNG gắn trigger nào vào entries hay answers.

------------------------------------------------------------
-- 1. Mở rộng bảng profiles (cho phép null để khôi phục file cũ)
------------------------------------------------------------
alter table public.profiles
  add column daily_note_on boolean,
  add column daily_note_unlocked boolean,
  add column daily_note_day date,
  add column month_greeted text check (month_greeted is null or month_greeted ~ '^\d{4}-\d{2}$');

-- Chỉ cho người dùng tự đổi công tắc bật/tắt và cờ mở khóa.
-- daily_note_day và month_greeted chỉ ghi qua claim_daily_note / claim_month_greeting.
grant update (daily_note_on, daily_note_unlocked) on public.profiles to authenticated;

------------------------------------------------------------
-- 2. Ba bảng mới: note_kinds, notes, achievements
------------------------------------------------------------
create table public.note_kinds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 20),
  color text not null check (color in (
    '#FFE09A', '#F3B8C6', '#C9DDF5', '#DDE3B5', '#E3DAFF', '#F7C3A8', '#BFE3DA', '#FFFDF6'
  )),
  position int not null default 0,
  unique (id, user_id)
);
create index on public.note_kinds (user_id, position);

alter table public.note_kinds enable row level security;
revoke all on public.note_kinds from public, anon, authenticated;
grant select, insert (name, color, position), update (name, color, position)
  on public.note_kinds to authenticated;

create policy "quản lý loại lời nhắc của mình" on public.note_kinds
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create function public.check_note_kind() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.name := btrim(new.name);
  if tg_op = 'INSERT' then
    -- Khóa hồ sơ để hai lần thêm cùng lúc không vượt quá 12 loại.
    perform 1 from public.profiles where id = new.user_id for update;
    if (select count(*) from public.note_kinds where user_id = new.user_id) >= 12 then
      raise exception 'Tối đa 12 loại lời nhắc';
    end if;
  end if;
  return new;
end $$;

create trigger check_note_kind before insert or update on public.note_kinds
for each row execute function public.check_note_kind();

create table public.notes (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind_id uuid not null,
  content text not null check (char_length(btrim(content)) between 1 and 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (kind_id, user_id) references public.note_kinds (id, user_id) on delete cascade
);
create index on public.notes (user_id, created_at desc);
create index on public.notes (kind_id, user_id);

alter table public.notes enable row level security;
revoke all on public.notes from public, anon, authenticated;
grant select, insert (id, kind_id, content), update (kind_id, content), delete
  on public.notes to authenticated;

create policy "quản lý lời nhắc của mình" on public.notes
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create function public.check_note() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.content := btrim(new.content);
  if tg_op = 'UPDATE' then
    new.updated_at := now();
  end if;
  return new;
end $$;

create trigger check_note before insert or update on public.notes
for each row execute function public.check_note();

create table public.achievements (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 100),
  happened_on date not null,
  detail text not null default '' check (char_length(detail) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.achievements (user_id, happened_on desc, created_at desc);

alter table public.achievements enable row level security;
revoke all on public.achievements from public, anon, authenticated;
grant select, insert (id, title, happened_on, detail), update (title, happened_on, detail), delete
  on public.achievements to authenticated;

create policy "quản lý thành tựu của mình" on public.achievements
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create function public.check_achievement() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.title := btrim(new.title);
  new.detail := btrim(coalesce(new.detail, ''));
  if new.happened_on > (now() at time zone 'Asia/Ho_Chi_Minh')::date then
    raise exception 'Không thể chọn ngày tương lai';
  end if;
  if tg_op = 'UPDATE' then
    new.updated_at := now();
  end if;
  return new;
end $$;

create trigger check_achievement before insert or update on public.achievements
for each row execute function public.check_achievement();

------------------------------------------------------------
-- 3. Tạo 3 loại mặc định cho tài khoản đang có & handle_new_user
------------------------------------------------------------
insert into public.note_kinds (user_id, name, color, position)
select p.id, k.name, k.color, k.position
from public.profiles p
cross join (values
  ('Nhắc mình', '#FFE09A', 1),
  ('Động viên', '#F3B8C6', 2),
  ('Biết ơn',   '#C9DDF5', 3)
) as k(name, color, position)
where not exists (
  select 1 from public.note_kinds nk where nk.user_id = p.id
);

-- Giữ nguyên mọi việc cũ của handle_new_user, chỉ thêm 3 loại lời nhắc mặc định.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  user_limit int;
begin
  select max_users into user_limit from public.app_settings where id = 1 for update;

  if (select count(*) from auth.users) > user_limit then
    raise exception 'Web đã đủ người dùng';
  end if;

  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''));

  insert into public.categories (user_id, name, color, is_default)
  values (new.id, 'Cá nhân', '#F3D3CC', true);

  insert into public.moods (user_id, name, flower, color, face, position) values
    (new.id, 'Vui',         'cuc', '#FDBB2E', 'cuoi',  1),
    (new.id, 'Bình yên',    'mai', '#C6B5F5', 'nhe',   2),
    (new.id, 'Bình thường', 'cam', '#F6EBCF', 'thang', 3),
    (new.id, 'Buồn',        'sen', '#8FB6EA', 'buon',  4),
    (new.id, 'Lo lắng',     'sao', '#F0957F', 'lo',    5);

  insert into public.note_kinds (user_id, name, color, position) values
    (new.id, 'Nhắc mình', '#FFE09A', 1),
    (new.id, 'Động viên', '#F3B8C6', 2),
    (new.id, 'Biết ơn',   '#C9DDF5', 3);

  return new;
end $$;

------------------------------------------------------------
-- 4. Ba hàm RPC mới
------------------------------------------------------------
create function public.delete_note_kind(p_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_fallback_id uuid;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  perform 1 from public.profiles where id = v_uid for update;

  if not exists (select 1 from public.note_kinds where id = p_id and user_id = v_uid) then
    raise exception 'Không tìm thấy loại lời nhắc';
  end if;

  select id into v_fallback_id
  from public.note_kinds
  where user_id = v_uid and id <> p_id
  order by position, id
  limit 1;

  if v_fallback_id is null then
    raise exception 'Phải còn ít nhất một loại lời nhắc';
  end if;

  update public.notes set kind_id = v_fallback_id
  where user_id = v_uid and kind_id = p_id;

  delete from public.note_kinds
  where user_id = v_uid and id = p_id;
end $$;

create function public.claim_daily_note() returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_last date;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  select daily_note_day into v_last from public.profiles where id = v_uid for update;
  if v_last is distinct from v_today then
    update public.profiles set daily_note_day = v_today where id = v_uid;
    return true;
  end if;
  return false;
end $$;

create function public.claim_month_greeting() returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_month text := to_char((now() at time zone 'Asia/Ho_Chi_Minh')::date, 'YYYY-MM');
  v_last text;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  select month_greeted into v_last from public.profiles where id = v_uid for update;
  if v_last is distinct from v_month then
    update public.profiles set month_greeted = v_month where id = v_uid;
    return true;
  end if;
  return false;
end $$;

revoke all on function public.delete_note_kind(uuid) from public, anon;
grant execute on function public.delete_note_kind(uuid) to authenticated;

revoke all on function public.claim_daily_note() from public, anon;
grant execute on function public.claim_daily_note() to authenticated;

revoke all on function public.claim_month_greeting() from public, anon;
grant execute on function public.claim_month_greeting() to authenticated;

------------------------------------------------------------
-- 5. Cập nhật backup_rows (lấy bản mới nhất ở 20261226140000 làm gốc)
------------------------------------------------------------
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
    'entries', 'answers', 'letters', 'letter_contents', 'drafts',
    'note_kinds', 'notes', 'achievements', 'app_settings'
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
      'note_kinds', (select count(*) from public.note_kinds),
      'notes', (select count(*) from public.notes),
      'achievements', (select count(*) from public.achievements),
      'app_settings', (select count(*) from public.app_settings)
    )
  );
end $$;
