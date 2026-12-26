// Biển gỗ tên tháng ở đầu trang Lịch viết, kèm hai mũi tên chuyển tháng hai bên.
// Cột gỗ cắm xuống phía sau hàng rào, thẳng hàng với tâm một thanh rào (tính theo mask "round" rộng 38px).
import { useLayoutEffect, useRef, useState } from 'react'
import { IconButton } from './Button.jsx'
import Icon from './Icon.jsx'

// Đo tâm thanh rào thứ k (tính từ 0) để cột biển gỗ luôn rơi đúng giữa thanh rào ở mọi cỡ màn hình.
function getPostCenter(width, isPhone) {
  if (!width) return isPhone ? 95 : 133
  const count = Math.max(1, Math.round(width / 38))
  const tile = width / count
  const index = isPhone ? Math.min(2, count - 1) : Math.min(3, count - 1)
  return (index + 0.5) * tile
}

export default function MonthSign({ title, canPrev, canNext, onPrev, onNext }) {
  const rowRef = useRef(null)
  const [postX, setPostX] = useState(133)

  useLayoutEffect(() => {
    const el = rowRef.current
    if (!el) return
    function measure() {
      const isPhone = !window.matchMedia('(min-width: 768px)').matches
      setPostX(getPostCenter(el.clientWidth, isPhone))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <header ref={rowRef} className="relative z-0 flex min-h-34 items-end pb-3.5 md:min-h-24 lg:min-h-22">
      {/* Cụm mũi tên trái + biển gỗ + mũi tên phải, tâm đặt đúng trên cột thanh rào.
          Dùng khung cố định cho hai mũi tên để ẩn/hiện không làm biển nhảy chỗ. */}
      <div
        className="relative flex -translate-x-1/2 items-center gap-2 md:gap-3"
        style={{ left: `max(${postX}px, 128px)` }}
      >
        <div className="flex size-11 shrink-0 items-center justify-center md:size-11.5">
          {canPrev && (
            <IconButton label="Tháng trước" onClick={onPrev} className="bg-card">
              <Icon name="back" />
            </IconButton>
          )}
        </div>

        {/* Tấm biển gỗ tự co giãn theo tên tháng. Cột gỗ nằm lớp sau và dài xuống quá ngọn rào. */}
        <div className="relative inline-flex items-center">
          {/* Cột gỗ: kéo dài xuống phía sau hàng rào (z-0 < hàng rào z-10 < lịch z-20). */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-28 w-2.5 -translate-x-1/2 bg-seal"
          />

          {/* Hai chiếc lá nhỏ trên mép biển */}
          <svg
            viewBox="-26 -24 52 26"
            width="42"
            height="21"
            aria-hidden="true"
            className="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 select-none"
          >
            <path transform="translate(2 0) rotate(-60) scale(0.9)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="#5f8a35" />
            <path transform="translate(-2 0) rotate(-140) scale(0.8)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="#9fbe5a" />
          </svg>

          {/* Tấm biển hình mũi tên sang phải */}
          <div className="relative flex min-h-10 items-center rounded-l-md bg-[#d6a15f] py-1.5 pr-3 pl-4 md:min-h-11 md:py-2 md:pr-4 md:pl-5">
            {/* Hai đường vân gỗ nhẹ */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-2 h-0.5 rounded bg-[#c08a49]/80" />
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-2 bottom-2 h-0.5 rounded bg-[#c08a49]/80" />
            <h1 className="relative text-[17px] leading-tight font-bold whitespace-nowrap text-[#23211d] md:text-[21px]">
              {title}
            </h1>
            {/* Đầu nhọn bên phải của biển gỗ */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-full h-full w-4 bg-[#d6a15f] md:w-4.5"
              style={{ clipPath: 'polygon(0 0, 100% 50%, 0 100%)' }}
            />
          </div>
        </div>

        {/* Chừa thêm một chút bên phải cho đầu nhọn của biển gỗ để mũi tên không chạm. */}
        <div className="ml-3 flex size-11 shrink-0 items-center justify-center md:ml-3.5 md:size-11.5">
          {canNext && (
            <IconButton label="Tháng sau" onClick={onNext} className="bg-card">
              <Icon name="next" />
            </IconButton>
          )}
        </div>
      </div>
    </header>
  )
}
