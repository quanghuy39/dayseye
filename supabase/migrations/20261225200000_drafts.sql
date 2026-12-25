-- Bảng drafts: chữ đang viết dở của câu trả lời, thư và phản hồi thư. Nháp nhật ký vẫn nằm trong entries.
-- Nhờ lưu ở đây nên viết dở trên máy này thì mở tiếp được trên máy khác.
create table public.drafts (
  id uuid primary key, -- do web đặt. Nháp thư được niêm phong thì thư dùng luôn id này
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('answer', 'letter', 'reply')),
  question_date date, -- chỉ cho nháp câu trả lời
  letter_id uuid,     -- chỉ cho nháp phản hồi
  title text not null default '' check (char_length(title) <= 200), -- chỉ cho nháp thư
  content text not null default '',
  open_date date,     -- chỉ cho nháp thư, có thể đã qua vì nháp để lâu
  updated_at timestamptz not null default now(),

  -- Mỗi loại chỉ dùng đúng cột của nó.
  check ((kind = 'answer') = (question_date is not null)),
  check ((kind = 'reply') = (letter_id is not null)),
  check (kind = 'letter' or (title = '' and open_date is null)),

  -- Mỗi người một nháp cho mỗi câu hỏi, một nháp phản hồi cho mỗi thư. Các dòng để trống cột thì không tính là trùng.
  unique (user_id, question_date),
  unique (letter_id, user_id),
  -- Nối bằng cả hai cột nên không gắn được vào thư của người khác. Xóa hẳn thư thì nháp phản hồi mất theo.
  foreign key (letter_id, user_id) references public.letters (id, user_id) on delete cascade
);
-- Mỗi người một nháp thư.
create unique index one_letter_draft on public.drafts (user_id) where kind = 'letter';

-- Giờ cập nhật luôn do database ghi. Web dựa vào cột này để biết nháp có bị sửa ở máy khác không.
create function public.set_draft_time() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger set_draft_time before insert or update on public.drafts
for each row execute function public.set_draft_time();

-- Thư đã niêm phong thì không tạo lại được nháp mang id đó. Nếu không, một lần tự lưu bị trễ trên đường
-- truyền sẽ để lại bản nháp đọc được nội dung của thư đang niêm phong.
create function public.block_sealed_draft() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if exists (select 1 from public.letters where id = new.id) then
    raise exception 'Thư này đã được niêm phong';
  end if;
  return null;
end $$;

create trigger block_sealed_draft after insert on public.drafts
for each row when (new.kind = 'letter') execute function public.block_sealed_draft();

revoke execute on function public.set_draft_time(), public.block_sealed_draft() from public, anon, authenticated;

-- Phân quyền: chỉ đọc, thêm, sửa, xóa nháp của mình. user_id và updated_at không có trong GRANT nên không ghi được.
alter table public.drafts enable row level security;
revoke all on public.drafts from public, anon, authenticated;
grant select,
  insert (id, kind, question_date, letter_id, title, content, open_date),
  update (title, content, open_date),
  delete
  on public.drafts to authenticated;

create policy "đọc nháp của mình" on public.drafts
  for select to authenticated using (user_id = (select auth.uid()));
create policy "thêm nháp của mình" on public.drafts
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "sửa nháp của mình" on public.drafts
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "xóa nháp của mình" on public.drafts
  for delete to authenticated using (user_id = (select auth.uid()));
