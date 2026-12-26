-- Chặng 1 (dùng chung cho giai đoạn 9 phần B và giai đoạn 10):
--   1. Đổi 8 loại đặc biệt trong characters.kind thành 8 cảnh vật (mục 2.20).
--   2. Thêm rare_unlocked_at, uses_rare vào characters (mục 2.22, cho phép NULL để khôi phục file cũ).
--   3. Thêm hàm unlock_rare(p_kinds text[]) theo quy tắc 25 mục 6.
-- KHÔNG gắn trigger vào entries và answers. KHÔNG thêm bảng mới.

-- 1. Thay 8 loại cũ bằng 8 cảnh vật mới trong ràng buộc characters_kind_check.
alter table public.characters drop constraint characters_kind_check;
alter table public.characters add constraint characters_kind_check check (
  kind in (
    'butterfly', 'bee', 'snail', 'bird', 'rabbit',
    'jar', 'mailbox', 'rainbow', 'bench', 'pinwheel', 'basket', 'lantern', 'balloon'
  )
);

-- 2. Thêm hai cột màu hiếm vào characters.
alter table public.characters
  add column rare_unlocked_at timestamptz,
  add column uses_rare boolean default false;

alter table public.characters add constraint characters_rare_check check (
  coalesce(uses_rare, false) = false or rare_unlocked_at is not null
);

-- Người dùng chỉ được đổi uses_rare (và is_shown đã cấp trước đó), không ghi thẳng được rare_unlocked_at.
grant update (uses_rare) on public.characters to authenticated;

-- 3. Hàm unlock_rare: ghi rare_unlocked_at cho các loài của người đang đăng nhập chưa mở màu hiếm.
--    Chỉ nhận 5 loài vật. Gọi lại không đổi rare_unlocked_at và không trả về nữa.
create or replace function public.unlock_rare(p_kinds text[]) returns text[]
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_bad text;
  v_unlocked text[];
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  if p_kinds is null or coalesce(array_length(p_kinds, 1), 0) = 0 then
    return '{}'::text[];
  end if;

  select k into v_bad
  from unnest(p_kinds) as k
  where k is null or k not in ('butterfly', 'bee', 'snail', 'bird', 'rabbit')
  limit 1;

  if found then
    raise exception 'Loài không hợp lệ: %', coalesce(v_bad, 'null');
  end if;

  perform 1 from public.profiles where id = v_uid for update;

  with updated as (
    update public.characters
    set rare_unlocked_at = now()
    where user_id = v_uid
      and kind = any(p_kinds)
      and rare_unlocked_at is null
    returning kind
  )
  select coalesce(array_agg(kind order by kind), '{}'::text[])
  into v_unlocked
  from updated;

  return coalesce(v_unlocked, '{}'::text[]);
end $$;

revoke all on function public.unlock_rare(text[]) from public, anon;
grant execute on function public.unlock_rare(text[]) to authenticated;
