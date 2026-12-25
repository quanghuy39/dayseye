-- "Đã xóa gần đây": xóa bài chỉ là ghi deleted_at. Sau 30 ngày database mới xóa hẳn.
-- MỌI câu lệnh đọc entries để hiện bài, đếm bài, vẽ vườn đều phải thêm điều kiện deleted_at is null.

alter table public.entries add column deleted_at timestamptz;
create index on public.entries (deleted_at) where deleted_at is not null;

-- Không có hai bài cùng draftKey, kể cả khi một bài đang ở "Đã xóa gần đây".
create unique index one_entry_per_draft_key on public.entries (user_id, (content ->> 'draftKey'));

-- Không ai xóa thẳng được nữa, chỉ xóa hẳn qua hàm purge_entry.
-- Người dùng cũng không ghi được cột deleted_at, vì cột này không có trong GRANT.
revoke delete on public.entries from authenticated;
drop policy "xóa bài của mình" on public.entries;

-- Bài đã xóa thì không sửa được, phải khôi phục trước.
drop policy "sửa bài của mình" on public.entries;
create policy "sửa bài của mình, trừ bài đã xóa" on public.entries
  for update to authenticated
  using (user_id = (select auth.uid()) and deleted_at is null)
  with check (user_id = (select auth.uid()));

-- Xóa một loại thì bài đang ở "Đã xóa gần đây" cũng phải về "Cá nhân". Quy tắc ngay trên không cho
-- người dùng sửa bài đã xóa, nên hàm này (viết ở file 20261225110100) phải chạy bằng quyền chủ database.
alter function public.move_entries_to_default() security definer;

-- Chuyển bài vào "Đã xóa gần đây". Trả về false khi không có bài nào để chuyển.
create function public.trash_entry(p_id uuid) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  entry public.entries;
  version public.entry_versions;
begin
  select * into entry from public.entries
  where id = p_id and user_id = auth.uid() and deleted_at is null for update;
  if not found then
    return false;
  end if;

  if not public.is_blank(entry.title, entry.content_text) then
    update public.entries set deleted_at = now() where id = p_id;
    return true;
  end if;

  -- Bài đã bị xóa trắng: lấy lại chữ từ bản cũ, để khôi phục không ra bài trống.
  -- Người dùng có thể xóa làm nhiều lần, nên lấy bản dài nhất trong 10 phút xóa cuối cùng.
  select * into version from public.entry_versions
  where entry_id = p_id and created_at >= (
    select max(created_at) - interval '10 minutes' from public.entry_versions where entry_id = p_id
  )
  order by char_length(content_text) desc, created_at desc limit 1;

  if not found then
    delete from public.entries where id = p_id; -- chưa từng có chữ nào, không có gì để giữ
    return true;
  end if;

  update public.entries set
    deleted_at = now(),
    title = version.title,
    content = version.content,
    content_text = version.content_text
  where id = p_id;
  return true;
end $$;

create function public.restore_entry(p_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.entries set deleted_at = null
  where id = p_id and user_id = auth.uid() and deleted_at is not null;
  if not found then
    raise exception 'Bài này không còn trong "Đã xóa gần đây"';
  end if;
end $$;

-- Xóa hẳn, chỉ với bài của mình đang nằm trong "Đã xóa gần đây".
create function public.purge_entry(p_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.entries
  where id = p_id and user_id = auth.uid() and deleted_at is not null;
  if not found then
    raise exception 'Bài này không còn trong "Đã xóa gần đây"';
  end if;
end $$;

-- Dọn bài đã xóa và bản cũ quá 30 ngày.
create function public.clean_old_data() returns void
language sql set search_path = ''
as $$
  delete from public.entries where deleted_at < now() - interval '30 days';
  delete from public.entry_versions where created_at < now() - interval '30 days';
$$;

revoke execute on function
  public.trash_entry(uuid),
  public.restore_entry(uuid),
  public.purge_entry(uuid),
  public.clean_old_data()
from public, anon, authenticated;
grant execute on function
  public.trash_entry(uuid),
  public.restore_entry(uuid),
  public.purge_entry(uuid)
to authenticated;

-- pg_cron là bộ hẹn giờ nằm trong database. Giờ tính theo UTC: 18:00 UTC là 1 giờ sáng ở Hà Nội.
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('don-du-lieu-cu', '0 18 * * *', 'select public.clean_old_data()');
