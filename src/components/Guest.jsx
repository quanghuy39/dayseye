// Hình 5 nhân vật (bướm, ong, ốc sên, chim nhỏ, thỏ), đặt trong thẻ <svg>. Điểm đứng là (0, 0), mặt quay sang phải.
// Mã vẽ ốc sên và thỏ lấy từ docs/mau-giao-dien/giai-doan-8/khu-vuon-nha-kinh.html.
// awake là nét mặt lúc thức, asleep lúc ngủ. silhouette=true vẽ hình dáng một màu xám cho nhân vật chưa mở khóa.
import { CHARACTER_BY_KIND } from '../lib/characters.js'

export const GUEST_NAMES = Object.fromEntries(
  Object.entries(CHARACTER_BY_KIND).map(([kind, item]) => [kind, item.storyName]),
)

const DARK = '#23211d'
const BROWN = '#74443a'

function Line({ d, width = 1.4, color = DARK }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
}

function ButterflyWing({ rare = false }) {
  return (
    <g className="guest-wing">
      <path d="M1 -13C7 -31 25 -32 25 -19C25 -10 12 -7 1 -9z" fill={rare ? '#6fa3ea' : '#f0957f'} />
      <path d="M1 -9C13 -9 21 -3 17 5C13 12 4 4 1 -4z" fill={rare ? '#bcd6f8' : '#f3b8c6'} />
      <circle cx="17" cy="-20" r="3.6" fill="#fff1cf" />
      <circle cx="12" cy="0" r="2.4" fill="#fff1cf" />
    </g>
  )
}

function Butterfly({ rare = false }) {
  return (
    <g transform="rotate(14)">
      <ButterflyWing rare={rare} />
      <g transform="scale(-1 1)">
        <ButterflyWing rare={rare} />
      </g>
      <Line d="M-1 -20Q-4 -28 -8 -28M1 -20Q4 -28 8 -28" width={1.5} color={BROWN} />
      <rect x="-2.8" y="-15" width="5.6" height="20" rx="2.8" fill={BROWN} />
      <circle cy="-17" r="5.5" fill="#fff1cf" />
      <g className="awake">
        <circle cx="-2" cy="-17.5" r="0.9" fill={DARK} />
        <circle cx="2" cy="-17.5" r="0.9" fill={DARK} />
        <Line d="M-1.5 -15.2q1.5 1.5 3 0" width={0.9} />
      </g>
      <g className="asleep">
        <Line d="M-3.2 -17.3q1.2 1.2 2.4 0M0.8 -17.3q1.2 1.2 2.4 0" width={0.9} />
      </g>
    </g>
  )
}

function Bee({ rare = false }) {
  return (
    <g transform="translate(0 -10)">
      <path d="M-15 0L-21 1L-15 4z" fill={BROWN} />
      <ellipse rx="16" ry="11.5" fill={rare ? '#f59db6' : '#fdbb2e'} />
      {/* Hai sọc cong theo thân ong. */}
      <path d="M-11 -8.3Q-8.5 -10 -6 -10.7V10.7Q-8.5 10 -11 8.3zM-2 -11.4H3V11.4H-2z" fill={BROWN} />
      <g transform="translate(-1 -9)">
        <g className="guest-wing">
          <ellipse cx="-6" cy="-9" rx="5.5" ry="10" transform="rotate(-24 -6 -9)" fill="#fffdf6" opacity="0.92" />
          <ellipse cx="4" cy="-9" rx="5.5" ry="10" transform="rotate(14 4 -9)" fill="#ebf5f1" opacity="0.92" />
        </g>
      </g>
      <Line d="M11 -9Q13 -16 17 -16M14 -8Q18 -13 21 -12" width={1.5} color={BROWN} />
      <circle cx="12" r="8" fill={rare ? '#ffd9e2' : '#ffe09a'} />
      <g className="awake">
        <circle cx="10.5" cy="-1" r="1.2" fill={DARK} />
        <circle cx="16" cy="-1" r="1.2" fill={DARK} />
        <Line d="M11.5 2.5q1.8 1.8 3.6 0" width={1.1} />
      </g>
      <g className="asleep">
        <Line d="M9 -1q1.5 1.5 3 0M14.5 -1q1.5 1.5 3 0" width={1.1} />
      </g>
    </g>
  )
}

function Snail({ rare = false }) {
  return (
    <>
      <g className="snail-limb">
        <path
          d="M-18 0Q-20 -5 -14 -5H12Q15 -5 16 -13Q22 -16 23 -10Q23 0 14 0z"
          fill="#e8b85e"
          stroke="#8f5c30"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M18 -14L16 -21M21 -14L23 -21" stroke="#8f5c30" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M18 -14L16 -21M21 -14L23 -21" stroke="#d9a44a" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="16" cy="-21.5" r="1.4" fill="#8f5c30" />
        <circle cx="23" cy="-21.5" r="1.4" fill="#8f5c30" />
        <g className="awake">
          <circle cx="20" cy="-10" r="1.3" fill={DARK} />
        </g>
        <g className="asleep">
          <Line d="M18.6 -10q1.4 1.1 2.8 0" width={1} />
        </g>
      </g>
      <circle cx="-1" cy="-12" r="11.5" fill={rare ? '#58b8a6' : '#d9745d'} stroke={rare ? '#2f7d6f' : '#9d4b39'} strokeWidth="1.2" />
      <path d="M-1 -12m-6 1a6 6 0 1 1 7 6a4 4 0 1 1 1 -6" fill="none" stroke="#fff1cf" strokeWidth="2" strokeLinecap="round" />
    </>
  )
}

function Bird({ rare = false }) {
  return (
    <>
      <g className="guest-feet">
        <Line d="M-3 -5V0M4 -5V0" width={2} color="#d9745d" />
      </g>
      <path d="M-13 -15L-31 -23L-27 -10z" fill={rare ? '#c9554f' : '#5f8fd0'} />
      <path d="M-17 -15C-17 -30 -6 -39 5 -39C17 -39 22 -30 20 -20C18 -8 9 -3 0 -3C-10 -3 -17 -7 -17 -15z" fill={rare ? '#ef8279' : '#8fb6ea'} />
      <path d="M20 -20C18 -8 9 -3 1 -3C0 -15 8 -22 20 -20z" fill="#fff6dd" />
      <path d="M4 -39Q1 -46 -3 -45Q0 -42 0 -38z" fill={rare ? '#c9554f' : '#5f8fd0'} />
      <g className="awake">
        <path d="M20 -31L29 -27L20 -24z" fill="#f58a1f" />
        <circle cx="13" cy="-29" r="2.2" fill={DARK} />
        <circle cx="13.8" cy="-29.8" r="0.7" fill="#fffdf6" />
      </g>
      <circle cx="9" cy="-23" r="2.6" fill="#f3b8c6" />
      <g transform="translate(-3 -20)">
        <g className="guest-wing">
          <path d="M4 -5C-8 -9 -19 -2 -20 7C-9 12 5 9 4 -5z" fill={rare ? '#c9554f' : '#5f8fd0'} />
        </g>
      </g>
      {/* Ngủ thì rúc đầu vào cánh. */}
      <g className="asleep">
        <Line d="M10 -29q2.5 2.2 5 0" width={1.6} />
        <path d="M17 -17C8 -21 -4 -18 -8 -9C2 -4 14 -7 17 -17z" fill={rare ? '#c9554f' : '#5f8fd0'} />
      </g>
    </>
  )
}

function Rabbit({ rare = false }) {
  return (
    <>
      <ellipse cx="-2" cy="-14" rx="19" ry="14" fill={rare ? '#d3c1f0' : '#fffdf6'} />
      <circle cx="-21" cy="-15" r="6" fill={rare ? '#d3c1f0' : '#fffdf6'} />
      <ellipse cx="-8" cy="-2" rx="9" ry="4" fill={rare ? '#b9a3e0' : '#f1e6d0'} />
      <ellipse cx="12" cy="-2" rx="7" ry="3.6" fill={rare ? '#b9a3e0' : '#f1e6d0'} />
      <path d="M8 -36Q2 -60 9 -62Q15 -60 14 -38zM16 -37Q17 -61 24 -60Q29 -56 22 -35z" fill={rare ? '#d3c1f0' : '#fffdf6'} />
      <path d="M10 -40Q7 -54 10 -56Q13 -54 12.5 -40zM18.5 -40Q20 -54 23 -54Q25 -51 21 -39z" fill="#f3b8c6" />
      <circle cx="14" cy="-28" r="12.5" fill={rare ? '#d3c1f0' : '#fffdf6'} />
      <g className="awake">
        <circle cx="11" cy="-30" r="1.7" fill={DARK} />
        <circle cx="20" cy="-30" r="1.7" fill={DARK} />
      </g>
      <g className="asleep">
        <Line d="M9 -29.5q2 1.6 4 0M18 -29.5q2 1.6 4 0" width={1.3} />
      </g>
      <path d="M14 -25.5h3l-1.5 1.8z" fill="#d9745d" />
      <circle cx="8.5" cy="-25" r="2.2" fill="#f3b8c6" />
      <circle cx="22" cy="-25" r="2.2" fill="#f3b8c6" />
    </>
  )
}

// Hình dáng một màu xám cho nhân vật chưa mở khóa — không lộ chi tiết hay màu thật.
const SILHOUETTES = {
  butterfly: (
    <g transform="rotate(14)">
      <path d="M1 -13C7 -31 25 -32 25 -19C25 -10 12 -7 1 -9zM1 -9C13 -9 21 -3 17 5C13 12 4 4 1 -4z" />
      <g transform="scale(-1 1)">
        <path d="M1 -13C7 -31 25 -32 25 -19C25 -10 12 -7 1 -9zM1 -9C13 -9 21 -3 17 5C13 12 4 4 1 -4z" />
      </g>
      <rect x="-2.8" y="-15" width="5.6" height="20" rx="2.8" />
      <circle cy="-17" r="5.5" />
    </g>
  ),
  bee: (
    <g transform="translate(0 -10)">
      <ellipse rx="16" ry="11.5" />
      <ellipse cx="-7" cy="-18" rx="5.5" ry="10" transform="rotate(-24 -7 -18)" />
      <ellipse cx="3" cy="-18" rx="5.5" ry="10" transform="rotate(14 3 -18)" />
      <circle cx="12" r="8" />
    </g>
  ),
  snail: (
    <>
      <path d="M-18 0Q-20 -5 -14 -5H12Q15 -5 16 -13Q22 -16 23 -10Q23 0 14 0z" />
      <circle cx="-1" cy="-12" r="11.5" />
    </>
  ),
  bird: (
    <>
      <path d="M-13 -15L-31 -23L-27 -10z" />
      <path d="M-17 -15C-17 -30 -6 -39 5 -39C17 -39 22 -30 20 -20C18 -8 9 -3 0 -3C-10 -3 -17 -7 -17 -15z" />
      <path d="M20 -31L29 -27L20 -24z" />
    </>
  ),
  rabbit: (
    <>
      <ellipse cx="-2" cy="-14" rx="19" ry="14" />
      <circle cx="-21" cy="-15" r="6" />
      <path d="M8 -36Q2 -60 9 -62Q15 -60 14 -38zM16 -37Q17 -61 24 -60Q29 -56 22 -35z" />
      <circle cx="14" cy="-28" r="12.5" />
    </>
  ),
}

const SHAPES = { butterfly: Butterfly, bee: Bee, snail: Snail, bird: Bird, rabbit: Rabbit }

export default function Guest({ kind, silhouette = false, rare = false }) {
  if (silhouette) {
    return <g className="guest-silhouette">{SILHOUETTES[kind]}</g>
  }
  const Shape = SHAPES[kind]
  return (
    <g className="guest-body">
      <Shape rare={rare} />
    </g>
  )
}
