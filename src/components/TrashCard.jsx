// Tờ thu nhỏ và hộp thoại mở to của trang "Đã xóa gần đây" (mục 2.28).
// Nhật ký: giấy kẻ dòng có hoa héo dần, mở to hiện toàn bộ content_text đã tải sẵn.
// Thư: phong bì có tem và lá phủ dần, mở to KHÔNG hiện nội dung và KHÔNG gọi letter_contents.
import { useEffect, useRef } from 'react'
import { formatFullDay, getDaysLeft, toDay } from '../lib/dates.js'
import { isMotionReduced } from '../lib/scenePlay.js'
import Button from './Button.jsx'
import EntryTitle from './EntryTitle.jsx'
import ErrorText from './ErrorText.jsx'
import { FlowerHead, FlowerIcon, Leaf } from './Flower.jsx'
import { StampArt } from './Stamp.jsx'
import { AutumnLeaf } from './TrashScene.jsx'

const TILTS = [-1.6, 1.1, -0.7, 1.7, -1.1]
const COVER_LEAVES = [
  [-6, -8, -40],
  [90, 60, 60],
  [-5, 74, 110],
  [92, -6, 20],
  [46, -10, -70],
]

function WiltedFlower({ mood, daysLeft, className = '' }) {
  const clamped = Math.max(0, Math.min(30, daysLeft))
  const q = (30 - clamped) / 30
  return (
    <svg viewBox="-36 -92 72 98" aria-hidden="true" className={className}>
      <g style={{ filter: `saturate(${1 - q * 0.75})` }} transform={`rotate(${q * 20})`}>
        {mood ? (
          <>
            <path d="M0 2C-3 -22 3 -37 0 -54" fill="none" stroke="#5a6b30" strokeWidth="4" strokeLinecap="round" />
            <path
              d="M0 -12C-16 -12 -20 -22 -21 -28C-9 -27 -2 -22 0 -12zM0 -20C13 -20 18 -29 19 -35C8 -34 2 -30 0 -20z"
              fill="#5a6b30"
            />
            <g transform={`translate(0 -58) rotate(${q * 52}) translate(0 -5)`}>
              <FlowerHead flower={mood.flower} color={mood.color} face={mood.face} />
            </g>
          </>
        ) : (
          <Leaf stem="#5a6b30" color="#8fae45" />
        )}
      </g>
    </svg>
  )
}

function LetterStamps({ item, isBig = false }) {
  const twoStamps = Boolean(item.replied_at)
  const sizeCls = isBig ? 'size-full' : 'size-full'
  if (!twoStamps) {
    return (
      <span className="trash-stp">
        <svg viewBox="0 0 60 72" className={sizeCls} aria-hidden="true">
          <StampArt mood={item.mood} />
        </svg>
      </span>
    )
  }
  return (
    <span className="trash-stp trash-stp-pair flex shrink-0 items-center gap-1">
      <svg viewBox="0 0 60 72" className="h-full flex-1" aria-hidden="true">
        <StampArt mood={item.mood} />
      </svg>
      <svg viewBox="0 0 60 72" className="h-full flex-1" aria-hidden="true">
        <StampArt mood={item.reply_mood} />
      </svg>
    </span>
  )
}

export function TrashMiniCard({ item, index, kind, title, now, isFirst, onOpen }) {
  const daysLeft = getDaysLeft(item.deleted_at, now)
  const clamped = Math.max(0, Math.min(30, daysLeft))
  const coverCount = Math.floor(((30 - clamped) / 30) * 5)
  const isSoon = daysLeft <= 3
  const isMail = kind === 'thu'
  const tilt = TILTS[index % TILTS.length]

  return (
    <button
      type="button"
      data-trash-id={item.id}
      data-guide={isFirst ? 'trash-first' : undefined}
      onClick={(e) => onOpen(item, e.currentTarget)}
      style={{ '--r': `${tilt}deg` }}
      className={`trash-g1 ${isMail ? 'trash-mail' : 'trash-pg'}`}
    >
      {isMail ? (
        <>
          <span className="trash-seal" aria-hidden="true" />
          <LetterStamps item={item} />
          {COVER_LEAVES.slice(0, coverCount).map(([lx, ly, rot], j) => (
            <svg
              key={j}
              aria-hidden="true"
              className="trash-lf"
              style={{ left: `${lx}%`, top: `${ly}%`, transform: `rotate(${rot}deg)` }}
              viewBox="-15 -35 30 42"
            >
              <AutumnLeaf x={0} y={0} rotate={0} scale={1} tintIndex={j} />
            </svg>
          ))}
        </>
      ) : (
        <WiltedFlower mood={item.mood} daysLeft={daysLeft} className="trash-fw" />
      )}
      <b>
        {!isMail && item.status === 'done' ? (
          <EntryTitle title={item.title} publishedAt={item.published_at} />
        ) : (
          title
        )}
      </b>
      <small className={isSoon ? 'soon' : ''}>
        {daysLeft > 0 ? `Còn ${daysLeft} ngày` : 'Sắp bị xóa hẳn'}
      </small>
    </button>
  )
}

export function TrashDetailDialog({ item, kind, title, moods = [], now, fromEl, restoring, error, onRestore, onPurge, onClose }) {
  const dialogRef = useRef(null)
  const cardRef = useRef(null)
  const closingRef = useRef(false)
  const daysLeft = getDaysLeft(item.deleted_at, now)
  const isSoon = daysLeft <= 3
  const isMail = kind === 'thu'
  const hasTitle = Boolean(item.title?.trim())
  const moodMap = new Map(moods.map((m) => [m.id, m]))
  const secondaryMoods =
    hasTitle && item.mood
      ? (item.secondary_mood_ids ?? [])
          .map((id) => moodMap.get(id))
          .filter((m) => m && m.id !== item.mood.id)
      : []

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined
    if (!dialog.open) dialog.showModal()

    const card = cardRef.current
    if (card && fromEl && !isMotionReduced()) {
      const a = fromEl.getBoundingClientRect()
      const b = card.getBoundingClientRect()
      card.animate(
        [
          {
            transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${Math.max(0.2, a.width / Math.max(1, b.width))})`,
            opacity: 0.4,
          },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 340, easing: 'cubic-bezier(0.3, 0.9, 0.4, 1)' },
      )
    }

    return () => {
      if (dialog.open) dialog.close()
    }
  }, [fromEl])

  function finishClose() {
    if (closingRef.current) return
    closingRef.current = true
    const target = fromEl
    onClose()
    if (target?.isConnected) {
      requestAnimationFrame(() => target.focus({ preventScroll: true }))
    }
  }

  function handleClose() {
    const card = cardRef.current
    if (!card || !fromEl || isMotionReduced()) {
      finishClose()
      return
    }
    const a = fromEl.getBoundingClientRect()
    const b = card.getBoundingClientRect()
    const anim = card.animate(
      [
        { transform: 'none', opacity: 1 },
        {
          transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${Math.max(0.2, a.width / Math.max(1, b.width))})`,
          opacity: 0.4,
        },
      ],
      { duration: 220, easing: 'cubic-bezier(0.3, 0.9, 0.4, 1)' },
    )
    anim.onfinish = finishClose
  }

  const mailMessage = item.opened_at
    ? 'Khôi phục để đọc lại thư.'
    : 'Thư còn niêm phong nên không xem được nội dung. Khôi phục thì thư trở lại như trước khi xóa.'

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        handleClose()
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleClose()
      }}
      className="trash-view m-0 max-h-none max-w-none bg-transparent p-4 backdrop:bg-[#3c2218]/55"
    >
      <div
        ref={cardRef}
        className={`trash-big ${isMail ? 'trash-mail' : 'trash-pg'}`}
      >
        <button type="button" onClick={handleClose} aria-label="Đóng" className="trash-cx">
          ×
        </button>
        {isMail ? (
          <>
            <span className="trash-seal" aria-hidden="true" />
            <LetterStamps item={item} isBig />
          </>
        ) : (
          <WiltedFlower mood={item.mood} daysLeft={daysLeft} className="trash-fw" />
        )}
        <h3>
          {!isMail && item.status === 'done' ? (
            <EntryTitle title={item.title} publishedAt={item.published_at} />
          ) : (
            title
          )}
        </h3>
        <small>
          {isMail
            ? `Viết ${formatFullDay(toDay(new Date(item.created_at)))}, mở ${formatFullDay(item.open_date)}`
            : `${item.status === 'draft' ? 'Bản nháp, ' : ''}Viết ngày ${formatFullDay(item.entry_date)}`}
        </small>
        {secondaryMoods.length > 0 && (
          <div
            className="mt-2 flex flex-wrap items-center gap-1.5"
            aria-label={`Cảm xúc đi kèm: ${secondaryMoods.map((m) => m.name).join(', ')}`}
          >
            {secondaryMoods.map((m) => (
              <span
                key={m.id}
                title={m.name}
                className="inline-flex size-6.5 items-center justify-center rounded-full bg-field"
              >
                <FlowerIcon {...m} size={20} />
              </span>
            ))}
          </div>
        )}
        <div className="tx whitespace-pre-wrap wrap-anywhere">
          {isMail ? mailMessage : (item.content_text || 'Bài này chưa có nội dung.')}
        </div>
        <small className={isSoon ? 'soon' : ''}>
          {daysLeft > 0 ? `Còn ${daysLeft} ngày nữa sẽ mất hẳn` : 'Sắp bị xóa hẳn'}
        </small>
        {error && (
          <div className="mt-2.5 text-center">
            <ErrorText>{error}</ErrorText>
          </div>
        )}
        <div className="a">
          <Button
            kind="main"
            disabled={restoring}
            onClick={() => onRestore(item, cardRef.current)}
            className="min-h-11 flex-1 px-3 whitespace-nowrap"
          >
            {restoring ? 'Đang khôi phục…' : 'Khôi phục'}
          </Button>
          <Button
            onClick={() => onPurge(item)}
            disabled={restoring}
            className="min-h-11 flex-1 border-[1.5px] border-[#6b675f] !bg-[#fffdf6] px-3 whitespace-nowrap !text-[#23211d]"
          >
            Xóa hẳn
          </Button>
        </div>
      </div>
    </dialog>
  )
}
