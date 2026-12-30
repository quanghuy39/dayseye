-- Bước cuối của việc khôi phục, do restore.mjs chạy sau khi đã đưa dữ liệu vào bảng tạm
-- restore_tmp.data (table_name, item). Cả file là một khối: có lỗi ở bất kỳ đâu thì không đổi gì.
do $$
declare
  t text;
  wrong int;
begin
  perform set_config('TimeZone', 'UTC', true); -- file ghi giờ theo UTC, đặt giống nhau để so được từng dòng

  -- 1. Ghép người dùng theo email, vì tài khoản đăng ký lại có id mới.
  --    Chỉ khôi phục cho tài khoản còn mới tinh, để không đè lên bài vừa viết.
  create table restore_tmp.people as
  select
    d.item ->> 'id' as old_id,
    d.item ->> 'email' as email,
    u.id as new_id,
    case
      when u.id is null then 'chưa đăng ký lại'
      when exists (select 1 from public.entries where user_id = u.id)
        or exists (select 1 from public.answers where user_id = u.id)
        or exists (select 1 from public.letters where user_id = u.id)
        or exists (select 1 from public.drafts where user_id = u.id)
        or exists (select 1 from public.notes where user_id = u.id)
        or exists (select 1 from public.achievements where user_id = u.id)
        or (select count(*) from public.categories where user_id = u.id) > 1
        or (select count(*) from public.moods where user_id = u.id) > 9
        or (select count(*) from public.note_kinds where user_id = u.id) > 3
        then 'tài khoản đã có dữ liệu'
      else 'đã khôi phục'
    end as result
  from restore_tmp.data d
  left join auth.users u on lower(u.email) = lower(d.item ->> 'email')
  where d.table_name = 'profiles';

  -- 2. Bỏ các dòng của người không khôi phục, đổi id cũ thành id mới.
  delete from restore_tmp.data d using restore_tmp.people p
  where p.result <> 'đã khôi phục' and p.old_id = coalesce(d.item ->> 'user_id', d.item ->> 'id');
  update restore_tmp.data d set item = d.item || jsonb_build_object('user_id', p.new_id)
  from restore_tmp.people p where d.item ->> 'user_id' = p.old_id;
  update restore_tmp.data d set item = (d.item - 'email') || jsonb_build_object('id', p.new_id)
  from restore_tmp.people p where d.table_name = 'profiles' and d.item ->> 'id' = p.old_id;

  -- Bổ sung giá trị mặc định cho các cột NOT NULL mới thêm sau các bản sao lưu cũ.
  update restore_tmp.data set item = jsonb_build_object('saved_gazette_ids', '[]'::jsonb) || item
  where table_name = 'profiles';
  update restore_tmp.data set item = jsonb_build_object('secondary_mood_ids', '[]'::jsonb) || item
  where table_name in ('entries', 'letters', 'drafts');

  -- 3. Tắt trigger của mình trong lúc ghi, vì chúng tự đổi published_at, updated_at, answered_at,
  --    chặn câu trả lời quá 3 ngày và chặn chữ thường khi đã có chìa. Khóa ngoại vẫn được kiểm tra.
  foreach t in array array[
    'profiles', 'categories', 'moods', 'entries', 'answers',
    'letters', 'letter_contents', 'drafts', 'note_kinds', 'notes', 'achievements'
  ] loop
    execute format('alter table public.%I disable trigger user', t);
  end loop;

  -- 4. Tài khoản mới có sẵn loại, cảm xúc mặc định (và có thể đã bật khóa hoặc có characters, seed_log, garden_items).
  --    Bỏ đi để lấy đúng bản trong file (file cũ chưa có user_keys cũng bỏ chìa mới để lần sau chạy lại màn bật khóa).
  delete from public.user_keys where user_id in (select new_id from restore_tmp.people where result = 'đã khôi phục');
  delete from public.notes where user_id in (select new_id from restore_tmp.people where result = 'đã khôi phục');
  delete from public.achievements where user_id in (select new_id from restore_tmp.people where result = 'đã khôi phục');
  -- File cũ chưa có note_kinds thì giữ 3 loại mặc định, nhưng đặt lại tên chữ thường
  -- phòng khi tài khoản mới đăng ký lại đã kịp bật khóa trước khi chạy restore.
  update public.note_kinds nk
  set name = case nk.position
    when 1 then 'Nhắc mình'
    when 2 then 'Động viên'
    when 3 then 'Biết ơn'
    else nk.name
  end
  where nk.user_id in (
    select p.new_id from restore_tmp.people p
    where p.result = 'đã khôi phục'
      and not exists (
        select 1 from restore_tmp.data d
        where d.table_name = 'note_kinds' and d.item ->> 'user_id' = p.new_id::text
      )
  ) and nk.name like 'enc1:%';
  delete from public.note_kinds where user_id in (
    select p.new_id from restore_tmp.people p
    where p.result = 'đã khôi phục'
      and exists (
        select 1 from restore_tmp.data d
        where d.table_name = 'note_kinds' and d.item ->> 'user_id' = p.new_id::text
      )
  );
  delete from public.seed_log where user_id in (select new_id from restore_tmp.people where result = 'đã khôi phục');
  delete from public.garden_items where user_id in (select new_id from restore_tmp.people where result = 'đã khôi phục');
  delete from public.characters where user_id in (select new_id from restore_tmp.people where result = 'đã khôi phục');
  delete from public.categories where user_id in (select new_id from restore_tmp.people where result = 'đã khôi phục');
  delete from public.moods where user_id in (select new_id from restore_tmp.people where result = 'đã khôi phục');
  delete from public.profiles where id in (select new_id from restore_tmp.people where result = 'đã khôi phục');
  delete from public.app_settings;

  -- 5. Ghi từng bảng, bảng được tham chiếu đứng trước. Ghi xong so lại từng dòng với file.
  foreach t in array array[
    'app_settings', 'profiles', 'user_keys', 'characters', 'seed_log', 'garden_items', 'categories', 'moods',
    'entries', 'answers', 'letters', 'letter_contents', 'drafts',
    'note_kinds', 'notes', 'achievements'
  ] loop
    execute format(
      'insert into public.%1$I select r.* from restore_tmp.data d,
       jsonb_populate_record(null::public.%1$I, d.item) r where d.table_name = %1$L', t);
    execute format(
      'select count(*) from restore_tmp.data d where d.table_name = %1$L and not exists (
         select 1 from public.%1$I r where to_jsonb(r) = to_jsonb(jsonb_populate_record(null::public.%1$I, d.item))
           and to_jsonb(r) @> d.item)', t)
    into wrong;
    if wrong > 0 then
      raise exception 'Bảng % có % dòng không khớp với file', t, wrong;
    end if;
  end loop;

  foreach t in array array[
    'profiles', 'categories', 'moods', 'entries', 'answers',
    'letters', 'letter_contents', 'drafts', 'note_kinds', 'notes', 'achievements'
  ] loop
    execute format('alter table public.%I enable trigger user', t);
  end loop;
end $$;
