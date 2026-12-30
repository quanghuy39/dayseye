-- Nâng cấp 9 cảm xúc mặc định theo Inside Out 2, hỗ trợ nhiều cảm xúc (1 chủ đạo + nhiều phụ)
-- cho nhật ký và thư tương lai, và lưu danh sách bài báo Vườn Tâm Trí đã đánh dấu.

------------------------------------------------------------
-- 1. THÊM MÀU TÍM XÁM (#9B95C9) CHO CẢM XÚC CHÁN NẢN (ENNUI)
------------------------------------------------------------
do $$
declare
  r record;
begin
  for r in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'moods'
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) ~ '\mcolor\M'
  loop
    execute format('alter table public.moods drop constraint %I', r.conname);
  end loop;

  for r in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'profiles'
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) ~ '\mavatar_color\M'
  loop
    execute format('alter table public.profiles drop constraint %I', r.conname);
  end loop;
end $$;

alter table public.moods
  add constraint moods_color_check check (
    color in (
      '#FDBB2E', '#C6B5F5', '#F6EBCF', '#8FB6EA', '#F0957F', '#C9DB6A', '#F3B8C6', '#7CC4B4',
      '#F59B42', '#E06B68', '#E39ED4', '#A5C9F7', '#B5A08B', '#88B874', '#9B95C9'
    )
  );

alter table public.profiles
  add constraint profiles_avatar_color_check check (
    avatar_color in (
      '#FDBB2E', '#C6B5F5', '#F6EBCF', '#8FB6EA', '#F0957F', '#C9DB6A', '#F3B8C6', '#7CC4B4',
      '#F59B42', '#E06B68', '#E39ED4', '#A5C9F7', '#B5A08B', '#88B874', '#9B95C9'
    )
  );

------------------------------------------------------------
-- 2. CẬP NHẬT BỘ 9 CẢM XÚC INSIDE OUT 2 CHO MỌI TÀI KHOẢN
------------------------------------------------------------
-- Giữ nguyên id của các cảm xúc trùng ý nghĩa (Vui -> Vui vẻ, Buồn -> Buồn bã, Lo lắng -> Lo âu)
-- để bài nhật ký và thư cũ không mất liên kết. Các cảm xúc cũ khác được ẩn đi (is_hidden = true),
-- không xóa dòng nên hoa của các ngày cũ vẫn hiển thị nguyên vẹn.
do $$
declare
  u record;
  v_id uuid;
  v_keep_id uuid;
  v_kept_ids uuid[];
  v_spec record;
begin
  for u in select id from public.profiles loop
    -- Giữ tạm 1 cảm xúc đang hoạt động để không vi phạm trigger "Phải còn ít nhất một cảm xúc",
    -- đồng thời ẩn các cảm xúc cũ khác để không chạm giới hạn tối đa 10 khi thêm đủ bộ 9 mới.
    select id into v_keep_id
    from public.moods
    where user_id = u.id and not is_hidden
    order by position, id
    limit 1;

    update public.moods
    set is_hidden = true, position = position + 100
    where user_id = u.id and (v_keep_id is null or id <> v_keep_id);

    v_kept_ids := '{}';

    for v_spec in
      select * from (values
        (1, 'Vui vẻ',   'cuc', '#FDBB2E', 'cuoi',  array['Vui vẻ', 'Vui']),
        (2, 'Buồn bã',  'sen', '#8FB6EA', 'buon',  array['Buồn bã', 'Buồn']),
        (3, 'Tức giận', 'sao', '#E06B68', 'gian',  array['Tức giận', 'Giận', 'Bực mình']),
        (4, 'Sợ hãi',   'cam', '#C6B5F5', 'ngac',  array['Sợ hãi', 'Sợ']),
        (5, 'Khó chịu', 'mai', '#88B874', 'thang', array['Khó chịu', 'Chán ghét']),
        (6, 'Lo âu',    'sao', '#F59B42', 'lo',    array['Lo âu', 'Lo lắng']),
        (7, 'Ghen tị',  'cuc', '#7CC4B4', 'nhe',   array['Ghen tị']),
        (8, 'Xấu hổ',   'mai', '#F3B8C6', 'yeu',   array['Xấu hổ', 'Ngượng']),
        (9, 'Chán nản', 'cam', '#9B95C9', 'met',   array['Chán nản', 'Mệt mỏi'])
      ) as t(pos, name, flower, color, face, aliases)
    loop
      select id into v_id
      from public.moods
      where user_id = u.id and name = any(v_spec.aliases)
      order by position, id
      limit 1;

      if v_id is not null then
        update public.moods
        set name = v_spec.name,
            flower = v_spec.flower,
            color = v_spec.color,
            face = v_spec.face,
            position = v_spec.pos,
            is_hidden = false
        where id = v_id;
        v_kept_ids := array_append(v_kept_ids, v_id);
      else
        insert into public.moods (user_id, name, flower, color, face, position, is_hidden)
        values (u.id, v_spec.name, v_spec.flower, v_spec.color, v_spec.face, v_spec.pos, false)
        returning id into v_id;
        v_kept_ids := array_append(v_kept_ids, v_id);
      end if;
    end loop;

    -- Ẩn cảm xúc giữ tạm ban đầu nếu nó không nằm trong 9 cảm xúc mới.
    if v_keep_id is not null and not (v_keep_id = any(v_kept_ids)) then
      update public.moods
      set is_hidden = true, position = position + 100
      where id = v_keep_id;
    end if;
  end loop;
end $$;

-- Cập nhật handle_new_user để tài khoản mới tạo sẵn 9 cảm xúc Inside Out 2.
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
    (new.id, 'Vui vẻ',   'cuc', '#FDBB2E', 'cuoi',  1),
    (new.id, 'Buồn bã',  'sen', '#8FB6EA', 'buon',  2),
    (new.id, 'Tức giận', 'sao', '#E06B68', 'gian',  3),
    (new.id, 'Sợ hãi',   'cam', '#C6B5F5', 'ngac',  4),
    (new.id, 'Khó chịu', 'mai', '#88B874', 'thang', 5),
    (new.id, 'Lo âu',    'sao', '#F59B42', 'lo',    6),
    (new.id, 'Ghen tị',  'cuc', '#7CC4B4', 'nhe',   7),
    (new.id, 'Xấu hổ',   'mai', '#F3B8C6', 'yeu',   8),
    (new.id, 'Chán nản', 'cam', '#9B95C9', 'met',   9);

  insert into public.note_kinds (user_id, name, color, position) values
    (new.id, 'Nhắc mình', '#FFE09A', 1),
    (new.id, 'Động viên', '#F3B8C6', 2),
    (new.id, 'Biết ơn',   '#C9DDF5', 3);

  return new;
end $$;

------------------------------------------------------------
-- 3. CỘT CẢM XÚC PHỤ (secondary_mood_ids) CHO entries, letters, drafts
------------------------------------------------------------
alter table public.entries
  add column secondary_mood_ids uuid[] not null default '{}';

alter table public.letters
  add column secondary_mood_ids uuid[] not null default '{}';

alter table public.drafts
  add column secondary_mood_ids uuid[] not null default '{}';

-- Trigger đảm bảo mọi cảm xúc phụ thuộc đúng tài khoản của dòng đó, không trùng nhau và không trùng cảm xúc chủ đạo.
create function public.validate_secondary_moods() returns trigger
language plpgsql set search_path = ''
as $$
declare
  v_clean uuid[];
  v_bad int;
begin
  if new.secondary_mood_ids is null or array_length(new.secondary_mood_ids, 1) is null then
    new.secondary_mood_ids := '{}';
    return new;
  end if;

  -- Nếu chưa có cảm xúc chủ đạo thì không lưu cảm xúc phụ.
  if new.mood_id is null then
    new.secondary_mood_ids := '{}';
    return new;
  end if;

  -- Loại bỏ phần tử null, trùng với mood_id hoặc trùng lặp, giữ nguyên thứ tự chọn.
  select coalesce(array_agg(mid order by first_ord), '{}')
  into v_clean
  from (
    select mid, min(ord) as first_ord
    from unnest(new.secondary_mood_ids) with ordinality as t(mid, ord)
    where mid is not null and mid <> new.mood_id
    group by mid
  ) sub;

  -- Mọi cảm xúc phụ phải thuộc đúng user_id của dòng này (chống chèn id cảm xúc của người khác).
  if array_length(v_clean, 1) is not null then
    select count(*) into v_bad
    from unnest(v_clean) as m(mid)
    where not exists (
      select 1 from public.moods mo where mo.id = m.mid and mo.user_id = new.user_id
    );
    if v_bad > 0 then
      raise exception 'Cảm xúc phụ không hợp lệ';
    end if;
  end if;

  new.secondary_mood_ids := v_clean;
  return new;
end $$;

create trigger check_entries_secondary_moods
before insert or update of mood_id, secondary_mood_ids on public.entries
for each row execute function public.validate_secondary_moods();

create trigger check_letters_secondary_moods
before insert or update of mood_id, secondary_mood_ids on public.letters
for each row execute function public.validate_secondary_moods();

create trigger check_drafts_secondary_moods
before insert or update of mood_id, secondary_mood_ids on public.drafts
for each row execute function public.validate_secondary_moods();

grant insert (secondary_mood_ids), update (secondary_mood_ids) on public.entries to authenticated;
grant insert (secondary_mood_ids), update (secondary_mood_ids) on public.drafts to authenticated;

-- Cập nhật seal_letter thêm tham số p_secondary_mood_ids (có default '{}' để tương thích ngược).
drop function public.seal_letter(uuid, text, text, date, uuid);

create function public.seal_letter(
  p_id uuid,
  p_title text,
  p_content text,
  p_open_date date,
  p_mood_id uuid default null,
  p_secondary_mood_ids uuid[] default '{}'
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  is_mine boolean;
begin
  if auth.uid() is null then
    raise exception 'Chưa đăng nhập';
  end if;

  if not exists (select 1 from public.letters where id = p_id and user_id = auth.uid()) then
    if p_open_date is null or p_open_date <= public.today_vn() then
      raise exception 'Ngày mở sớm nhất là ngày mai';
    end if;
    insert into public.letters (id, user_id, title, open_date, mood_id, secondary_mood_ids)
    values (p_id, auth.uid(), p_title, p_open_date, p_mood_id, coalesce(p_secondary_mood_ids, '{}'))
    on conflict (id) do nothing;

    if found then
      insert into public.letter_contents (letter_id, user_id, content)
      values (p_id, auth.uid(), p_content);
    else
      select user_id = auth.uid() into is_mine from public.letters where id = p_id;
      if is_mine is not true then
        raise exception 'Không niêm phong được thư này';
      end if;
    end if;
  end if;

  delete from public.drafts where id = p_id and user_id = auth.uid();
  return p_id;
end $$;

revoke execute on function public.seal_letter(uuid, text, text, date, uuid, uuid[]) from public;
grant execute on function public.seal_letter(uuid, text, text, date, uuid, uuid[]) to authenticated;

------------------------------------------------------------
-- 4. LƯU BÀI BÁO "VƯỜN TÂM TRÍ" TRÊN HỒ SƠ NGƯỜI DÙNG
------------------------------------------------------------
alter table public.profiles
  add column saved_gazette_ids text[] not null default '{}';

grant update (saved_gazette_ids) on public.profiles to authenticated;
