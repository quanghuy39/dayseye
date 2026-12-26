// Hộp thoại dùng chung. Muốn mở thì vẽ <Dialog> ra, muốn đóng thì thôi vẽ nữa.
// Dùng thẻ <dialog> có sẵn của trình duyệt, nên con trỏ bàn phím tự được giữ bên trong
// và tự trở về nút cũ khi đóng.
import { useId, useLayoutEffect, useRef } from 'react'

export default function Dialog({ title, onClose, isWide = false, width, children }) {
  const ref = useRef(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  function handleKeyDown(event) {
    if (event.key !== 'Escape') return
    event.preventDefault() // để trang tự đóng, không phải trình duyệt
    event.stopPropagation()
    onClose()
  }

  // Android đóng hộp thoại bằng nút quay lại, lúc đó trình duyệt gọi onCancel.
  function handleCancel(event) {
    event.preventDefault()
    onClose()
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onKeyDown={handleKeyDown}
      onCancel={handleCancel}
      className="fixed inset-x-0 top-(--view-top) m-0 h-(--view-height) max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-transparent p-4 text-ink backdrop:bg-black/45 open:flex"
    >
      {/* m-auto: nằm giữa màn hình, và cuộn được khi hộp cao hơn màn hình. */}
      <section
        className={`m-auto flex w-full flex-col gap-3.5 rounded-[28px] bg-card p-6 md:p-7.5 ${width ?? (isWide ? 'max-w-145' : 'max-w-115')}`}
      >
        <h2 id={titleId} className="text-[22px] leading-[1.35] font-bold text-balance wrap-anywhere">
          {title}
        </h2>
        {children}
      </section>
    </dialog>
  )
}

// Hàng nút ở cuối hộp thoại.
export function DialogButtons({ children }) {
  return <div className="mt-2 flex flex-wrap justify-end gap-2.5">{children}</div>
}
