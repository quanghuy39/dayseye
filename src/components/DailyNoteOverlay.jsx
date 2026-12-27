// Lớp phủ "Lời nhắc mỗi ngày" (mục 2.29): tối xung quanh, tờ giấy thả dây xuống giữa màn hình.
import { useEffect, useRef } from 'react'
import { isMotionReduced } from '../lib/scenePlay.js'
import Button from './Button.jsx'

export default function DailyNoteOverlay({ note, kind, onClose }) {
  const buttonRef = useRef(null)

  useEffect(() => {
    buttonRef.current?.focus({ preventScroll: true })
    function handleKey(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  const color = kind?.color ?? '#FFE09A'
  const reduce = isMotionReduced()

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Lời nhắc hôm nay"
      className={`daily-note-overlay fixed inset-0 z-50 grid place-items-center bg-[#141c2c]/68 p-5 ${reduce ? '' : 'is-in'}`}
    >
      <div className="flex w-full max-w-[430px] flex-col items-center gap-6.5">
        <div
          style={{ '--dn-c': color }}
          className="daily-note-paper relative w-full rounded-[4px_4px_40px_4px] bg-(--dn-c) px-7.5 pt-11.5 pb-10 text-center text-[25px] leading-[1.35] font-bold text-[#23211d] wrap-anywhere"
        >
          <em aria-hidden="true" className="absolute bottom-[calc(100%-24px)] left-[calc(50%-1.5px)] h-[500px] w-[3px] bg-[#c98a3c]" />
          <span aria-hidden="true" className="absolute top-4 left-[calc(50%-7px)] size-3.5 rounded-full bg-[#74443a]" />
          {kind?.name && (
            <small className="mb-2.5 block text-sm font-semibold text-[#6b4030]">{kind.name}</small>
          )}
          <p>{note.content}</p>
        </div>
        <Button ref={buttonRef} kind="main" onClick={onClose} className="min-w-[150px]">
          Ok
        </Button>
      </div>
    </div>
  )
}
