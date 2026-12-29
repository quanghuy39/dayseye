-- Mở rộng cảm xúc: tối đa 10 cảm xúc đang dùng mỗi tài khoản, 14 màu hoa và 10 biểu cảm gương mặt.
-- Giữ nguyên dữ liệu cũ; chỉ nới check constraint và thêm trigger chặn vượt 10 cảm xúc đang dùng.

do $$
declare
  r record;
begin
  -- Xóa check constraint cũ gắn với moods.color và moods.face (không phụ thuộc tên tự sinh).
  for r in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'moods'
      and c.contype = 'c'
      and (
        pg_get_constraintdef(c.oid) ~ '\mcolor\M'
        or pg_get_constraintdef(c.oid) ~ '\mface\M'
      )
  loop
    execute format('alter table public.moods drop constraint %I', r.conname);
  end loop;

  -- Xóa check constraint cũ gắn với profiles.avatar_color.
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
      '#F59B42', '#E06B68', '#E39ED4', '#A5C9F7', '#B5A08B', '#88B874'
    )
  ),
  add constraint moods_face_check check (
    face in ('cuoi', 'nhe', 'thang', 'buon', 'lo', 'rang', 'yeu', 'met', 'gian', 'ngac')
  );

alter table public.profiles
  add constraint profiles_avatar_color_check check (
    avatar_color in (
      '#FDBB2E', '#C6B5F5', '#F6EBCF', '#8FB6EA', '#F0957F', '#C9DB6A', '#F3B8C6', '#7CC4B4',
      '#F59B42', '#E06B68', '#E39ED4', '#A5C9F7', '#B5A08B', '#88B874'
    )
  );

-- Chặn mỗi người dùng có quá 10 cảm xúc đang dùng (is_hidden = false).
create function public.limit_active_moods() returns trigger
language plpgsql set search_path = ''
as $$
declare
  v_count int;
begin
  -- Khóa hồ sơ để hai thao tác thêm/bật lại đồng thời phải chạy lần lượt.
  perform 1 from public.profiles where id = new.user_id for update;

  select count(*) into v_count
  from public.moods
  where user_id = new.user_id
    and not is_hidden
    and (tg_op = 'INSERT' or id <> new.id);

  if v_count >= 10 then
    raise exception 'Đã đủ tối đa 10 cảm xúc đang dùng';
  end if;

  return new;
end $$;

create trigger limit_active_moods_insert before insert on public.moods
for each row when (not new.is_hidden)
execute function public.limit_active_moods();

create trigger limit_active_moods_update before update on public.moods
for each row when (not new.is_hidden and old.is_hidden)
execute function public.limit_active_moods();
