-- Bản cũ của bài nhật ký. Database tự cất bản cũ mỗi khi tiêu đề hoặc nội dung bị thay đổi.
-- Người dùng chỉ đọc được, mọi việc thêm và khôi phục đều đi qua các hàm bên dưới.

alter table public.entries add unique (id, user_id); -- để bảng dưới nối bằng cả hai cột

create table public.entry_versions (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null,
  user_id uuid not null,
  title text not null,
  content jsonb,
  content_text text not null,
  saved_at timestamptz not null, -- lúc bản này được viết
  created_at timestamptz not null default clock_timestamp(), -- lúc bản này bị thay bằng bản khác
  -- Xóa hẳn bài thì các bản cũ của nó cũng mất theo.
  foreign key (entry_id, user_id) references public.entries (id, user_id) on delete cascade
);
create index on public.entry_versions (entry_id, user_id, created_at);
create index on public.entry_versions (created_at);

alter table public.entry_versions enable row level security;
revoke all on public.entry_versions from public, anon, authenticated;
grant select on public.entry_versions to authenticated;
create policy "đọc bản cũ của mình" on public.entry_versions
  for select to authenticated using (user_id = (select auth.uid()));

-- Bài không có chữ nào, chỉ có khoảng trắng cũng tính là trống.
create function public.is_blank(title text, content_text text) returns boolean
language sql immutable set search_path = ''
as $$ select title !~ '\S' and content_text !~ '\S' $$;

-- Cất một bản của bài. Bỏ qua bản trống và bản giống hệt bản vừa cất trước đó.
create function public.stash_version(entry public.entries) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  newest public.entry_versions;
begin
  if public.is_blank(entry.title, entry.content_text) then
    return;
  end if;

  select * into newest from public.entry_versions
  where entry_id = entry.id order by created_at desc limit 1;
  if newest.title = entry.title and newest.content is not distinct from entry.content then
    return;
  end if;

  insert into public.entry_versions (entry_id, user_id, title, content, content_text, saved_at)
  values (entry.id, entry.user_id, entry.title, entry.content, entry.content_text, entry.updated_at);
end $$;

-- Web tự lưu sau mỗi 2 giây ngừng gõ, nên mỗi bài chỉ cất tối đa một bản trong 10 phút.
-- Riêng khi chữ mất đi hơn một nửa hoặc bài bị xóa trắng thì luôn cất.
create function public.keep_old_version() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if char_length(new.content_text) * 2 < char_length(old.content_text)
    or public.is_blank(new.title, new.content_text)
    or not exists (
      select 1 from public.entry_versions
      where entry_id = old.id and created_at > now() - interval '10 minutes'
    )
  then
    perform public.stash_version(old);
  end if;
  return null;
end $$;

-- draftKey là mã do web đặt, không phải chữ của người dùng, nên không tính là thay đổi.
create trigger keep_old_version after update on public.entries
for each row when (
  old.title is distinct from new.title
  or old.content - 'draftKey' is distinct from new.content - 'draftKey'
)
execute function public.keep_old_version();

-- Web gọi hàm này trước khi ghi đè bản đang có trên Supabase (bài bị sửa trên hai máy).
create function public.keep_current_version(p_entry_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  entry public.entries;
begin
  select * into entry from public.entries
  where id = p_entry_id and user_id = auth.uid() for update;
  if found then
    perform public.stash_version(entry);
  end if;
end $$;

-- Khôi phục một bản cũ. Bản đang có được cất trước. Không đổi status và published_at.
create function public.restore_version(p_version_id uuid) returns void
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
    -- Giữ mã draftKey của bài, chỉ thay phần chữ.
    content = (version.content - 'draftKey')
      || jsonb_strip_nulls(jsonb_build_object('draftKey', entry.content -> 'draftKey'))
  where id = entry.id;
end $$;

-- Hàm mới tạo thì ai cũng gọi được, nên phải thu lại rồi mới cấp cho người đã đăng nhập.
revoke execute on function
  public.is_blank(text, text),
  public.stash_version(public.entries),
  public.keep_old_version(),
  public.keep_current_version(uuid),
  public.restore_version(uuid)
from public, anon, authenticated;
grant execute on function public.keep_current_version(uuid), public.restore_version(uuid) to authenticated;
