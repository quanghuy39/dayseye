-- Giai đoạn 11, chặng 2:
--   1. Thêm characters.spot (jsonb, cho phép trống): vị trí cảnh vật theo quy tắc 26.
--   2. Thêm profiles.pinned_notes (text[], cho phép trống): các tờ đã ghim ở Kỷ niệm theo quy tắc 27.
-- KHÔNG thêm bảng mới, KHÔNG gắn trigger vào entries/answers, KHÔNG sửa Code.gs.

-- 1. Cột spot trên characters: trống, hoặc là object hay mảng và chuỗi JSON không quá 400 ký tự.
alter table public.characters
  add column spot jsonb;

alter table public.characters add constraint characters_spot_check check (
  spot is null
  or (
    jsonb_typeof(spot) in ('object', 'array')
    and length(spot::text) <= 400
  )
);

-- RLS update policy trên characters đã kiểm tra user_id = auth.uid().
grant update (spot) on public.characters to authenticated;

-- 2. Cột pinned_notes trên profiles: trống, hoặc mảng tối đa 12 phần tử.
alter table public.profiles
  add column pinned_notes text[];

alter table public.profiles add constraint profiles_pinned_notes_check check (
  pinned_notes is null
  or coalesce(array_length(pinned_notes, 1), 0) <= 12
);

-- RLS update policy trên profiles đã kiểm tra id = auth.uid().
grant update (pinned_notes) on public.profiles to authenticated;
