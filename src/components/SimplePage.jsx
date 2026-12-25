// Khung nội dung dùng chung cho các trang có menu: tiêu đề, một dòng mô tả và phần thêm nếu có.
// aside là phần nằm bên phải tiêu đề.
// scene là nền vẽ riêng của trang (không có thì trang dùng nền trơn), sceneText là màu chữ nằm thẳng trên nền đó.
export default function SimplePage({
  title,
  message = 'Đang xây dựng',
  aside,
  scene,
  sceneText = '',
  className = '',
  children,
}) {
  return (
    <main
      className={`px-4.5 pt-[calc(24px+env(safe-area-inset-top))] pb-32 md:pt-7.5 md:pr-8 md:pb-7 md:pl-[calc(272px+var(--safe-left))] ${className}`}
    >
      {scene}
      <header className={`flex items-center justify-between gap-4 ${sceneText}`}>
        <div className="min-w-0">
          <h1 className="text-[28px] leading-[1.3] font-semibold">{title}</h1>
          {message && <p className={`mt-1 ${scene ? '' : 'text-ink-soft'}`}>{message}</p>}
        </div>
        {aside}
      </header>
      {children}
    </main>
  )
}
