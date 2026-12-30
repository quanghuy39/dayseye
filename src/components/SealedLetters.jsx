// Dây phơi thư: mỗi thư đang niêm phong là một phong bì kẹp trên dây. Bấm vào thư thì gọi onChoose(letter).
// Mỗi dây có 1 thư trên điện thoại, 2 thư trên iPad dọc, 3 thư từ 1024px. Hết chỗ thì thêm dây bên dưới.
import { countDays, formatFullDay, toDay } from '../lib/dates.js'
import { play } from '../lib/scenePlay.js'
import { FlowerIcon } from './Flower.jsx'
import { SealIcon } from './Seal.jsx'
import Stamp from './Stamp.jsx'

const SIZES = [
  { perString: 1, className: 'md:hidden' },
  { perString: 2, className: 'hidden md:block lg:hidden' },
  { perString: 3, className: 'hidden lg:block' },
]
const ROW_HEIGHT = 248 // chiều cao của một hàng, gồm phong bì và khoảng trống bên dưới
const SWING_TIME = 1900 // khớp với chuyển động swing trong index.css
const TILTS = ['-3deg', '2deg', '-2deg'] // độ nghiêng theo vị trí, chỉ dùng từ 768px

function Peg({ className }) {
  return (
    <svg viewBox="0 0 13 34" aria-hidden="true" className={`absolute -top-4 h-8.5 w-3.25 ${className}`}>
      <rect width="13" height="34" rx="4" fill="var(--peg)" />
      <path d="M0 16h13" className="stroke-(--peg-dark)" strokeWidth="2.5" />
    </svg>
  )
}

// Một sợi dây chùng ở giữa, kéo ra sát mép màn hình. row là dây thứ mấy, tính từ 0.
function ClothesLine({ row }) {
  return (
    <svg
      viewBox="0 0 100 20"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute -inset-x-4.5 h-5 w-[calc(100%+36px)] md:-inset-x-8 md:w-[calc(100%+64px)]"
      style={{ top: row * ROW_HEIGHT + 8 }}
    >
      <path
        d="M0 2Q50 30 100 2"
        fill="none"
        className="stroke-(--letter-string)"
        strokeWidth="4"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

// Đưa chuột vào thì thư đung đưa một lần. Chỉ tính khi chuột nằm trong khung đứng yên bên ngoài,
// không tính góc phong bì thò ra ngoài khung, nếu không thư sẽ giật liên tục khi chuột ở ngay mép.
function handleEnter(event) {
  if (event.pointerType !== 'mouse') return
  const frame = event.currentTarget
  const { left, right, top, bottom } = frame.getBoundingClientRect()
  const { clientX: x, clientY: y } = event
  if (x >= left && x <= right && y >= top && y <= bottom) play(frame, SWING_TIME)
}

function Envelope({ letter, index, today, moodMap, onChoose }) {
  const hasTitle = Boolean(letter.title?.trim())
  // Tem vẽ cảm xúc chủ đạo; bên cạnh chỉ hiện logo hoa các cảm xúc phụ (bỏ chữ) khi thư có tiêu đề.
  const secondaryMoods =
    hasTitle && letter.mood && moodMap
      ? (letter.secondary_mood_ids ?? [])
          .map((id) => moodMap.get(id))
          .filter((item) => item && item.id !== letter.mood.id)
      : []

  return (
    <button
      type="button"
      onClick={() => onChoose(letter)}
      style={{ '--tilt': TILTS[index % TILTS.length] }}
      className="envelope press-soft press-paper relative size-full origin-top rounded-2xl bg-(--envelope) text-left text-on-brand shadow-[5px_9px_0_var(--letter-shadow)] md:rotate-(--tilt)"
    >
      <svg viewBox="0 0 272 66" preserveAspectRatio="none" aria-hidden="true" className="absolute top-0 h-16.5 w-full">
        <path d="M0 18Q0 0 16 0H256Q272 0 272 18L148 62Q136 66 124 62z" fill="var(--envelope-flap)" />
      </svg>
      <SealIcon className="absolute top-9 left-1/2 size-10 -translate-x-1/2" />
      <Stamp mood={letter.mood} className="right-3 bottom-3 w-11.5" />
      <Peg className="left-8" />
      <Peg className="right-8" />
      <span className="absolute top-21 right-16 left-5 block text-[13px] leading-[1.4] text-(--envelope-note)">
        <strong className="line-clamp-2 text-[15px] leading-[1.35] font-bold wrap-anywhere text-on-brand">
          {letter.title}
        </strong>
        <span className="mt-0.5 block">Viết {formatFullDay(toDay(new Date(letter.created_at)))}</span>
        <span className="block">Mở {formatFullDay(letter.open_date)}</span>
        <span className="flex items-center gap-2">
          <strong className="text-on-brand">Còn {countDays(today, letter.open_date)} ngày</strong>
          {secondaryMoods.length > 0 && (
            <span className="inline-flex items-center gap-1" aria-label={`Cảm xúc đi kèm: ${secondaryMoods.map((m) => m.name).join(', ')}`}>
              {secondaryMoods.slice(0, 4).map((m) => (
                <span
                  key={m.id}
                  title={m.name}
                  className="inline-flex size-6 items-center justify-center rounded-full bg-[#fffdf6]/85"
                >
                  <FlowerIcon {...m} size={20} />
                </span>
              ))}
            </span>
          )}
        </span>
      </span>
    </button>
  )
}

export default function SealedLetters({ letters, moods, today, onChoose }) {
  const moodMap = moods ? new Map(moods.map((item) => [item.id, item])) : null
  return (
    <div className="relative">
      {SIZES.map(({ perString, className }) => (
        <div key={perString} className={className}>
          {Array.from({ length: Math.ceil(letters.length / perString) }, (_, row) => (
            <ClothesLine key={row} row={row} />
          ))}
        </div>
      ))}
      <ul className="relative grid pt-5 md:grid-cols-2 md:gap-x-5 lg:grid-cols-3">
        {letters.map((letter, index) => (
          <li key={letter.id} className="flex justify-center" style={{ height: ROW_HEIGHT }}>
            <div className="h-49 w-full max-w-85" onPointerEnter={handleEnter}>
              <Envelope letter={letter} index={index} today={today} moodMap={moodMap} onChoose={onChoose} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

// Dây phơi còn trống, dùng khi chưa có lá thư nào.
export function EmptyClothesLine() {
  return (
    <div className="relative h-20" aria-hidden="true">
      <ClothesLine row={0} />
      <Peg className="top-1.5 left-[18%]" />
      <Peg className="top-2.5 left-[48%]" />
      <Peg className="top-1.5 left-[78%]" />
    </div>
  )
}
