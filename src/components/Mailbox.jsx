// Hòm thư mặt cười đứng trên cột. className đặt vị trí, chiều rộng và chiều cao của cả hòm và cột.
// Chạm vào thì cửa mở xuống, thư ló ra, có nhãn ghi số thư. scenePlay.js gắn và gỡ data-open.
// count là số thư chưa xóa, null khi chưa biết (đang tải, mất mạng): lúc đó cửa không mở, để không báo sai là trống.
// Khung ngoài không nhận chuột (pointer-events-none) để không chặn nút ở gần, riêng cái hòm thì nhận
// để phản ứng khi chạm.
import { useEffect, useState } from 'react'
import { countLetters } from '../lib/letters.js'

// Mỗi lá thư trong hòm: [lệch ngang, độ nghiêng]. Vẽ tối đa 5 lá, lá đầu nằm ngoài cùng.
const MAILS = [
  [0, -2],
  [5, 3],
  [-5, -3],
  [4, 2],
  [-3, -2],
]
const DOOR = 'M-46 48V-4Q-46 -46 0 -46Q46 -46 46 -4V48z'

function Mail({ index }) {
  const [x, tilt] = MAILS[index]
  return (
    <g transform={`translate(${x} ${27 - index * 14.5}) rotate(${tilt})`}>
      {/* Lá phía trước ló ra trước, các lá sau chờ thêm một chút. */}
      <g className="mail" style={{ '--order': index }} stroke="var(--seal-mark)" strokeWidth="2">
        <rect x="-32" y="-14" width="64" height="44" rx="5" fill={index % 2 ? 'var(--envelope-flap)' : 'var(--envelope)'} />
        <path d="M-31 -11L0 8L31 -11" fill="none" />
        {index === 0 && <circle cy="8" r="6" fill="var(--color-seal)" stroke="none" />}
      </g>
    </g>
  )
}

export default function Mailbox({ count, className }) {
  const isReady = count !== null
  const label = count > 0 ? `${count} thư đang chờ` : 'Không có thư đang chờ'
  const tagWidth = count > 0 ? Math.max(138, label.length * 7.8 + 26) : 186
  // Dịch nhãn nhẹ về bên trái để không tràn khỏi mép phải màn hình 390px.
  const tagCenterX = count > 0 ? 22 : 12

  return (
    <div aria-hidden="true" className={`pointer-events-none flex flex-col ${className}`}>
      <svg viewBox="-62 -104 208 164" className="relative w-full shrink-0 overflow-visible">
        <g data-play="mailbox" data-ready={isReady || undefined} className="pointer-events-auto">
          <path d="M0 -62H92Q140 -62 140 -12V60H0z" fill="var(--peg-dark)" />
          <g className="mail-flag">
            <rect x="96" y="-104" width="9" height="66" rx="4" fill="var(--color-seal)" />
            <path d="M105 -104H146L136 -90L146 -76H105z" fill="var(--color-brand)" />
          </g>
          <path d="M-62 60V-6Q-62 -62 0 -62Q62 -62 62 -6V60z" fill="var(--peg)" />

          {/* Trong hòm: tối, và các lá thư. clipPath cắt phần thư nằm ngoài miệng hòm. */}
          <clipPath id="mailbox-hole">
            <path d={DOOR} />
          </clipPath>
          <g clipPath="url(#mailbox-hole)">
            <rect x="-46" y="-46" width="92" height="94" fill="var(--mail-inside)" />
            {/* Lá sau cùng vẽ trước, để lá đầu nằm trên. */}
            {MAILS.slice(0, count ?? 0)
              .map((_, index) => <Mail key={index} index={index} />)
              .reverse()}
          </g>

          <g className="mail-door">
            <path d={DOOR} fill="var(--mail-face)" stroke="var(--peg-dark)" strokeWidth="2" />
            <g className="mail-look">
              <g fill="var(--color-dark)">
                <circle cx="-15" cy="-6" r="5" />
                <circle cx="15" cy="-6" r="5" />
              </g>
              <path d="M-14 12c5 10 23 10 28 0" fill="none" className="stroke-dark" strokeWidth="5" strokeLinecap="round" />
            </g>
          </g>

          {isReady && (
            <g className="mail-tag" transform={`translate(${tagCenterX} -100)`}>
              <rect x={-tagWidth / 2} y="-16" width={tagWidth} height="32" rx="16" fill="var(--color-dark)" />
              <text y="5" textAnchor="middle" fontSize="14" fontWeight="600" fill="var(--color-cream)">
                {label}
              </text>
            </g>
          )}
        </g>
      </svg>
      {/* Cột kéo dài đến hết khung. */}
      <div className="ml-[41.3%] w-[11.5%] flex-1 bg-seal" />
    </div>
  )
}

// Hòm thư tự hỏi số thư, dùng ở trang viết thư vì trang này không tải danh sách thư.
export function CountingMailbox({ className }) {
  const [count, setCount] = useState(null)
  useEffect(() => {
    countLetters().then(setCount, () => {}) // lỗi thì count vẫn là null, cửa không mở
  }, [])
  return <Mailbox count={count} className={className} />
}
