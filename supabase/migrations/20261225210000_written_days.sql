-- Khu vườn và Lịch viết: mọi ngày đã viết và mọi ngày "đúng ngày" của người đang đăng nhập.
-- Trả về MỘT giá trị json, vì Supabase chỉ trả tối đa 1.000 dòng mỗi lần, thiếu dòng thì chuỗi dài nhất sẽ sai.
--   written  ngày có ít nhất một bài hoàn thành (chưa xóa) hoặc một câu trả lời
--   on_time  ngày có bài hoặc câu trả lời hoàn thành trong chính ngày đó, theo giờ Việt Nam
-- "security invoker": chạy bằng quyền của người gọi, nên Row Level Security vẫn chỉ cho thấy dữ liệu của mình.
create function public.get_written_days() returns json
language sql stable security invoker set search_path = ''
as $$
  with items as (
    select entry_date as day, published_at as done_at from public.entries
    where user_id = (select auth.uid()) and status = 'done' and deleted_at is null
    union all
    select question_date, answered_at from public.answers
    where user_id = (select auth.uid())
  )
  select json_build_object(
    'written', coalesce(json_agg(distinct day order by day), '[]'),
    'on_time', coalesce(
      json_agg(distinct day order by day) filter (where (done_at at time zone 'Asia/Ho_Chi_Minh')::date = day),
      '[]'
    )
  )
  from items
$$;

revoke execute on function public.get_written_days() from public, anon, authenticated;
grant execute on function public.get_written_days() to authenticated;
