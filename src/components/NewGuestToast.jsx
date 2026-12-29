// Thẻ thông báo nhỏ chào đón vị khách mới mở khóa lần đầu ở trang chủ.
// Bấm vào thẻ để nhân vật nhún nhẹ chỉ vị trí; bấm × để đóng sớm.
import Guest, { GUEST_NAMES } from './Guest.jsx'

const PREVIEW_VIEW_BOX = {
  butterfly: '-28 -45 56 50',
  bee: '-28 -45 56 50',
  snail: '-22 -32 48 36',
  bird: '-34 -48 66 52',
  rabbit: '-30 -66 60 70',
}

function joinGuestNames(kinds) {
  const names = kinds.map((kind) => GUEST_NAMES[kind] ?? kind)
  if (names.length === 1) return names[0]
  if (names.length === 2) return `${names[0]} và ${names[1]}`
  return `${names.slice(0, -1).join(', ')} và ${names.at(-1)}`
}

function capitalize(text) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text
}

export default function NewGuestToast({ kinds, onPing, onClose }) {
  if (!kinds || kinds.length === 0) return null
  const mainKind = kinds[kinds.length - 1]
  const label = capitalize(joinGuestNames(kinds))

  return (
    <div
      role="status"
      onClick={onPing}
      className="guest-toast-in fixed bottom-[calc(126px+env(safe-area-inset-bottom))] left-1/2 z-30 flex w-[min(360px,calc(100vw-28px))] -translate-x-1/2 cursor-pointer items-center gap-3 rounded-2xl border-2 border-(--guest-new-ring) bg-card px-3.5 py-2.5 text-ink shadow-lg md:bottom-8 md:left-[calc(50%+128px)]"
    >
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-soft-highlight">
        <svg viewBox={PREVIEW_VIEW_BOX[mainKind] ?? '-28 -45 56 50'} className="size-8 overflow-visible" aria-hidden="true">
          <Guest kind={mainKind} />
        </svg>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-tight font-bold">Khách mới ghé vườn!</p>
        <p className="mt-0.5 text-xs leading-snug text-ink-soft">
          {label} vừa mở khóa lần đầu. Chạm để xem nhé!
        </p>
      </div>
      <button
        type="button"
        aria-label="Đóng thông báo"
        onClick={(event) => {
          event.stopPropagation()
          onClose?.()
        }}
        className="press-soft flex size-8 shrink-0 items-center justify-center rounded-full bg-selected text-base leading-none font-bold text-ink"
      >
        ×
      </button>
    </div>
  )
}
