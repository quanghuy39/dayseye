// Tờ giấy viết thư: viền sọc ở đầu giấy, đường lề đỏ, tiêu đề và nội dung trên dòng kẻ.
// fields: { title, content }. onEdit nhận phần vừa đổi, ví dụ { title: '...' }.

export default function LetterPaper({ fields, readOnly, onEdit }) {
  // Ô nhập và khối đo chiều cao bên dưới phải giống hệt nhau về lề và cỡ chữ.
  const textClass =
    'col-start-1 row-start-1 min-w-0 pr-5 pl-11 text-[17px] whitespace-pre-wrap wrap-anywhere md:pr-10 md:pl-21'

  return (
    <section className="relative flex min-h-100 min-w-0 flex-1 flex-col overflow-hidden rounded-[28px] bg-card pt-8.5 has-[textarea:focus-visible]:outline-3 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-brand">
      <div className="airmail-stripe absolute inset-x-0 top-0 h-3.25" />
      <div className="px-5 pb-5 pl-11 md:pr-10 md:pl-21">
        <label htmlFor="tieu-de-thu" className="text-[13px] text-ink-soft">
          Tiêu đề thư
        </label>
        <input
          id="tieu-de-thu"
          maxLength={200}
          autoComplete="off"
          value={fields.title}
          readOnly={readOnly}
          onChange={(event) => onEdit({ title: event.target.value })}
          className="mt-0.5 w-full bg-transparent text-[22px] font-semibold md:text-[26px]"
        />
      </div>
      {/* Khối chữ ẩn có cùng nội dung với ô nhập nên tờ giấy tự dài ra theo thư, ô nhập không phải cuộn bên trong.
          Nhờ vậy chữ và dòng kẻ luôn cuộn cùng nhau. Hai dòng trống ở cuối để luôn thừa chỗ cho dòng sắp gõ. */}
      <div className="grid flex-1">
        <div aria-hidden="true" className={`ruled-paper invisible ${textClass}`}>
          {fields.content}
          {'\n\n\n'}
        </div>
        <textarea
          aria-label="Nội dung thư"
          placeholder="Viết cho mình của sau này…"
          value={fields.content}
          readOnly={readOnly}
          onChange={(event) => onEdit({ content: event.target.value })}
          className={`ruled-paper size-full resize-none outline-none placeholder:text-ink-soft ${textClass}`}
        />
      </div>
      <div className="pointer-events-none absolute inset-y-0 top-3.25 left-7 w-0.5 bg-(--paper-margin) md:left-14.75" />
    </section>
  )
}
