-- Thư: niêm phong không bị trùng, và "Đã xóa gần đây" cho thư (giữ 30 ngày như bài nhật ký).

------------------------------------------------------------
-- 1. NIÊM PHONG
------------------------------------------------------------

-- Thay cho create_letter. p_id do web đặt, chính là id của nháp thư.
-- Mất mạng rồi web gọi lại với cùng id thì chỉ trả về id, không tạo thêm thư.
create function public.seal_letter(p_id uuid, p_title text, p_content text, p_open_date date) returns uuid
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
    -- "do nothing": hai lần gọi cùng lúc thì lần sau không báo lỗi trùng id.
    insert into public.letters (id, user_id, title, open_date)
    values (p_id, auth.uid(), p_title, p_open_date)
    on conflict (id) do nothing;

    if found then
      insert into public.letter_contents (letter_id, user_id, content)
      values (p_id, auth.uid(), p_content);
    else
      select user_id = auth.uid() into is_mine from public.letters where id = p_id;
      if is_mine is not true then
        raise exception 'Không niêm phong được thư này'; -- id là của người khác, không nói gì thêm
      end if;
    end if;
  end if;

  delete from public.drafts where id = p_id and user_id = auth.uid();
  return p_id;
end $$;

drop function public.create_letter(text, text, date);

------------------------------------------------------------
-- 2. ĐÃ XÓA GẦN ĐÂY
------------------------------------------------------------
alter table public.letters add column deleted_at timestamptz; -- trống nghĩa là chưa xóa
create index on public.letters (deleted_at) where deleted_at is not null;

-- Không ai xóa thẳng được nữa, chỉ xóa hẳn qua hàm purge_letter.
revoke delete on public.letters from authenticated;
drop policy "xóa thư của mình" on public.letters;

-- Thư đã xóa thì không đọc được nội dung, kể cả thư đã mở.
drop policy "đọc nội dung thư đã đến ngày" on public.letter_contents;
create policy "đọc nội dung thư đã đến ngày, trừ thư đã xóa" on public.letter_contents
  for select to authenticated using (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.letters
      where letters.id = letter_contents.letter_id
        and letters.open_date <= public.today_vn()
        and letters.deleted_at is null
    )
  );

-- Hai hàm dưới giống bản cũ, chỉ thêm điều kiện thư chưa bị xóa.
create or replace function public.open_letter(p_letter_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.letters set opened_at = coalesce(opened_at, now())
  where id = p_letter_id and user_id = auth.uid()
    and open_date <= public.today_vn() and deleted_at is null;

  if not found then
    raise exception 'Không mở được thư này';
  end if;
end $$;

create or replace function public.save_reply(p_letter_id uuid, p_reply text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if p_reply is null or btrim(p_reply) = '' then
    raise exception 'Phản hồi đang trống';
  end if;

  update public.letters set reply = p_reply, replied_at = now()
  where id = p_letter_id and user_id = auth.uid()
    and open_date <= public.today_vn() and opened_at is not null and deleted_at is null;

  if not found then
    raise exception 'Không lưu được phản hồi cho thư này';
  end if;
end $$;

-- Chuyển thư vào "Đã xóa gần đây". Trả về false khi không có thư nào để chuyển.
create function public.trash_letter(p_id uuid) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  update public.letters set deleted_at = now()
  where id = p_id and user_id = auth.uid() and deleted_at is null;
  return found;
end $$;

create function public.restore_letter(p_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.letters set deleted_at = null
  where id = p_id and user_id = auth.uid() and deleted_at is not null;
  if not found then
    raise exception 'Thư này không còn trong "Đã xóa gần đây"';
  end if;
end $$;

-- Xóa hẳn, chỉ với thư của mình đang nằm trong "Đã xóa gần đây". Nội dung và nháp phản hồi mất theo.
create function public.purge_letter(p_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.letters
  where id = p_id and user_id = auth.uid() and deleted_at is not null;
  if not found then
    raise exception 'Thư này không còn trong "Đã xóa gần đây"';
  end if;
end $$;

-- Dọn bài đã xóa, thư đã xóa và bản cũ quá 30 ngày. pg_cron đang gọi hàm này mỗi đêm.
create or replace function public.clean_old_data() returns void
language sql set search_path = ''
as $$
  delete from public.entries where deleted_at < now() - interval '30 days';
  delete from public.letters where deleted_at < now() - interval '30 days';
  delete from public.entry_versions where created_at < now() - interval '30 days';
$$;

-- Hàm mới tạo thì ai cũng gọi được, nên phải thu lại rồi mới cấp cho người đã đăng nhập.
revoke execute on function
  public.seal_letter(uuid, text, text, date),
  public.trash_letter(uuid),
  public.restore_letter(uuid),
  public.purge_letter(uuid)
from public, anon, authenticated;
grant execute on function
  public.seal_letter(uuid, text, text, date),
  public.trash_letter(uuid),
  public.restore_letter(uuid),
  public.purge_letter(uuid)
to authenticated;
