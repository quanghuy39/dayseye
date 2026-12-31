-- Bổ sung 5 khuôn mặt riêng cho bộ 9 cảm xúc chính (Sợ hãi, Khó chịu, Ghen tị, Xấu hổ, Chán nản)
-- theo Bộ A nét mảnh Dayseye đã duyệt, không dựa vào cột name (đã mã hóa ở tài khoản bật khóa).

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
      and pg_get_constraintdef(c.oid) ~ '\mface\M'
  loop
    execute format('alter table public.moods drop constraint %I', r.conname);
  end loop;
end $$;

alter table public.moods
  add constraint moods_face_check check (
    face in (
      'cuoi', 'nhe', 'thang', 'buon', 'lo',
      'rang', 'yeu', 'met', 'gian', 'ngac',
      'so', 'kho', 'ghen', 'xauho', 'chan'
    )
  );

-- Cập nhật 5 cảm xúc mặc định hiện có dựa trên các cột không mã hóa (position, flower, color, face).
update public.moods set face = 'so'
where not is_hidden and position = 4 and flower = 'cam' and color = '#C6B5F5' and face = 'ngac';

update public.moods set face = 'kho'
where not is_hidden and position = 5 and flower = 'mai' and color = '#88B874' and face = 'thang';

update public.moods set face = 'ghen'
where not is_hidden and position = 7 and flower = 'cuc' and color = '#7CC4B4' and face = 'nhe';

update public.moods set face = 'xauho'
where not is_hidden and position = 8 and flower = 'mai' and color = '#F3B8C6' and face = 'yeu';

update public.moods set face = 'chan'
where not is_hidden and position = 9 and flower = 'cam' and color = '#9B95C9' and face = 'met';

-- Cập nhật handle_new_user để tài khoản mới tạo sẵn đúng 9 khuôn mặt Bộ A.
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
    (new.id, 'Sợ hãi',   'cam', '#C6B5F5', 'so',    4),
    (new.id, 'Khó chịu', 'mai', '#88B874', 'kho',   5),
    (new.id, 'Lo âu',    'sao', '#F59B42', 'lo',    6),
    (new.id, 'Ghen tị',  'cuc', '#7CC4B4', 'ghen',  7),
    (new.id, 'Xấu hổ',   'mai', '#F3B8C6', 'xauho', 8),
    (new.id, 'Chán nản', 'cam', '#9B95C9', 'chan',  9);

  insert into public.note_kinds (user_id, name, color, position) values
    (new.id, 'Nhắc mình', '#FFE09A', 1),
    (new.id, 'Động viên', '#F3B8C6', 2),
    (new.id, 'Biết ơn',   '#C9DDF5', 3);

  return new;
end $$;
