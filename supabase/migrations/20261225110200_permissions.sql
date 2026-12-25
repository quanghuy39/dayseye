-- File 3/4: phân quyền. Mỗi lần đọc hay ghi phải qua đủ hai lớp:
--   GRANT  : vai trò này được làm gì với bảng, với những cột nào.
--   POLICY : (Row Level Security) được làm với những dòng nào.
-- Vai trò: anon là người chưa đăng nhập, authenticated là người đã đăng nhập.

------------------------------------------------------------
-- 1. Đóng hết trước, rồi mới mở từng quyền cần dùng
------------------------------------------------------------
revoke all on all tables in schema public from public, anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

alter table public.app_settings enable row level security;
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.moods enable row level security;
alter table public.entries enable row level security;
alter table public.questions enable row level security;
alter table public.answers enable row level security;
alter table public.letters enable row level security;
alter table public.letter_contents enable row level security;

------------------------------------------------------------
-- 2. GRANT. Chỉ liệt kê cột được ghi. Cột không có tên ở đây thì người dùng không ghi được:
--    user_id, is_default, published_at, answered_at, question_position...
--    app_settings không có quyền nào, chỉ đọc qua hàm.
------------------------------------------------------------
grant select, update (display_name) on public.profiles to authenticated;

grant select, insert (name, color), update (name, color), delete
  on public.categories to authenticated;

-- Không có delete: "xóa" cảm xúc chỉ là đổi is_hidden.
grant select,
  insert (name, flower, color, face, position),
  update (name, flower, color, face, position, is_hidden)
  on public.moods to authenticated;

grant select,
  insert (category_id, entry_date, title, content, content_text, mood_id, status),
  update (category_id, entry_date, title, content, content_text, mood_id, status),
  delete
  on public.entries to authenticated;

grant select on public.questions to authenticated;

grant select, insert (question_date, content), update (content), delete
  on public.answers to authenticated;

grant select, delete on public.letters to authenticated;
grant select on public.letter_contents to authenticated;

-- Hàm. Các hàm trigger và question_position_on không cấp cho ai.
grant execute on function public.signup_open() to anon, authenticated;
grant execute on function public.today_vn() to authenticated;
grant execute on function public.get_question_start_date() to authenticated;
grant execute on function public.create_letter(text, text, date) to authenticated;
grant execute on function public.open_letter(uuid) to authenticated;
grant execute on function public.save_reply(uuid, text) to authenticated;

------------------------------------------------------------
-- 3. POLICY
--    "using" xét dòng đang có, "with check" xét dòng sau khi ghi.
--    Viết (select auth.uid()) thay vì auth.uid() để database chỉ tính một lần, chạy nhanh hơn.
------------------------------------------------------------
create policy "đọc hồ sơ của mình" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "sửa hồ sơ của mình" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "đọc loại của mình" on public.categories
  for select to authenticated using (user_id = (select auth.uid()));
create policy "thêm loại của mình" on public.categories
  for insert to authenticated with check (user_id = (select auth.uid()) and not is_default);
-- Loại mặc định không sửa, không xóa được.
create policy "sửa loại của mình, trừ mặc định" on public.categories
  for update to authenticated
  using (user_id = (select auth.uid()) and not is_default)
  with check (user_id = (select auth.uid()) and not is_default);
create policy "xóa loại của mình, trừ mặc định" on public.categories
  for delete to authenticated using (user_id = (select auth.uid()) and not is_default);

create policy "đọc cảm xúc của mình" on public.moods
  for select to authenticated using (user_id = (select auth.uid()));
create policy "thêm cảm xúc của mình" on public.moods
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "sửa cảm xúc của mình" on public.moods
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "đọc bài của mình" on public.entries
  for select to authenticated using (user_id = (select auth.uid()));
create policy "thêm bài của mình" on public.entries
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "sửa bài của mình" on public.entries
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "xóa bài của mình" on public.entries
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "người đã đăng nhập đọc câu hỏi" on public.questions
  for select to authenticated using (true);

create policy "đọc câu trả lời của mình" on public.answers
  for select to authenticated using (user_id = (select auth.uid()));
create policy "thêm câu trả lời của mình" on public.answers
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "sửa câu trả lời của mình" on public.answers
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "xóa câu trả lời của mình" on public.answers
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "đọc thông tin thư của mình" on public.letters
  for select to authenticated using (user_id = (select auth.uid()));
create policy "xóa thư của mình" on public.letters
  for delete to authenticated using (user_id = (select auth.uid()));

-- Nội dung thư chỉ đọc được từ ngày mở.
create policy "đọc nội dung thư đã đến ngày" on public.letter_contents
  for select to authenticated using (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.letters
      where letters.id = letter_contents.letter_id and letters.open_date <= public.today_vn()
    )
  );
