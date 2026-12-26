// Bó hoa nhỏ đặt trên kệ và trong bình trên bàn ở Nhà kính.
// Tối đa 14 cành rải đều trong tháng, không vẽ mặt.
// Khi tháng chưa hết (isOpen=false): chỉ vẽ một màu xám chung và cùng một hình cánh hoa, không lộ loài hoa/màu/cảm xúc.
import { pickMiniStems } from '../lib/bouquet.js'
import { Petals } from './Flower.jsx'

const PAPER = ['#ffe09a', '#f3d3cc', '#ddd3fa', '#c9ddf5', '#dde3b5']
const GRAY = '#b9b3a2'

export default function MiniBouquet({ stems, month, isOpen }) {
  const mini = pickMiniStems(stems, 14)
  if (mini.length === 0) return null

  const monthNum = Number(month.slice(5, 7))
  const paper = isOpen ? PAPER[monthNum % PAPER.length] : '#d8d2c2'

  const placed = mini
    .map((stem, i) => {
      const a = ((-60 + 120 * (((i * 0.618 + 0.13) % 1))) * Math.PI) / 180
      const r = 62 + 48 * (((i * 0.414 + 0.07) % 1))
      return { stem, i, x: Math.sin(a) * r, y: -34 - Math.cos(a) * r, r }
    })
    .sort((a, b) => b.r - a.r)

  return (
    <g>
      {placed.map(({ stem, i, x, y }) => (
        <path
          key={stem.day ?? i}
          d={`M0 -30Q${x * 0.3} ${y * 0.6} ${x} ${y}`}
          stroke={isOpen ? '#5f8a35' : GRAY}
          strokeWidth="2.4"
          fill="none"
        />
      ))}
      <path d="M-46 -72L0 0L46 -72Q0 -48 -46 -72z" fill={paper} />
      {placed.map(({ stem, i, x, y }) => {
        if (!isOpen) {
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(0.42)`} fill={GRAY}>
              <Petals flower="cuc" />
              <circle r="11" />
            </g>
          )
        }
        if (stem.state === 'leaf') {
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              {[-150, -30, -90].map((rot) => (
                <path key={rot} transform={`rotate(${rot + 20}) scale(0.85)`} d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="#8fae45" />
              ))}
            </g>
          )
        }
        if (stem.state === 'bud') {
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <path d="M0 -15C9 -6 8 5 0 7C-8 5 -9 -6 0 -15z" fill={stem.mood?.color ?? '#fdbb2e'} />
              <path d="M-6 3Q0 11 6 3L3 9H-3z" fill="#5f8a35" />
            </g>
          )
        }
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(0.46)`}>
            <g fill={stem.mood?.color ?? '#fdbb2e'}>
              <Petals flower={stem.mood?.flower ?? 'cuc'} />
            </g>
            <circle r="11.5" fill="#fff6dd" />
          </g>
        )
      })}
      <path d="M-50 -74Q-20 -52 6 -48L10 0H-8z" fill={paper} />
      <path d="M50 -74Q24 -54 0 -46L-6 0H10z" fill="#fff" fillOpacity="0.42" />
      <path d="M50 -74Q24 -54 0 -46L-6 0H10z" fill={paper} fillOpacity="0.55" />
      <path d="M-2 -24C-22 -36 -24 -14 -2 -20C22 -14 24 -36 2 -24z" fill={isOpen ? '#f0957f' : GRAY} />
      <circle cx="0" cy="-22" r="4.5" fill={isOpen ? '#d9745d' : '#a59f8e'} />
    </g>
  )
}
