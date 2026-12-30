-- Giai đoạn 14: Mã hóa đầu cuối (End-to-End Encryption).
-- 1. Bảng user_keys + RLS + các hàm RPC quản lý chìa (không cho xóa, không cho ghi đè chìa active).
-- 2. Cột text_size, is_empty, text_mark trên entries và entry_versions; cập nhật text_length,
--    stash_version, keep_old_version, restore_version, trash_entry.
-- 3. Nới giới hạn độ dài cho chuỗi enc1:, giữ nguyên giới hạn cũ cho chữ thường.
-- 4. Trigger chặn ghi chữ thường khi tài khoản đã có dòng trong user_keys.
-- 5. Hàm khóa bài cũ an toàn: get_sealed_letter_for_lock, reencrypt_row, count_unencrypted_rows, finish_lock.
-- 6. Cập nhật backup_rows thêm bảng user_keys.

------------------------------------------------------------
-- 1. BẢNG user_keys VÀ CÁC HÀM QUẢN LÝ CHÌA
------------------------------------------------------------
create table public.user_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  key_id uuid not null,
  status text not null check (status in ('active', 'archived')),
  pw_wrapped text not null,
  pw_salt text not null,
  pw_iterations int not null check (pw_iterations >= 100000),
  pw_pending_wrapped text,
  pw_pending_salt text,
  pw_pending_iterations int check (pw_pending_iterations is null or pw_pending_iterations >= 100000),
  recovery_wrapped text not null,
  recovery_salt text not null,
  recovery_checked_at timestamptz,
  locked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, key_id)
);

create unique index one_active_user_key on public.user_keys (user_id) where status = 'active';
create index on public.user_keys (user_id, status);

alter table public.user_keys enable row level security;
revoke all on public.user_keys from public, anon, authenticated;
grant select on public.user_keys to authenticated;

create policy "đọc chìa của mình" on public.user_keys
  for select to authenticated using (user_id = (select auth.uid()));

-- Tạo chìa active mới. Nếu đã có chìa active thì TỪ CHỐI, không ghi đè.
create function public.create_user_key(
  p_key_id uuid,
  p_pw_wrapped text,
  p_pw_salt text,
  p_pw_iterations int,
  p_recovery_wrapped text,
  p_recovery_salt text
) returns public.user_keys
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.user_keys;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  perform 1 from public.profiles where id = v_uid for update;

  select * into v_row from public.user_keys where user_id = v_uid and status = 'active';
  if found then
    -- Gọi lại cùng key_id (mất trả lời mạng lần trước) -> trả luôn dòng đã tạo.
    if v_row.key_id = p_key_id then
      return v_row;
    end if;
    raise exception 'Tài khoản này đã có chìa đang dùng' using errcode = 'P0001';
  end if;

  insert into public.user_keys (
    user_id, key_id, status,
    pw_wrapped, pw_salt, pw_iterations,
    recovery_wrapped, recovery_salt,
    recovery_checked_at, locked_at
  ) values (
    v_uid, p_key_id, 'active',
    p_pw_wrapped, p_pw_salt, p_pw_iterations,
    p_recovery_wrapped, p_recovery_salt,
    now(), null
  )
  returning * into v_row;

  return v_row;
end $$;

-- Lưu bản khóa mật khẩu "đang chờ" trước khi gọi updateUser đổi mật khẩu.
create function public.set_pending_password_wrap(
  p_key_id uuid,
  p_expected_updated_at timestamptz,
  p_pw_wrapped text,
  p_pw_salt text,
  p_pw_iterations int
) returns public.user_keys
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.user_keys;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  update public.user_keys
  set pw_pending_wrapped = p_pw_wrapped,
      pw_pending_salt = p_pw_salt,
      pw_pending_iterations = p_pw_iterations,
      updated_at = now()
  where user_id = v_uid
    and key_id = p_key_id
    and status = 'active'
    and updated_at = p_expected_updated_at
  returning * into v_row;

  if not found then
    raise exception 'Chìa vừa thay đổi ở máy khác, hãy tải lại trang' using errcode = 'P0001';
  end if;

  return v_row;
end $$;

-- Chuyển bản khóa mật khẩu đang chờ thành bản chính sau khi đổi mật khẩu thành công.
create function public.commit_pending_password_wrap(
  p_key_id uuid,
  p_expected_updated_at timestamptz
) returns public.user_keys
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.user_keys;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  update public.user_keys
  set pw_wrapped = pw_pending_wrapped,
      pw_salt = pw_pending_salt,
      pw_iterations = pw_pending_iterations,
      pw_pending_wrapped = null,
      pw_pending_salt = null,
      pw_pending_iterations = null,
      updated_at = now()
  where user_id = v_uid
    and key_id = p_key_id
    and status = 'active'
    and updated_at = p_expected_updated_at
    and pw_pending_wrapped is not null
  returning * into v_row;

  if not found then
    raise exception 'Chìa vừa thay đổi ở máy khác, hãy tải lại trang' using errcode = 'P0001';
  end if;

  return v_row;
end $$;

-- Xóa bản đang chờ nếu đổi mật khẩu thất bại.
create function public.clear_pending_password_wrap(
  p_key_id uuid,
  p_expected_updated_at timestamptz
) returns public.user_keys
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.user_keys;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  update public.user_keys
  set pw_pending_wrapped = null,
      pw_pending_salt = null,
      pw_pending_iterations = null,
      updated_at = now()
  where user_id = v_uid
    and key_id = p_key_id
    and status = 'active'
    and updated_at = p_expected_updated_at
  returning * into v_row;

  if not found then
    raise exception 'Chìa vừa thay đổi ở máy khác, hãy tải lại trang' using errcode = 'P0001';
  end if;

  return v_row;
end $$;

-- Cập nhật bản khóa bằng mật khẩu (dùng khi mở được bằng chìa trên máy / mã khôi phục
-- sau khi mật khẩu đã được đặt lại).
create function public.update_password_wrap(
  p_key_id uuid,
  p_expected_updated_at timestamptz,
  p_pw_wrapped text,
  p_pw_salt text,
  p_pw_iterations int
) returns public.user_keys
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.user_keys;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  update public.user_keys
  set pw_wrapped = p_pw_wrapped,
      pw_salt = p_pw_salt,
      pw_iterations = p_pw_iterations,
      pw_pending_wrapped = null,
      pw_pending_salt = null,
      pw_pending_iterations = null,
      updated_at = now()
  where user_id = v_uid
    and key_id = p_key_id
    and status = 'active'
    and updated_at = p_expected_updated_at
  returning * into v_row;

  if not found then
    raise exception 'Chìa vừa thay đổi ở máy khác, hãy tải lại trang' using errcode = 'P0001';
  end if;

  return v_row;
end $$;

-- Thay mã khôi phục mới (chỉ gọi sau khi người dùng đã nhập lại đúng mã mới).
create function public.update_recovery_wrap(
  p_key_id uuid,
  p_expected_updated_at timestamptz,
  p_recovery_wrapped text,
  p_recovery_salt text
) returns public.user_keys
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.user_keys;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  update public.user_keys
  set recovery_wrapped = p_recovery_wrapped,
      recovery_salt = p_recovery_salt,
      recovery_checked_at = now(),
      updated_at = now()
  where user_id = v_uid
    and key_id = p_key_id
    and status = 'active'
    and updated_at = p_expected_updated_at
  returning * into v_row;

  if not found then
    raise exception 'Chìa vừa thay đổi ở máy khác, hãy tải lại trang' using errcode = 'P0001';
  end if;

  return v_row;
end $$;

-- Ghi thời điểm vừa kiểm tra đúng mã khôi phục.
create function public.mark_recovery_checked(p_key_id uuid) returns public.user_keys
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.user_keys;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  update public.user_keys
  set recovery_checked_at = now(),
      updated_at = now()
  where user_id = v_uid
    and key_id = p_key_id
    and status = 'active'
  returning * into v_row;

  if not found then
    raise exception 'Không tìm thấy chìa đang dùng' using errcode = 'P0001';
  end if;

  return v_row;
end $$;

------------------------------------------------------------
-- 2. HÀM PHỤ TRỢ KIỂM TRA CHUỖI MÃ HÓA
------------------------------------------------------------
create function public.is_enc_text(val text) returns boolean
language sql immutable set search_path = ''
as $$
  select val is null or val = '' or val like 'enc1:%'
$$;

create function public.jsonb_null_to_sql(val jsonb) returns jsonb
language sql immutable set search_path = ''
as $$
  select case when val is null or val = 'null'::jsonb then null else val end
$$;

create function public.is_enc_content(val jsonb) returns boolean
language sql immutable set search_path = ''
as $$
  select val is null
    or val = 'null'::jsonb
    or (val - 'draftKey') = '{}'::jsonb
    or (
      val ? 'enc'
      and (val ->> 'enc') like 'enc1:%'
      and (val - 'draftKey' - 'enc') = '{}'::jsonb
    )
$$;

-- Đếm số dòng còn chữ thường của một tài khoản trên tất cả 11 bảng.
create function public.count_plain_rows_for(p_uid uuid) returns int
language sql stable security definer set search_path = ''
as $$
  select (
    (select count(*)::int from public.entries where user_id = p_uid and (
      not public.is_enc_text(title) or not public.is_enc_text(content_text) or not public.is_enc_content(content)
    )) +
    (select count(*)::int from public.entry_versions where user_id = p_uid and (
      not public.is_enc_text(title) or not public.is_enc_text(content_text) or not public.is_enc_content(content)
    )) +
    (select count(*)::int from public.answers where user_id = p_uid and not public.is_enc_text(content)) +
    (select count(*)::int from public.letters where user_id = p_uid and (
      not public.is_enc_text(title) or not public.is_enc_text(reply)
    )) +
    (select count(*)::int from public.letter_contents where user_id = p_uid and not public.is_enc_text(content)) +
    (select count(*)::int from public.drafts where user_id = p_uid and (
      not public.is_enc_text(title) or not public.is_enc_text(content)
    )) +
    (select count(*)::int from public.notes where user_id = p_uid and not public.is_enc_text(content)) +
    (select count(*)::int from public.achievements where user_id = p_uid and (
      not public.is_enc_text(title) or not public.is_enc_text(detail)
    )) +
    (select count(*)::int from public.categories where user_id = p_uid and not public.is_enc_text(name)) +
    (select count(*)::int from public.moods where user_id = p_uid and not public.is_enc_text(name)) +
    (select count(*)::int from public.note_kinds where user_id = p_uid and not public.is_enc_text(name))
  )
$$;

create function public.count_unencrypted_rows() returns int
language plpgsql stable security definer set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;
  return public.count_plain_rows_for(auth.uid());
end $$;

-- Cho phép có nháp mới bên cạnh nháp đang khóa bằng chìa archived.
-- Cách đơn giản nhất: thêm cột archived_key_id (null cho nháp đang dùng) và đổi unique index thành partial index
-- chỉ áp dụng khi archived_key_id is null. Nhờ vậy nháp cũ giữ nguyên không bị xóa/ghi đè, và khi mở lại
-- bằng mã cũ nếu ô đó đã có nháp mới thì chuyển nháp cũ sang bài nháp nhật ký.
alter table public.drafts add column archived_key_id uuid;

do $$
declare
  r record;
begin
  for r in
    select conname
    from pg_constraint
    where conrelid = 'public.drafts'::regclass
      and contype = 'u'
  loop
    execute format('alter table public.drafts drop constraint %I', r.conname);
  end loop;
end $$;

drop index if exists public.one_letter_draft;
create unique index drafts_active_answer_uniq on public.drafts (user_id, question_date)
  where archived_key_id is null and question_date is not null;
create unique index drafts_active_reply_uniq on public.drafts (letter_id, user_id)
  where archived_key_id is null and letter_id is not null;
create unique index one_letter_draft on public.drafts (user_id)
  where kind = 'letter' and archived_key_id is null;

-- Bắt đầu nhật ký mới: chuyển chìa active cũ sang archived, đánh dấu nháp cũ thuộc chìa archived,
-- và tạo chìa active mới trong cùng 1 transaction.
create function public.start_fresh_key(
  p_new_key_id uuid,
  p_pw_wrapped text,
  p_pw_salt text,
  p_pw_iterations int,
  p_recovery_wrapped text,
  p_recovery_salt text
) returns public.user_keys
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_old_key_id uuid;
  v_row public.user_keys;
  v_plain int;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  perform 1 from public.profiles where id = v_uid for update;

  select key_id into v_old_key_id
  from public.user_keys
  where user_id = v_uid and status = 'active';

  update public.user_keys
  set status = 'archived',
      pw_pending_wrapped = null,
      pw_pending_salt = null,
      pw_pending_iterations = null,
      updated_at = now()
  where user_id = v_uid and status = 'active';

  if v_old_key_id is not null then
    perform set_config('dayseye.reencrypting', 'on', true);
    update public.drafts
    set archived_key_id = v_old_key_id
    where user_id = v_uid and archived_key_id is null;
    perform set_config('dayseye.reencrypting', 'off', true);
  end if;

  v_plain := public.count_plain_rows_for(v_uid);

  insert into public.user_keys (
    user_id, key_id, status,
    pw_wrapped, pw_salt, pw_iterations,
    recovery_wrapped, recovery_salt,
    recovery_checked_at, locked_at
  ) values (
    v_uid, p_new_key_id, 'active',
    p_pw_wrapped, p_pw_salt, p_pw_iterations,
    p_recovery_wrapped, p_recovery_salt,
    now(), case when v_plain = 0 then now() else null end
  )
  returning * into v_row;

  return v_row;
end $$;

------------------------------------------------------------
-- 3. CỘT text_size, is_empty, text_mark TRÊN entries & entry_versions
------------------------------------------------------------
alter table public.entries
  add column text_size int check (text_size is null or text_size >= 0),
  add column is_empty boolean,
  add column text_mark text;

alter table public.entry_versions
  add column text_size int check (text_size is null or text_size >= 0),
  add column is_empty boolean,
  add column text_mark text;

grant insert (text_size, is_empty, text_mark), update (text_size, is_empty, text_mark)
  on public.entries to authenticated;

create function public.entry_is_blank(p_title text, p_content_text text, p_is_empty boolean) returns boolean
language sql immutable set search_path = ''
as $$
  select case
    when p_is_empty is not null then p_is_empty
    else public.is_blank(p_title, p_content_text)
  end
$$;

create function public.entry_text_len(p_content_text text, p_text_size int) returns int
language sql immutable set search_path = ''
as $$
  select coalesce(p_text_size, char_length(p_content_text))
$$;

create or replace function public.text_length(e public.entries) returns int
language sql stable set search_path = ''
as $$
  select coalesce(e.text_size, char_length(e.content_text))
$$;

create or replace function public.stash_version(entry public.entries) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  newest public.entry_versions;
begin
  if public.entry_is_blank(entry.title, entry.content_text, entry.is_empty) then
    return;
  end if;

  select * into newest from public.entry_versions
  where entry_id = entry.id order by created_at desc limit 1;

  if found then
    if entry.text_mark is not null and newest.text_mark is not null then
      if newest.text_mark = entry.text_mark then
        return;
      end if;
    elsif newest.title = entry.title and newest.content is not distinct from entry.content then
      return;
    end if;
  end if;

  insert into public.entry_versions (
    entry_id, user_id, title, content, content_text,
    text_size, is_empty, text_mark, saved_at
  ) values (
    entry.id, entry.user_id, entry.title, entry.content, entry.content_text,
    entry.text_size, entry.is_empty, entry.text_mark, entry.updated_at
  );
end $$;

create or replace function public.keep_old_version() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if current_setting('dayseye.reencrypting', true) = 'on' then
    return null;
  end if;

  if public.entry_text_len(new.content_text, new.text_size) * 2 < public.entry_text_len(old.content_text, old.text_size)
    or public.entry_is_blank(new.title, new.content_text, new.is_empty)
    or not exists (
      select 1 from public.entry_versions
      where entry_id = old.id and created_at > now() - interval '10 minutes'
    )
  then
    perform public.stash_version(old);
  end if;
  return null;
end $$;

drop trigger keep_old_version on public.entries;
create trigger keep_old_version after update on public.entries
for each row when (
  current_setting('dayseye.reencrypting', true) is distinct from 'on'
  and (
    (old.text_mark is not null and new.text_mark is not null and old.text_mark is distinct from new.text_mark)
    or (
      (old.text_mark is null or new.text_mark is null)
      and (
        old.title is distinct from new.title
        or old.content - 'draftKey' is distinct from new.content - 'draftKey'
      )
    )
  )
)
execute function public.keep_old_version();

create or replace function public.restore_version(p_version_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  version public.entry_versions;
  entry public.entries;
begin
  select * into version from public.entry_versions
  where id = p_version_id and user_id = auth.uid();
  select * into entry from public.entries
  where id = version.entry_id and user_id = auth.uid() and deleted_at is null for update;
  if not found then
    raise exception 'Không khôi phục được bản này';
  end if;

  perform public.stash_version(entry);
  update public.entries set
    title = version.title,
    content_text = version.content_text,
    text_size = version.text_size,
    is_empty = version.is_empty,
    text_mark = version.text_mark,
    content = (version.content - 'draftKey')
      || jsonb_strip_nulls(jsonb_build_object('draftKey', entry.content -> 'draftKey'))
  where id = entry.id;
end $$;

create or replace function public.trash_entry(p_id uuid) returns boolean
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

  if not public.entry_is_blank(entry.title, entry.content_text, entry.is_empty) then
    update public.entries set deleted_at = now() where id = p_id;
    return true;
  end if;

  select * into version from public.entry_versions
  where entry_id = p_id and created_at >= (
    select max(created_at) - interval '10 minutes' from public.entry_versions where entry_id = p_id
  )
  order by coalesce(text_size, char_length(content_text)) desc, created_at desc limit 1;

  if not found then
    delete from public.entries where id = p_id;
    return true;
  end if;

  update public.entries set
    deleted_at = now(),
    title = version.title,
    content = version.content,
    content_text = version.content_text,
    text_size = version.text_size,
    is_empty = version.is_empty,
    text_mark = version.text_mark
  where id = p_id;
  return true;
end $$;

------------------------------------------------------------
-- 4. NỚI RỘNG CHECK CONSTRAINT CHO CHUỖI enc1:
------------------------------------------------------------
do $$
declare
  r record;
begin
  for r in
    select t.relname as tbl, c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and c.contype = 'c'
      and (
        (t.relname = 'categories' and pg_get_constraintdef(c.oid) ~ '\mname\M')
        or (t.relname = 'moods' and pg_get_constraintdef(c.oid) ~ '\mname\M')
        or (t.relname = 'entries' and pg_get_constraintdef(c.oid) ~ '\mtitle\M')
        or (t.relname = 'letters' and pg_get_constraintdef(c.oid) ~ '\mtitle\M')
        or (t.relname = 'drafts' and pg_get_constraintdef(c.oid) like '%char_length(title)%')
        or (t.relname = 'note_kinds' and pg_get_constraintdef(c.oid) ~ '\mname\M')
        or (t.relname = 'notes' and pg_get_constraintdef(c.oid) ~ '\mcontent\M')
        or (t.relname = 'achievements' and (
          pg_get_constraintdef(c.oid) ~ '\mtitle\M' or pg_get_constraintdef(c.oid) ~ '\mdetail\M'
        ))
      )
  loop
    execute format('alter table public.%I drop constraint %I', r.tbl, r.conname);
  end loop;
end $$;

alter table public.categories add constraint categories_name_check check (
  (name like 'enc1:%' and char_length(name) <= 1000)
  or char_length(btrim(name)) between 1 and 50
);
alter table public.moods add constraint moods_name_check check (
  (name like 'enc1:%' and char_length(name) <= 1000)
  or char_length(btrim(name)) between 1 and 50
);
alter table public.entries add constraint entries_title_check check (
  (title like 'enc1:%' and char_length(title) <= 4000)
  or char_length(title) <= 200
);
alter table public.letters add constraint letters_title_check check (
  (title like 'enc1:%' and char_length(title) <= 4000)
  or char_length(btrim(title)) between 1 and 200
);
alter table public.drafts add constraint drafts_title_check check (
  (title like 'enc1:%' and char_length(title) <= 4000)
  or char_length(title) <= 200
);
alter table public.note_kinds add constraint note_kinds_name_check check (
  (name like 'enc1:%' and char_length(name) <= 1000)
  or char_length(btrim(name)) between 1 and 20
);
alter table public.notes add constraint notes_content_check check (
  (content like 'enc1:%' and char_length(content) <= 4000)
  or char_length(btrim(content)) between 1 and 200
);
alter table public.achievements add constraint achievements_title_check check (
  (title like 'enc1:%' and char_length(title) <= 2000)
  or char_length(btrim(title)) between 1 and 100
);
alter table public.achievements add constraint achievements_detail_check check (
  (detail like 'enc1:%' and char_length(detail) <= 8000)
  or char_length(detail) <= 500
);

------------------------------------------------------------
-- 5. CẬP NHẬT TRIGGER CŨ ĐỂ KHÔNG ĐỔI THỜI GIAN KHI REENCRYPT
------------------------------------------------------------
create or replace function public.check_entry() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if current_setting('dayseye.reencrypting', true) = 'on' then
    return new;
  end if;

  if new.entry_date > public.today_vn() then
    raise exception 'Không được chọn ngày tương lai';
  end if;

  if tg_op = 'INSERT' then
    new.published_at := null;
  else
    new.published_at := old.published_at;
  end if;

  if new.status = 'done' and new.published_at is null then
    new.published_at := now();
  end if;

  new.updated_at := now();
  return new;
end $$;

create or replace function public.set_draft_time() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if current_setting('dayseye.reencrypting', true) = 'on' then
    return new;
  end if;
  new.updated_at := now();
  return new;
end $$;

create or replace function public.check_note_kind() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if current_setting('dayseye.reencrypting', true) = 'on' then
    return new;
  end if;
  new.name := btrim(new.name);
  if tg_op = 'INSERT' then
    perform 1 from public.profiles where id = new.user_id for update;
    if (select count(*) from public.note_kinds where user_id = new.user_id) >= 12 then
      raise exception 'Tối đa 12 loại lời nhắc';
    end if;
  end if;
  return new;
end $$;

create or replace function public.check_note() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if current_setting('dayseye.reencrypting', true) = 'on' then
    return new;
  end if;
  new.content := btrim(new.content);
  if tg_op = 'UPDATE' then
    new.updated_at := now();
  end if;
  return new;
end $$;

create or replace function public.check_achievement() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if current_setting('dayseye.reencrypting', true) = 'on' then
    return new;
  end if;
  new.title := btrim(new.title);
  new.detail := btrim(coalesce(new.detail, ''));
  if new.happened_on > (now() at time zone 'Asia/Ho_Chi_Minh')::date then
    raise exception 'Không thể chọn ngày tương lai';
  end if;
  if tg_op = 'UPDATE' then
    new.updated_at := now();
  end if;
  return new;
end $$;

------------------------------------------------------------
-- 6. TRIGGER CHẶN GHI CHỮ THƯỜNG KHI TÀI KHOẢN ĐÃ CÓ CHÌA
------------------------------------------------------------
create function public.require_encrypted_if_keyed() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_ok boolean := true;
begin
  if current_setting('dayseye.reencrypting', true) = 'on' then
    return new;
  end if;

  if not exists (select 1 from public.user_keys where user_id = new.user_id) then
    return new;
  end if;

  case tg_table_name
    when 'entries', 'entry_versions' then
      v_ok := public.is_enc_text(new.title)
        and public.is_enc_text(new.content_text)
        and public.is_enc_content(new.content);
    when 'answers', 'letter_contents', 'notes' then
      v_ok := public.is_enc_text(new.content);
    when 'letters' then
      v_ok := public.is_enc_text(new.title) and public.is_enc_text(new.reply);
    when 'drafts' then
      v_ok := public.is_enc_text(new.title) and public.is_enc_text(new.content);
    when 'achievements' then
      v_ok := public.is_enc_text(new.title) and public.is_enc_text(new.detail);
    when 'categories', 'moods', 'note_kinds' then
      v_ok := public.is_enc_text(new.name);
    else
      v_ok := true;
  end case;

  if not v_ok then
    raise exception 'Web vừa có bản mới, hãy tải lại trang' using errcode = 'P0001';
  end if;

  return new;
end $$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'entries', 'entry_versions', 'answers', 'letters', 'letter_contents',
    'drafts', 'notes', 'achievements', 'categories', 'moods', 'note_kinds'
  ] loop
    execute format(
      'create trigger zz_require_encrypted before insert or update on public.%I
       for each row execute function public.require_encrypted_if_keyed()',
      t
    );
  end loop;
end $$;

-- Bảo vệ dòng đang khóa bằng chìa archived: không cho UPDATE trực tiếp đổi giá trị cột chữ
-- trừ khi đi qua reencrypt_row (dayseye.reencrypting = 'on'). Riêng cột name của categories/moods/note_kinds
-- vẫn cho phép người dùng đổi sang tên mới.
create function public.is_archived_enc_text(p_uid uuid, val text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select val is not null
    and val like 'enc1:%'
    and split_part(val, ':', 2) ~ '^[0-9a-f-]{36}$'
    and exists (
      select 1 from public.user_keys
      where user_id = p_uid and status = 'archived' and key_id = split_part(val, ':', 2)::uuid
    )
$$;

create function public.is_archived_enc_content(p_uid uuid, val jsonb) returns boolean
language sql stable security definer set search_path = ''
as $$
  select val is not null
    and val <> 'null'::jsonb
    and val ? 'enc'
    and public.is_archived_enc_text(p_uid, val ->> 'enc')
$$;

create function public.protect_archived_encrypted() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_blocked boolean := false;
begin
  if current_setting('dayseye.reencrypting', true) = 'on' then
    return new;
  end if;

  case tg_table_name
    when 'entries', 'entry_versions' then
      v_blocked :=
        (public.is_archived_enc_text(old.user_id, old.title) and new.title is distinct from old.title)
        or (public.is_archived_enc_text(old.user_id, old.content_text) and new.content_text is distinct from old.content_text)
        or (public.is_archived_enc_content(old.user_id, old.content) and new.content is distinct from old.content);
    when 'answers', 'letter_contents', 'notes' then
      v_blocked := public.is_archived_enc_text(old.user_id, old.content) and new.content is distinct from old.content;
    when 'letters' then
      v_blocked :=
        (public.is_archived_enc_text(old.user_id, old.title) and new.title is distinct from old.title)
        or (public.is_archived_enc_text(old.user_id, old.reply) and new.reply is distinct from old.reply);
    when 'drafts' then
      v_blocked :=
        (public.is_archived_enc_text(old.user_id, old.title) and new.title is distinct from old.title)
        or (public.is_archived_enc_text(old.user_id, old.content) and new.content is distinct from old.content);
    when 'achievements' then
      v_blocked :=
        (public.is_archived_enc_text(old.user_id, old.title) and new.title is distinct from old.title)
        or (public.is_archived_enc_text(old.user_id, old.detail) and new.detail is distinct from old.detail);
    else
      v_blocked := false;
  end case;

  if v_blocked then
    raise exception 'Không thể sửa nội dung đang khóa bằng chìa cũ' using errcode = 'P0001';
  end if;

  return new;
end $$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'entries', 'entry_versions', 'answers', 'letters', 'letter_contents',
    'drafts', 'notes', 'achievements'
  ] loop
    execute format(
      'create trigger zz_protect_archived before update on public.%I
       for each row execute function public.protect_archived_encrypted()',
      t
    );
  end loop;
end $$;

------------------------------------------------------------
-- 7. HÀM KHÓA BÀI CŨ & MỞ LẠI BÀI CŨ AN TOÀN
------------------------------------------------------------

-- Đọc nội dung thư còn niêm phong CHỈ để mã hóa lần đầu (locked_at is null)
-- hoặc mở lại bằng chìa archived của chính chủ.
create function public.get_sealed_letter_for_lock(p_letter_id uuid) returns text
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_content text;
  v_key_id text;
  v_has_unlocked_active boolean;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  select lc.content into v_content
  from public.letter_contents lc
  join public.letters l on l.id = lc.letter_id and l.user_id = lc.user_id
  where lc.letter_id = p_letter_id and lc.user_id = v_uid;

  if not found then
    raise exception 'Không tìm thấy thư này' using errcode = 'P0001';
  end if;

  if v_content not like 'enc1:%' then
    select exists (
      select 1 from public.user_keys
      where user_id = v_uid and status = 'active' and locked_at is null
    ) into v_has_unlocked_active;

    if v_has_unlocked_active then
      return v_content;
    end if;
    raise exception 'Không được đọc nội dung thư này' using errcode = '42501';
  end if;

  -- Nếu đang khóa bằng một chìa archived của chính chủ thì cho phép đọc để khóa lại bằng chìa mới.
  v_key_id := split_part(v_content, ':', 2);
  if v_key_id ~ '^[0-9a-f-]{36}$' and exists (
    select 1 from public.user_keys
    where user_id = v_uid and status = 'archived' and key_id = v_key_id::uuid
  ) then
    return v_content;
  end if;

  raise exception 'Không được đọc nội dung thư này' using errcode = '42501';
end $$;

-- Kiểm tra một chuỗi có phải chữ thường hoặc đang khóa bằng chìa archived của p_uid không.
create function public.is_reencryptable_text(p_uid uuid, val text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select val is null
    or val = ''
    or val not like 'enc1:%'
    or (
      split_part(val, ':', 2) ~ '^[0-9a-f-]{36}$'
      and exists (
        select 1 from public.user_keys
        where user_id = p_uid and status = 'archived' and key_id = split_part(val, ':', 2)::uuid
      )
    )
$$;

create function public.is_reencryptable_content(p_uid uuid, val jsonb) returns boolean
language sql stable security definer set search_path = ''
as $$
  select val is null
    or (val - 'draftKey') = '{}'::jsonb
    or not (val ? 'enc')
    or public.is_reencryptable_text(p_uid, val ->> 'enc')
$$;

create function public.is_active_enc_text(p_active_key uuid, val text) returns boolean
language sql immutable set search_path = ''
as $$
  select val is null or val = '' or val like ('enc1:' || p_active_key::text || ':%')
$$;

create function public.is_active_enc_content(p_active_key uuid, val jsonb) returns boolean
language sql immutable set search_path = ''
as $$
  select val is null
    or val = 'null'::jsonb
    or (val - 'draftKey') = '{}'::jsonb
    or (
      val ? 'enc'
      and (val ->> 'enc') like ('enc1:' || p_active_key::text || ':%')
      and (val - 'draftKey' - 'enc') = '{}'::jsonb
    )
$$;

-- Ghi đè từng dòng trong lúc khóa bài cũ hoặc mở lại bài cũ.
-- Chỉ ghi khi dòng hiện tại khớp p_expected, đang là chữ thường hoặc khóa bằng chìa archived,
-- và dữ liệu mới được khóa bằng chìa active của chính chủ. Không đổi timestamp, không sinh bản cũ.
create function public.reencrypt_row(
  p_table text,
  p_id uuid,
  p_expected jsonb,
  p_new jsonb
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_active_key uuid;
  v_e public.entries;
  v_ev public.entry_versions;
  v_a public.answers;
  v_l public.letters;
  v_lc public.letter_contents;
  v_d public.drafts;
  v_n public.notes;
  v_ac public.achievements;
  v_c public.categories;
  v_m public.moods;
  v_nk public.note_kinds;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  select key_id into v_active_key
  from public.user_keys
  where user_id = v_uid and status = 'active';
  if v_active_key is null then
    raise exception 'Chưa có chìa đang dùng' using errcode = 'P0001';
  end if;

  perform set_config('dayseye.reencrypting', 'on', true);

  case p_table
    when 'entries' then
      select * into v_e from public.entries where id = p_id and user_id = v_uid for update;
      if not found then raise exception 'Không tìm thấy bài viết' using errcode = 'P0001'; end if;
      if v_e.title is distinct from (p_expected ->> 'title')
        or v_e.content_text is distinct from (p_expected ->> 'content_text')
        or v_e.content is distinct from public.jsonb_null_to_sql(p_expected -> 'content')
      then
        raise exception 'Dòng vừa thay đổi, cần đọc lại' using errcode = 'P0001';
      end if;
      if not (
        public.is_reencryptable_text(v_uid, v_e.title)
        and public.is_reencryptable_text(v_uid, v_e.content_text)
        and public.is_reencryptable_content(v_uid, v_e.content)
      ) then
        raise exception 'Dòng đã được khóa bằng chìa hiện tại' using errcode = 'P0001';
      end if;
      if not (
        public.is_active_enc_text(v_active_key, p_new ->> 'title')
        and public.is_active_enc_text(v_active_key, p_new ->> 'content_text')
        and public.is_active_enc_content(v_active_key, public.jsonb_null_to_sql(p_new -> 'content'))
      ) then
        raise exception 'Dữ liệu mới chưa được khóa đúng chìa' using errcode = 'P0001';
      end if;
      update public.entries set
        title = coalesce(p_new ->> 'title', ''),
        content = public.jsonb_null_to_sql(p_new -> 'content'),
        content_text = coalesce(p_new ->> 'content_text', ''),
        text_size = (p_new ->> 'text_size')::int,
        is_empty = (p_new ->> 'is_empty')::boolean,
        text_mark = p_new ->> 'text_mark'
      where id = p_id and user_id = v_uid
      returning * into v_e;
      return to_jsonb(v_e);

    when 'entry_versions' then
      select * into v_ev from public.entry_versions where id = p_id and user_id = v_uid for update;
      if not found then raise exception 'Không tìm thấy bản cũ' using errcode = 'P0001'; end if;
      if v_ev.title is distinct from (p_expected ->> 'title')
        or v_ev.content_text is distinct from (p_expected ->> 'content_text')
        or v_ev.content is distinct from public.jsonb_null_to_sql(p_expected -> 'content')
      then
        raise exception 'Dòng vừa thay đổi, cần đọc lại' using errcode = 'P0001';
      end if;
      if not (
        public.is_reencryptable_text(v_uid, v_ev.title)
        and public.is_reencryptable_text(v_uid, v_ev.content_text)
        and public.is_reencryptable_content(v_uid, v_ev.content)
      ) then
        raise exception 'Dòng đã được khóa bằng chìa hiện tại' using errcode = 'P0001';
      end if;
      if not (
        public.is_active_enc_text(v_active_key, p_new ->> 'title')
        and public.is_active_enc_text(v_active_key, p_new ->> 'content_text')
        and public.is_active_enc_content(v_active_key, public.jsonb_null_to_sql(p_new -> 'content'))
      ) then
        raise exception 'Dữ liệu mới chưa được khóa đúng chìa' using errcode = 'P0001';
      end if;
      update public.entry_versions set
        title = coalesce(p_new ->> 'title', ''),
        content = public.jsonb_null_to_sql(p_new -> 'content'),
        content_text = coalesce(p_new ->> 'content_text', ''),
        text_size = (p_new ->> 'text_size')::int,
        is_empty = (p_new ->> 'is_empty')::boolean,
        text_mark = p_new ->> 'text_mark'
      where id = p_id and user_id = v_uid
      returning * into v_ev;
      return to_jsonb(v_ev);

    when 'answers' then
      select * into v_a from public.answers where id = p_id and user_id = v_uid for update;
      if not found then raise exception 'Không tìm thấy câu trả lời' using errcode = 'P0001'; end if;
      if v_a.content is distinct from (p_expected ->> 'content') then
        raise exception 'Dòng vừa thay đổi, cần đọc lại' using errcode = 'P0001';
      end if;
      if not public.is_reencryptable_text(v_uid, v_a.content) then
        raise exception 'Dòng đã được khóa bằng chìa hiện tại' using errcode = 'P0001';
      end if;
      if not public.is_active_enc_text(v_active_key, p_new ->> 'content') then
        raise exception 'Dữ liệu mới chưa được khóa đúng chìa' using errcode = 'P0001';
      end if;
      update public.answers set content = p_new ->> 'content'
      where id = p_id and user_id = v_uid returning * into v_a;
      return to_jsonb(v_a);

    when 'letters' then
      select * into v_l from public.letters where id = p_id and user_id = v_uid for update;
      if not found then raise exception 'Không tìm thấy thư' using errcode = 'P0001'; end if;
      if v_l.title is distinct from (p_expected ->> 'title')
        or v_l.reply is distinct from (p_expected ->> 'reply')
      then
        raise exception 'Dòng vừa thay đổi, cần đọc lại' using errcode = 'P0001';
      end if;
      if not (
        public.is_reencryptable_text(v_uid, v_l.title)
        and public.is_reencryptable_text(v_uid, v_l.reply)
      ) then
        raise exception 'Dòng đã được khóa bằng chìa hiện tại' using errcode = 'P0001';
      end if;
      if not (
        public.is_active_enc_text(v_active_key, p_new ->> 'title')
        and public.is_active_enc_text(v_active_key, p_new ->> 'reply')
      ) then
        raise exception 'Dữ liệu mới chưa được khóa đúng chìa' using errcode = 'P0001';
      end if;
      update public.letters set
        title = p_new ->> 'title',
        reply = p_new ->> 'reply'
      where id = p_id and user_id = v_uid returning * into v_l;
      return to_jsonb(v_l);

    when 'letter_contents' then
      select * into v_lc from public.letter_contents where letter_id = p_id and user_id = v_uid for update;
      if not found then raise exception 'Không tìm thấy nội dung thư' using errcode = 'P0001'; end if;
      if v_lc.content is distinct from (p_expected ->> 'content') then
        raise exception 'Dòng vừa thay đổi, cần đọc lại' using errcode = 'P0001';
      end if;
      if not public.is_reencryptable_text(v_uid, v_lc.content) then
        raise exception 'Dòng đã được khóa bằng chìa hiện tại' using errcode = 'P0001';
      end if;
      if not public.is_active_enc_text(v_active_key, p_new ->> 'content') then
        raise exception 'Dữ liệu mới chưa được khóa đúng chìa' using errcode = 'P0001';
      end if;
      update public.letter_contents set content = p_new ->> 'content'
      where letter_id = p_id and user_id = v_uid returning * into v_lc;
      return to_jsonb(v_lc);

    when 'drafts' then
      select * into v_d from public.drafts where id = p_id and user_id = v_uid for update;
      if not found then raise exception 'Không tìm thấy bản nháp' using errcode = 'P0001'; end if;
      if v_d.title is distinct from (p_expected ->> 'title')
        or v_d.content is distinct from (p_expected ->> 'content')
      then
        raise exception 'Dòng vừa thay đổi, cần đọc lại' using errcode = 'P0001';
      end if;
      if not (
        public.is_reencryptable_text(v_uid, v_d.title)
        and public.is_reencryptable_text(v_uid, v_d.content)
      ) then
        raise exception 'Dòng đã được khóa bằng chìa hiện tại' using errcode = 'P0001';
      end if;
      if not (
        public.is_active_enc_text(v_active_key, p_new ->> 'title')
        and public.is_active_enc_text(v_active_key, p_new ->> 'content')
      ) then
        raise exception 'Dữ liệu mới chưa được khóa đúng chìa' using errcode = 'P0001';
      end if;
      -- Nếu nháp này đang ở trạng thái archived_key_id và ô đó chưa có nháp mới thì đưa về active (null).
      -- Nếu ô đó đã có nháp mới thì giữ nguyên archived_key_id (web sẽ chuyển nháp cũ thành bài nháp nhật ký).
      if v_d.archived_key_id is not null then
        if (v_d.kind = 'letter' and exists (select 1 from public.drafts where user_id = v_uid and kind = 'letter' and archived_key_id is null))
          or (v_d.kind = 'answer' and exists (select 1 from public.drafts where user_id = v_uid and question_date = v_d.question_date and archived_key_id is null))
          or (v_d.kind = 'reply' and exists (select 1 from public.drafts where user_id = v_uid and letter_id = v_d.letter_id and archived_key_id is null))
        then
          update public.drafts set
            title = coalesce(p_new ->> 'title', ''),
            content = coalesce(p_new ->> 'content', '')
          where id = p_id and user_id = v_uid returning * into v_d;
          return to_jsonb(v_d);
        end if;
      end if;
      update public.drafts set
        title = coalesce(p_new ->> 'title', ''),
        content = coalesce(p_new ->> 'content', ''),
        archived_key_id = null
      where id = p_id and user_id = v_uid returning * into v_d;
      return to_jsonb(v_d);

    when 'notes' then
      select * into v_n from public.notes where id = p_id and user_id = v_uid for update;
      if not found then raise exception 'Không tìm thấy lời nhắc' using errcode = 'P0001'; end if;
      if v_n.content is distinct from (p_expected ->> 'content') then
        raise exception 'Dòng vừa thay đổi, cần đọc lại' using errcode = 'P0001';
      end if;
      if not public.is_reencryptable_text(v_uid, v_n.content) then
        raise exception 'Dòng đã được khóa bằng chìa hiện tại' using errcode = 'P0001';
      end if;
      if not public.is_active_enc_text(v_active_key, p_new ->> 'content') then
        raise exception 'Dữ liệu mới chưa được khóa đúng chìa' using errcode = 'P0001';
      end if;
      update public.notes set content = p_new ->> 'content'
      where id = p_id and user_id = v_uid returning * into v_n;
      return to_jsonb(v_n);

    when 'achievements' then
      select * into v_ac from public.achievements where id = p_id and user_id = v_uid for update;
      if not found then raise exception 'Không tìm thấy thành tựu' using errcode = 'P0001'; end if;
      if v_ac.title is distinct from (p_expected ->> 'title')
        or v_ac.detail is distinct from (p_expected ->> 'detail')
      then
        raise exception 'Dòng vừa thay đổi, cần đọc lại' using errcode = 'P0001';
      end if;
      if not (
        public.is_reencryptable_text(v_uid, v_ac.title)
        and public.is_reencryptable_text(v_uid, v_ac.detail)
      ) then
        raise exception 'Dòng đã được khóa bằng chìa hiện tại' using errcode = 'P0001';
      end if;
      if not (
        public.is_active_enc_text(v_active_key, p_new ->> 'title')
        and public.is_active_enc_text(v_active_key, p_new ->> 'detail')
      ) then
        raise exception 'Dữ liệu mới chưa được khóa đúng chìa' using errcode = 'P0001';
      end if;
      update public.achievements set
        title = p_new ->> 'title',
        detail = coalesce(p_new ->> 'detail', '')
      where id = p_id and user_id = v_uid returning * into v_ac;
      return to_jsonb(v_ac);

    when 'categories' then
      select * into v_c from public.categories where id = p_id and user_id = v_uid for update;
      if not found then raise exception 'Không tìm thấy loại nhật ký' using errcode = 'P0001'; end if;
      if v_c.name is distinct from (p_expected ->> 'name') then
        raise exception 'Dòng vừa thay đổi, cần đọc lại' using errcode = 'P0001';
      end if;
      if not public.is_reencryptable_text(v_uid, v_c.name) then
        raise exception 'Dòng đã được khóa bằng chìa hiện tại' using errcode = 'P0001';
      end if;
      if not public.is_active_enc_text(v_active_key, p_new ->> 'name') then
        raise exception 'Dữ liệu mới chưa được khóa đúng chìa' using errcode = 'P0001';
      end if;
      update public.categories set name = p_new ->> 'name'
      where id = p_id and user_id = v_uid returning * into v_c;
      return to_jsonb(v_c);

    when 'moods' then
      select * into v_m from public.moods where id = p_id and user_id = v_uid for update;
      if not found then raise exception 'Không tìm thấy cảm xúc' using errcode = 'P0001'; end if;
      if v_m.name is distinct from (p_expected ->> 'name') then
        raise exception 'Dòng vừa thay đổi, cần đọc lại' using errcode = 'P0001';
      end if;
      if not public.is_reencryptable_text(v_uid, v_m.name) then
        raise exception 'Dòng đã được khóa bằng chìa hiện tại' using errcode = 'P0001';
      end if;
      if not public.is_active_enc_text(v_active_key, p_new ->> 'name') then
        raise exception 'Dữ liệu mới chưa được khóa đúng chìa' using errcode = 'P0001';
      end if;
      update public.moods set name = p_new ->> 'name'
      where id = p_id and user_id = v_uid returning * into v_m;
      return to_jsonb(v_m);

    when 'note_kinds' then
      select * into v_nk from public.note_kinds where id = p_id and user_id = v_uid for update;
      if not found then raise exception 'Không tìm thấy loại lời nhắc' using errcode = 'P0001'; end if;
      if v_nk.name is distinct from (p_expected ->> 'name') then
        raise exception 'Dòng vừa thay đổi, cần đọc lại' using errcode = 'P0001';
      end if;
      if not public.is_reencryptable_text(v_uid, v_nk.name) then
        raise exception 'Dòng đã được khóa bằng chìa hiện tại' using errcode = 'P0001';
      end if;
      if not public.is_active_enc_text(v_active_key, p_new ->> 'name') then
        raise exception 'Dữ liệu mới chưa được khóa đúng chìa' using errcode = 'P0001';
      end if;
      update public.note_kinds set name = p_new ->> 'name'
      where id = p_id and user_id = v_uid returning * into v_nk;
      return to_jsonb(v_nk);

    else
      raise exception 'Bảng không hợp lệ' using errcode = 'P0001';
  end case;
end $$;

-- Đánh dấu khóa xong CHỈ KHI không còn bất kỳ dòng chữ thường nào trên tất cả 11 bảng.
create function public.finish_lock() returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_remaining int;
begin
  if v_uid is null then
    raise exception 'Chưa đăng nhập' using errcode = '42501';
  end if;

  perform 1 from public.profiles where id = v_uid for update;

  if not exists (select 1 from public.user_keys where user_id = v_uid and status = 'active') then
    raise exception 'Chưa có chìa đang dùng' using errcode = 'P0001';
  end if;

  v_remaining := public.count_plain_rows_for(v_uid);
  if v_remaining > 0 then
    return jsonb_build_object('done', false, 'remaining', v_remaining);
  end if;

  update public.user_keys
  set locked_at = coalesce(locked_at, now()),
      updated_at = now()
  where user_id = v_uid and status = 'active';

  return jsonb_build_object('done', true, 'remaining', 0);
end $$;

-- Phân quyền thực thi hàm: thu quyền public/anon, chỉ cấp cho authenticated các hàm cần thiết.
revoke execute on function
  public.create_user_key(uuid, text, text, int, text, text),
  public.set_pending_password_wrap(uuid, timestamptz, text, text, int),
  public.commit_pending_password_wrap(uuid, timestamptz),
  public.clear_pending_password_wrap(uuid, timestamptz),
  public.update_password_wrap(uuid, timestamptz, text, text, int),
  public.update_recovery_wrap(uuid, timestamptz, text, text),
  public.mark_recovery_checked(uuid),
  public.start_fresh_key(uuid, text, text, int, text, text),
  public.is_enc_text(text),
  public.jsonb_null_to_sql(jsonb),
  public.is_enc_content(jsonb),
  public.is_archived_enc_text(uuid, text),
  public.is_archived_enc_content(uuid, jsonb),
  public.protect_archived_encrypted(),
  public.count_plain_rows_for(uuid),
  public.count_unencrypted_rows(),
  public.entry_is_blank(text, text, boolean),
  public.entry_text_len(text, int),
  public.require_encrypted_if_keyed(),
  public.get_sealed_letter_for_lock(uuid),
  public.is_reencryptable_text(uuid, text),
  public.is_reencryptable_content(uuid, jsonb),
  public.is_active_enc_text(uuid, text),
  public.is_active_enc_content(uuid, jsonb),
  public.reencrypt_row(text, uuid, jsonb, jsonb),
  public.finish_lock()
from public, anon, authenticated;

grant execute on function
  public.create_user_key(uuid, text, text, int, text, text),
  public.set_pending_password_wrap(uuid, timestamptz, text, text, int),
  public.commit_pending_password_wrap(uuid, timestamptz),
  public.clear_pending_password_wrap(uuid, timestamptz),
  public.update_password_wrap(uuid, timestamptz, text, text, int),
  public.update_recovery_wrap(uuid, timestamptz, text, text),
  public.mark_recovery_checked(uuid),
  public.start_fresh_key(uuid, text, text, int, text, text),
  public.count_unencrypted_rows(),
  public.get_sealed_letter_for_lock(uuid),
  public.reencrypt_row(text, uuid, jsonb, jsonb),
  public.finish_lock()
to authenticated;

------------------------------------------------------------
-- 8. CẬP NHẬT backup_rows THÊM BẢNG user_keys
------------------------------------------------------------
create or replace function public.backup_rows(p_token text, p_table text, p_after text default null) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  key text := case p_table when 'letter_contents' then 'letter_id' else 'id' end;
  source text := format('select * from public.%I', p_table);
  result jsonb;
begin
  if p_token is null or not exists (
    select 1 from public.backup_access
    where token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
  ) then
    raise exception 'Sai mã sao lưu' using errcode = '42501';
  end if;
  if p_table is null or p_table not in (
    'profiles', 'user_keys', 'characters', 'seed_log', 'garden_items', 'categories', 'moods',
    'entries', 'answers', 'letters', 'letter_contents', 'drafts',
    'note_kinds', 'notes', 'achievements', 'app_settings'
  ) then
    raise exception 'Không có bảng này trong danh sách sao lưu';
  end if;

  if p_table = 'profiles' then
    source := 'select p.*, u.email from public.profiles p join auth.users u on u.id = p.id';
  end if;

  execute format(
    'select coalesce(jsonb_agg(to_jsonb(page)), ''[]'') from (
       select * from (%s) source
       where $1 is null or %2$I::text collate "C" > $1
       order by %2$I::text collate "C" limit 500
     ) page', source, key)
  into result using p_after;

  return jsonb_build_object(
    'rows', result,
    'counts', jsonb_build_object(
      'profiles', (select count(*) from public.profiles),
      'user_keys', (select count(*) from public.user_keys),
      'characters', (select count(*) from public.characters),
      'seed_log', (select count(*) from public.seed_log),
      'garden_items', (select count(*) from public.garden_items),
      'categories', (select count(*) from public.categories),
      'moods', (select count(*) from public.moods),
      'entries', (select count(*) from public.entries),
      'answers', (select count(*) from public.answers),
      'letters', (select count(*) from public.letters),
      'letter_contents', (select count(*) from public.letter_contents),
      'drafts', (select count(*) from public.drafts),
      'note_kinds', (select count(*) from public.note_kinds),
      'notes', (select count(*) from public.notes),
      'achievements', (select count(*) from public.achievements),
      'app_settings', (select count(*) from public.app_settings)
    )
  );
end $$;
