-- Đổi nội dung câu hỏi số 7 (câu ngày 27/12/2026), giữ nguyên topic 'Cảm xúc' và level 'Sâu'.
-- Nếu đã có câu trả lời cho câu 7 hoặc nháp câu trả lời cho ngày 2026-12-27 thì báo lỗi để hủy.

do $$
begin
  if exists (select 1 from public.answers where question_position = 7) then
    raise exception 'Đã có câu trả lời cho câu hỏi số 7, hủy cập nhật';
  end if;

  if exists (
    select 1
    from public.drafts
    where kind = 'answer' and question_date = date '2026-12-27'
  ) then
    raise exception 'Đã có nháp câu trả lời cho ngày 2026-12-27, hủy cập nhật';
  end if;

  update public.questions
  set
    text = 'Sắp hết năm rồi, chuyện nào của năm nay bạn vẫn chưa buông được?',
    follow_up = 'Nó bắt đầu từ tháng mấy? Bạn muốn mang nó sang năm mới hay để lại?'
  where position = 7;
end $$;
