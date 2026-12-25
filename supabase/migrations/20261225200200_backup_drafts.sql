-- Sao lưu thêm bảng drafts. Hàm giống bản trong file 20261225170200, chỉ thêm 'drafts' ở hai chỗ.
-- Bản Code.gs cũ trên Google vẫn chạy được: nó chỉ tải các bảng nó biết, số đếm thừa thì bỏ qua.
-- Quyền gọi hàm giữ nguyên vì dùng "create or replace".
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
    'profiles', 'categories', 'moods', 'entries', 'answers', 'letters', 'letter_contents', 'drafts', 'app_settings'
  ) then
    raise exception 'Không có bảng này trong danh sách sao lưu';
  end if;

  -- Khôi phục phải ghép người dùng theo email, vì tài khoản đăng ký lại có id khác.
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
      'categories', (select count(*) from public.categories),
      'moods', (select count(*) from public.moods),
      'entries', (select count(*) from public.entries),
      'answers', (select count(*) from public.answers),
      'letters', (select count(*) from public.letters),
      'letter_contents', (select count(*) from public.letter_contents),
      'drafts', (select count(*) from public.drafts),
      'app_settings', (select count(*) from public.app_settings)
    )
  );
end $$;
