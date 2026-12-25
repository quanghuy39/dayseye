-- File 2/4: các hàm và trigger. Ai được gọi hàm nào thì ghi ở file 3.
--
-- Trigger là hàm database tự chạy khi thêm, sửa hoặc xóa dòng.
-- "security definer" là chạy bằng quyền của chủ database, chỉ dùng khi hàm cần đọc hoặc
-- ghi thứ người dùng không được đụng trực tiếp. Hàm loại này phải tự kiểm tra auth.uid().
-- "search_path = ''" buộc ghi đủ tên schema, để không ai chèn bảng giả trùng tên vào được.

------------------------------------------------------------
-- 1. TÀI KHOẢN
------------------------------------------------------------

-- Còn chỗ đăng ký không? Chỉ trả về đúng hoặc sai, không lộ số người.
create function public.signup_open() returns boolean
language sql stable security definer set search_path = ''
as $$
  select (select count(*) from auth.users) < max_users from public.app_settings where id = 1
$$;

create function public.get_question_start_date() returns date
language sql stable security definer set search_path = ''
as $$ select question_start_date from public.app_settings where id = 1 $$;

-- Tên hiển thị: bỏ khoảng trắng ở hai đầu, gộp nhiều khoảng trắng liền nhau thành một.
create function public.clean_display_name() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.display_name := btrim(regexp_replace(new.display_name, '\s+', ' ', 'g'));
  return new;
end $$;

create trigger clean_display_name before insert or update on public.profiles
for each row execute function public.clean_display_name();

-- Khi có tài khoản mới: kiểm tra giới hạn, rồi tạo hồ sơ, loại "Cá nhân" và 5 cảm xúc.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  user_limit int;
begin
  -- "for update" khóa dòng này. Hai người đăng ký cùng lúc thì người sau phải đợi
  -- người trước xong rồi mới đếm, nên không vượt được giới hạn.
  select max_users into user_limit from public.app_settings where id = 1 for update;

  -- Trigger chạy sau khi thêm, nên số đếm đã gồm cả người mới.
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

  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

------------------------------------------------------------
-- 2. NHẬT KÝ
------------------------------------------------------------

-- Trước khi xóa một loại, chuyển các bài của nó về "Cá nhân".
create function public.move_entries_to_default() returns trigger
language plpgsql set search_path = ''
as $$
declare
  default_id uuid;
begin
  select id into default_id from public.categories
  where user_id = old.user_id and is_default and id <> old.id;

  -- Không tìm thấy nghĩa là đang xóa cả tài khoản. Các bài cũng sẽ bị xóa, không cần chuyển.
  if default_id is not null then
    update public.entries set category_id = default_id
    where category_id = old.id and user_id = old.user_id;
  end if;
  return old;
end $$;

create trigger move_entries_to_default before delete on public.categories
for each row execute function public.move_entries_to_default();

-- Luôn còn ít nhất một cảm xúc chưa ẩn.
create function public.keep_one_mood() returns trigger
language plpgsql set search_path = ''
as $$
begin
  -- Khóa hồ sơ để hai lần ẩn cùng lúc phải làm lần lượt.
  perform 1 from public.profiles where id = new.user_id for update;

  if not exists (
    select 1 from public.moods
    where user_id = new.user_id and id <> new.id and not is_hidden
  ) then
    raise exception 'Phải còn ít nhất một cảm xúc';
  end if;
  return new;
end $$;

create trigger keep_one_mood before update on public.moods
for each row when (new.is_hidden and not old.is_hidden)
execute function public.keep_one_mood();

-- Chặn ngày tương lai, tự ghi published_at và updated_at.
create function public.check_entry() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if new.entry_date > public.today_vn() then
    raise exception 'Không được chọn ngày tương lai';
  end if;

  -- Bỏ qua giá trị gửi lên, luôn giữ giá trị cũ.
  if tg_op = 'INSERT' then
    new.published_at := null;
  else
    new.published_at := old.published_at;
  end if;

  -- Chỉ ghi ở lần hoàn thành đầu tiên.
  if new.status = 'done' and new.published_at is null then
    new.published_at := now();
  end if;

  new.updated_at := now();
  return new;
end $$;

create trigger check_entry before insert or update on public.entries
for each row execute function public.check_entry();

------------------------------------------------------------
-- 3. CÂU HỎI MỖI NGÀY
------------------------------------------------------------

-- Ngày D dùng câu số mấy: ((D - ngày bắt đầu) mod 365) + 1.
-- Trước ngày bắt đầu thì phép chia dư ra số âm, nên cộng 365 rồi chia dư lần nữa.
create function public.question_position_on(d date) returns int
language sql stable set search_path = ''
as $$
  select (((d - question_start_date) % 365) + 365) % 365 + 1
  from public.app_settings where id = 1
$$;

-- Chỉ nhận câu trả lời mới từ hôm nay lùi về 3 ngày. Số câu và giờ trả lời do database ghi.
-- Cần security definer vì người dùng không được đọc app_settings.
create function public.check_new_answer() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.question_date not between public.today_vn() - 3 and public.today_vn() then
    raise exception 'Chỉ trả lời được câu hỏi của hôm nay và 3 ngày trước';
  end if;
  new.question_position := public.question_position_on(new.question_date);
  new.answered_at := now();
  return new;
end $$;

create trigger check_new_answer before insert on public.answers
for each row execute function public.check_new_answer();

------------------------------------------------------------
-- 4. THƯ TƯƠNG LAI
-- Người dùng không được ghi thẳng vào hai bảng thư, chỉ ghi qua 3 hàm dưới đây.
------------------------------------------------------------

-- Niêm phong thư: ghi hai bảng cùng lúc, trả về id của thư.
create function public.create_letter(p_title text, p_content text, p_open_date date) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  new_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Chưa đăng nhập';
  end if;
  if p_open_date is null or p_open_date <= public.today_vn() then
    raise exception 'Ngày mở sớm nhất là ngày mai';
  end if;

  insert into public.letters (user_id, title, open_date)
  values (auth.uid(), p_title, p_open_date)
  returning id into new_id;

  insert into public.letter_contents (letter_id, user_id, content)
  values (new_id, auth.uid(), p_content);

  return new_id;
end $$;

-- Mở thư: chỉ chủ thư, chỉ khi đến ngày. Mở lại lần sau thì giữ giờ mở đầu tiên.
create function public.open_letter(p_letter_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.letters set opened_at = coalesce(opened_at, now())
  where id = p_letter_id and user_id = auth.uid() and open_date <= public.today_vn();

  if not found then
    raise exception 'Không mở được thư này';
  end if;
end $$;

-- Lưu phản hồi, sửa lại được. Chỉ khi thư đã mở.
create function public.save_reply(p_letter_id uuid, p_reply text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if p_reply is null or btrim(p_reply) = '' then
    raise exception 'Phản hồi đang trống';
  end if;

  update public.letters set reply = p_reply, replied_at = now()
  where id = p_letter_id and user_id = auth.uid()
    and open_date <= public.today_vn() and opened_at is not null;

  if not found then
    raise exception 'Không lưu được phản hồi cho thư này';
  end if;
end $$;
