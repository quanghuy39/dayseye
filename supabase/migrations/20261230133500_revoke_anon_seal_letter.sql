-- Thu hồi quyền anon thực thi hàm seal_letter mới (chỉ cho phép người đã đăng nhập).
revoke execute on function public.seal_letter(uuid, text, text, date, uuid, uuid[]) from anon;
