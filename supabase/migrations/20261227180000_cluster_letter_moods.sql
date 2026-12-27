-- Mục 2.27: cảm xúc cho thư và nháp thư/phản hồi, độ dài chữ bài nhật ký (computed field).

------------------------------------------------------------
-- 1. CỘT CẢM XÚC CHO letters VÀ drafts
------------------------------------------------------------
alter table public.letters
  add column mood_id uuid,
  add column reply_mood_id uuid;

alter table public.letters
  add constraint letters_mood_id_user_id_fkey
    foreign key (mood_id, user_id) references public.moods (id, user_id),
  add constraint letters_reply_mood_id_user_id_fkey
    foreign key (reply_mood_id, user_id) references public.moods (id, user_id);

create index on public.letters (mood_id, user_id);
create index on public.letters (reply_mood_id, user_id);

alter table public.drafts
  add column mood_id uuid;

alter table public.drafts
  add constraint drafts_mood_id_user_id_fkey
    foreign key (mood_id, user_id) references public.moods (id, user_id),
  add constraint drafts_answer_no_mood
    check (kind <> 'answer' or mood_id is null);

create index on public.drafts (mood_id, user_id);

-- Chỉ cấp quyền insert/update cột mood_id cho bảng drafts.
-- Bảng letters vẫn không cho sửa thẳng từ giao diện.
grant insert (mood_id), update (mood_id) on public.drafts to authenticated;

------------------------------------------------------------
-- 2. HÀM seal_letter VÀ save_reply CÓ THÊM p_mood_id
------------------------------------------------------------
-- Bỏ bản cũ để không tồn tại hai hàm trùng tên.
-- Tham số cuối có default null nên web cũ gọi thiếu tham số vẫn chạy.
drop function public.seal_letter(uuid, text, text, date);

create function public.seal_letter(
  p_id uuid,
  p_title text,
  p_content text,
  p_open_date date,
  p_mood_id uuid default null
) returns uuid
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
    insert into public.letters (id, user_id, title, open_date, mood_id)
    values (p_id, auth.uid(), p_title, p_open_date, p_mood_id)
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

drop function public.save_reply(uuid, text);

create function public.save_reply(
  p_letter_id uuid,
  p_reply text,
  p_mood_id uuid default null
) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if p_reply is null or btrim(p_reply) = '' then
    raise exception 'Phản hồi đang trống';
  end if;

  update public.letters
  set reply = p_reply, reply_mood_id = p_mood_id, replied_at = now()
  where id = p_letter_id and user_id = auth.uid()
    and open_date <= public.today_vn() and opened_at is not null and deleted_at is null;

  if not found then
    raise exception 'Không lưu được phản hồi cho thư này';
  end if;
end $$;

------------------------------------------------------------
-- 3. HÀM text_length (computed field trên bảng entries)
------------------------------------------------------------
-- Không dùng security definer, không thêm cột, không gắn trigger.
-- Dùng trong select của PostgREST: .select('..., text_length')
create function public.text_length(e public.entries) returns int
language sql stable set search_path = ''
as $$
  select char_length(e.content_text)
$$;

-- Thu quyền mặc định rồi chỉ cấp cho người đã đăng nhập.
revoke execute on function
  public.seal_letter(uuid, text, text, date, uuid),
  public.save_reply(uuid, text, uuid),
  public.text_length(public.entries)
from public, anon, authenticated;

grant execute on function
  public.seal_letter(uuid, text, text, date, uuid),
  public.save_reply(uuid, text, uuid),
  public.text_length(public.entries)
to authenticated;
