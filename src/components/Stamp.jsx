// Con tem trên phong bì, chỉ để trang trí. Hình tem chọn theo id của thư nên không đổi mỗi lần tải.
import { pickById } from '../lib/pickById.js'
import Flower from './Flower.jsx'

const STAMPS = [
  { background: 'var(--stamp-pink)', flower: 'cuc', color: 'var(--flower-yellow)', face: 'cuoi' },
  { background: 'var(--stamp-green)', flower: 'mai', color: 'var(--flower-purple)', face: 'nhe' },
  { background: 'var(--stamp-blue)', flower: 'cuc', color: 'var(--flower-yellow)', face: 'cuoi' },
  { background: 'var(--stamp-purple)', flower: 'sao', color: 'var(--flower-coral)', face: 'nhe' },
  { background: 'var(--stamp-yellow)', flower: 'sen', color: 'var(--flower-blue)', face: 'nhe' },
]

export default function Stamp({ id, className }) {
  const { background, ...flower } = STAMPS[pickById(id, STAMPS.length)]
  return (
    <svg viewBox="0 0 46 56" aria-hidden="true" className={`absolute ${className}`}>
      <rect width="46" height="56" rx="2" fill="var(--color-cream)" />
      <rect x="4" y="4" width="38" height="48" fill={background} />
      <g transform="translate(23 49) scale(.48)">
        <Flower {...flower} stem="var(--paint-stem)" />
      </g>
    </svg>
  )
}
