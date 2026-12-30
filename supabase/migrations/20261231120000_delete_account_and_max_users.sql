-- Thêm chức năng người dùng tự xóa tài khoản (delete_my_account) và nâng giới hạn max_users lên 20.
-- Toàn bộ 15 bảng dữ liệu người dùng đều có khóa ngoại ON DELETE CASCADE nối tới auth.users.

update public.app_settings set max_users = 20 where id = 1;

-- Xóa vĩnh viễn tài khoản của chính người đang đăng nhập.
-- Dùng security definer để xóa được dòng trong auth.users, luôn lấy auth.uid() nên không thể xóa người khác.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Chưa đăng nhập';
  end if;

  delete from auth.users where id = uid;
end $$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
