// Bong bóng thoại màu vàng, dùng cho câu hỏi mỗi ngày và thư đã đến ngày mở.
// Từ 768px có mũi nhọn chỉ sang phải, về phía bông hoa hoặc hòm thư. tailClassName là độ cao của mũi nhọn.
export default function SpeechBubble({ className = '', tailClassName = 'top-14', children }) {
  return (
    <section
      className={`relative rounded-[28px] bg-highlight px-5 py-5 text-on-brand md:rounded-[32px] md:px-7.5 md:py-6 ${className}`}
    >
      <svg
        viewBox="0 0 64 60"
        preserveAspectRatio="none"
        aria-hidden="true"
        className={`absolute left-[calc(100%-6px)] hidden h-13 w-7 md:block lg:w-13 ${tailClassName}`}
      >
        <path d="M0 0L64 26L0 60z" fill="var(--color-highlight)" />
      </svg>
      {children}
    </section>
  )
}
