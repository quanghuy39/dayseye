// Cảnh bóc dấu niêm phong: bấm vào dấu thì dấu nứt, nắp mở, thư trượt lên.
// onOpen mở thư trên Supabase, trả về { content } hoặc { error }. Thành công rồi mới chạy cảnh,
// nên mất mạng thì dấu còn nguyên. onRead(content) chuyển sang trang đọc thư.
import { useEffect, useRef, useState } from 'react'
import { formatFullDay, toDay } from '../lib/dates.js'
import Button from './Button.jsx'
import { SealIcon } from './Seal.jsx'
import Stamp from './Stamp.jsx'

const SCENE_TIME = 1900 // mili giây, khớp với thời gian chuyển động của lá thư bên dưới

// Tiêu đề dài (tối đa 200 ký tự) thì chữ và phong bì nhỏ hơn, để lá thư trượt lên không che tiêu đề.
const isLongTitle = (title) => title.length > 70
export const getTitleSize = (title) => (isLongTitle(title) ? 'text-xl md:text-2xl' : 'text-[29px] md:text-[40px]')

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
      isOpen
        ? `opacity-0 ${side === 'left' ? '-translate-x-12 translate-y-10 -rotate-24' : 'translate-x-12 translate-y-11 rotate-22'}`
        : ''
    }`

  return (
    <div className="relative flex min-h-dvh flex-col items-center px-6 pt-[calc(88px+env(safe-area-inset-top))] pb-[calc(24px+env(safe-area-inset-bottom))] md:pt-14">
      <header className="max-w-180 text-center md:px-12">
        <p className="font-semibold text-balance">
          Bạn viết ngày {formatFullDay(toDay(new Date(letter.created_at)))}, hẹn mở{' '}
          {letter.open_date === today ? 'hôm nay' : `ngày ${formatFullDay(letter.open_date)}`}
        </p>
        <h1 className={`mt-2 leading-[1.2] font-bold text-balance wrap-anywhere ${getTitleSize(letter.title)}`}>
          {letter.title}
        </h1>
      </header>

      {/* Phong bì tỉ lệ 524:350. Các lớp từ dưới lên: lòng bì, thư, thân bì, tem, nắp, dấu.
          isolate: thứ tự lớp chỉ tính trong phong bì, nếu không thì nắp đã lật sẽ nằm sau nền trời. */}
      <div
        className={`relative isolate mt-30 mb-6 aspect-[524/350] md:my-auto ${
          isLongTitle(letter.title) ? 'w-[min(100%,420px,50vh)]' : 'w-[min(100%,524px,68vh)]'
        }`}
      >
        <div className="absolute inset-0 rounded-[5%/7.5%] bg-(--envelope-inside) shadow-[10px_16px_0_var(--letter-shadow)]" />
        <div
          className={`absolute inset-x-[6.5%] top-[4%] h-[92%] overflow-hidden rounded-[14px] bg-cream px-7 py-6 text-[15px] leading-[1.7] text-on-brand transition-transform delay-1050 duration-800 ease-out md:text-lg ${
            isOpen ? '-translate-y-[41%]' : ''
          }`}
        >
          <p className="line-clamp-4 whitespace-pre-wrap wrap-anywhere">{content}</p>
        </div>
        <svg viewBox="0 0 524 350" aria-hidden="true" className="absolute inset-0 size-full">
          <path d="M0 24L238 200Q262 214 286 200L524 24V324Q524 350 498 350H26Q0 350 0 324z" fill="var(--envelope)" />
          <path d="M10 340L222 182M514 340L302 182" className="stroke-(--envelope-line)" strokeWidth="3" />
          {/* Dấu bưu điện cạnh con tem */}
          <g transform="translate(400 300)" fill="none" className="stroke-seal" strokeWidth="2.2" opacity=".7">
            <circle r="26" />
            <circle r="19" />
          </g>
          <rect x="426.5" y="232.5" width="80.5" height="96.5" rx="3.5" fill="var(--old-envelope-flap)" />
        </svg>
        <Stamp mood={letter.mood} className="top-[67.4%] left-[82.1%] w-[14%]" />
        {/* Nắp lật ngược lên quanh mép trên. Lật được nửa chừng thì nằm sau lá thư. */}
        <svg
          viewBox="0 0 524 216"
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 w-full origin-top transition-[scale,z-index] ease-in-out [transition-delay:450ms,800ms] [transition-duration:700ms,0s] ${
            isOpen ? '-z-1 -scale-y-55' : 'z-1'
          }`}
        >
          <path d="M0 28V26Q0 0 26 0H498Q524 0 524 26V28L286 200Q262 214 238 200z" fill="var(--envelope-flap)" />
        </svg>
        <button
          type="button"
          aria-label="Bóc dấu niêm phong để mở thư"
          onClick={handleOpen}
          disabled={working || isOpen}
          className={`absolute top-[56%] left-1/2 z-2 size-15 -translate-1/2 rounded-full transition-transform hover:not-disabled:scale-105 active:not-disabled:scale-95 md:size-26 ${
            isOpen ? 'pointer-events-none' : ''
          }`}
        >
          {/* Lúc còn nguyên thì che bằng một dấu liền, để không thấy vệt giữa hai nửa. */}
          {!isOpen && <SealIcon className="absolute inset-0 z-1 size-full" />}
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
          <p aria-live="polite" className="rounded-full bg-cream px-5.5 py-3 font-semibold text-on-brand">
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
