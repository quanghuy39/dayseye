-- Giai đoạn 12: thêm cột profiles.seen_guides lưu danh sách mã chỉ dẫn đã xem (mục 2.25, quy tắc 28).
-- Bước 1: thêm cột KHÔNG có mặc định để mọi tài khoản đang có giữ nguyên null (= tài khoản cũ).
-- Bước 2: đặt mặc định '{}' để tài khoản tạo mới sau này là danh sách rỗng (= tài khoản mới).
alter table public.profiles
  add column seen_guides text[]
  check (seen_guides is null or coalesce(array_length(seen_guides, 1), 0) <= 60);

alter table public.profiles
  alter column seen_guides set default '{}'::text[];

grant update (seen_guides) on public.profiles to authenticated;
