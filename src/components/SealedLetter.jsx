// Cảnh bóc dấu niêm phong: bấm vào dấu thì dấu nứt, nắp mở, thư trượt lên.
// onOpen mở thư trên Supabase, trả về { content } hoặc { error }. Thành công rồi mới chạy cảnh,
// nên mất mạng thì dấu còn nguyên. onRead(content) chuyển sang trang đọc thư.
import { useEffect, useRef, useState } from 'react'
import { formatFullDay, toDay } from '../lib/dates.js'
import Button from './Button.jsx'
import { SealIcon } from './Seal.jsx'

const SCENE_TIME = 1900 // mili giây, khớp với thời gian chuyển động của lá thư bên dưới

// Tiêu đề dài (tối đa 200 ký tự) thì chữ nhỏ hơn, để còn chỗ cho phong bì.
export const getTitleSize = (title) => (title.length > 70 ? 'text-xl md:text-2xl' : 'text-[29px] md:text-[40px]')

export default function SealedLetter({ letter, today, onOpen, onRead }) {
  const [content, setContent] = useState(null) // có nội dung nghĩa là thư đã mở, cảnh đang chạy
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const [sceneDone, setSceneDone] = useState(false)
  const readRef = useRef(null)
  const isOpen = content !== null

  useEffect(() => {
    if (!isOpen) return
    const timer = setTimeout(() => setSceneDone(true), SCENE_TIME)
    return () => clearTimeout(timer)
  }, [isOpen])

  // Dấu niêm phong đã biến mất, nên đưa con trỏ bàn phím sang nút "Đọc thư".
  useEffect(() => {
    if (sceneDone) readRef.current.querySelector('button').focus()
  }, [sceneDone])

  async function handleOpen() {
    setError('')
    setWorking(true)
    const result = await onOpen()
    setWorking(false)
    if (result.error) setError(result.error)
    else if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) onRead(result.content)
    else setContent(result.content)
  }

  const half = (side) =>
    `absolute inset-0 size-full transition-[translate,rotate,opacity] duration-700 ease-out ${
      isOpen ? `opacity-0 ${side === 'left' ? '-translate-x-12 translate-y-10 -rotate-24' : 'translate-x-12 translate-y-11 rotate-22'}` : ''
    }`

  return (
    <div className="relative flex min-h-dvh flex-col items-center px-6 pt-[calc(88px+env(safe-area-inset-top))] pb-[calc(24px+env(safe-area-inset-bottom))] md:pt-14">
      <header className="max-w-180 text-center md:px-12">
        <p className="font-semibold text-balance">
          Bạn viết ngày {formatFullDay(toDay(new Date(letter.created_at)))}, hẹn mở{' '}
          {letter.open_date === today ? 'hôm nay' : `ngày ${formatFullDay(letter.open_date)}`}
        </p>
        <h1 className={`mt-2 leading-[1.2] font-bold text-balance wrap-anywhere ${getTitleSize(letter.title)}`}>{letter.title}</h1>
      </header>

      {/* Phong bì tỉ lệ 520:320. Các lớp từ dưới lên: lòng bì, thư, thân bì, nắp, dấu. */}
      <div className="relative mt-30 mb-6 aspect-[520/320] w-[min(100%,520px,72vh)] md:my-auto">
        <div className="absolute inset-0 rounded-[20px] bg-(--envelope-inside)" />
        <div
          className={`absolute inset-x-[6.5%] top-[4%] h-[92%] overflow-hidden rounded-[14px] bg-[#fffdf6] px-7 py-6 text-[15px] leading-[1.7] text-on-brand transition-transform delay-1050 duration-800 ease-out md:text-lg ${
            isOpen ? '-translate-y-1/2' : ''
          }`}
        >
          <p className="line-clamp-4 whitespace-pre-wrap wrap-anywhere">{content}</p>
        </div>
        <svg viewBox="0 0 520 320" aria-hidden="true" className="absolute inset-0 size-full">
          <path d="M0 20L240 196Q260 210 280 196L520 20V300Q520 320 500 320H20Q0 320 0 300z" fill="var(--envelope)" />
          <path d="M6 314L226 176M514 314L294 176" stroke="var(--envelope-line)" strokeWidth="2.5" />
        </svg>
        {/* Nắp lật ngược lên quanh mép trên. Lật được nửa chừng thì nằm sau lá thư. */}
        <svg
          viewBox="0 0 520 206"
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 w-full origin-top transition-[scale,z-index] ease-in-out [transition-delay:450ms,800ms] [transition-duration:700ms,0s] ${
            isOpen ? '-z-1 -scale-y-72' : 'z-1'
          }`}
        >
          <path d="M0 22V18Q0 0 18 0H502Q520 0 520 18V22L282 190Q260 206 238 190z" fill="var(--envelope-flap)" />
        </svg>
        <button
          type="button"
          aria-label="Bóc dấu niêm phong để mở thư"
          onClick={handleOpen}
          disabled={working || isOpen}
          className={`absolute top-[51%] left-1/2 z-2 size-15 -translate-1/2 rounded-full transition-transform hover:not-disabled:scale-105 active:not-disabled:scale-95 md:size-23 ${
            isOpen ? 'pointer-events-none' : ''
          }`}
        >
          <SealIcon half="left" className={half('left')} />
          <SealIcon half="right" className={half('right')} />
        </button>
      </div>

      <div className="flex min-h-14 flex-col items-center gap-2.5" ref={readRef}>
        {error && (
          <p role="alert" className="rounded-2xl bg-card px-5 py-3 font-medium text-error">
            {error} Dấu niêm phong vẫn còn nguyên, hãy thử lại.
          </p>
        )}
        {!isOpen && (
          <p aria-live="polite" className="rounded-full bg-card px-5.5 py-3 font-semibold">
            {working ? 'Đang mở thư…' : 'Chạm vào dấu niêm phong để mở'}
          </p>
        )}
        {sceneDone && (
          <Button kind="dark" onClick={() => onRead(content)} className="px-9">
            Đọc thư
          </Button>
        )}
      </div>
    </div>
  )
}
