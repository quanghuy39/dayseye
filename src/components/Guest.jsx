// Hình ba vị khách ghé vườn, đặt trong thẻ <svg>. Điểm đậu là (0, 0), mặt quay sang phải.
// awake là nét mặt lúc thức, asleep lúc ngủ. Cánh vỗ và đổi nét mặt nằm ở mục 13 của index.css.

export const GUEST_NAMES = { butterfly: 'chú bướm', bee: 'chú ong', bird: 'chú chim nhỏ' }

const DARK = '#23211d'
const BROWN = '#74443a'

function Line({ d, width = 1.4, color = DARK }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
}

function ButterflyWing() {
  return (
    <g className="guest-wing">
      <path d="M1 -13C7 -31 25 -32 25 -19C25 -10 12 -7 1 -9z" fill="#f0957f" />
      <path d="M1 -9C13 -9 21 -3 17 5C13 12 4 4 1 -4z" fill="#f3b8c6" />
      <circle cx="17" cy="-20" r="3.6" fill="#fff1cf" />
      <circle cx="12" cy="0" r="2.4" fill="#fff1cf" />
    </g>
  )
}

function Butterfly() {
  return (
    <g transform="rotate(14)">
      <ButterflyWing />
      <g transform="scale(-1 1)">
        <ButterflyWing />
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

function Bee() {
  return (
    <g transform="translate(0 -10)">
      <path d="M-15 0L-21 1L-15 4z" fill={BROWN} />
      <ellipse rx="16" ry="11.5" fill="#fdbb2e" />
      {/* Hai sọc cong theo thân ong. */}
      <path d="M-11 -8.3Q-8.5 -10 -6 -10.7V10.7Q-8.5 10 -11 8.3zM-2 -11.4H3V11.4H-2z" fill={BROWN} />
      <g transform="translate(-1 -9)">
        <g className="guest-wing">
          <ellipse cx="-6" cy="-9" rx="5.5" ry="10" transform="rotate(-24 -6 -9)" fill="#fffdf6" opacity="0.92" />
          <ellipse cx="4" cy="-9" rx="5.5" ry="10" transform="rotate(14 4 -9)" fill="#ebf5f1" opacity="0.92" />
        </g>
      </g>
      <Line d="M11 -9Q13 -16 17 -16M14 -8Q18 -13 21 -12" width={1.5} color={BROWN} />
      <circle cx="12" r="8" fill="#ffe09a" />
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

function Bird() {
  return (
    <>
      <g className="guest-feet">
        <Line d="M-3 -5V0M4 -5V0" width={2} color="#d9745d" />
      </g>
      <path d="M-13 -15L-31 -23L-27 -10z" fill="#5f8fd0" />
      <path d="M-17 -15C-17 -30 -6 -39 5 -39C17 -39 22 -30 20 -20C18 -8 9 -3 0 -3C-10 -3 -17 -7 -17 -15z" fill="#8fb6ea" />
      <path d="M20 -20C18 -8 9 -3 1 -3C0 -15 8 -22 20 -20z" fill="#fff6dd" />
      <path d="M4 -39Q1 -46 -3 -45Q0 -42 0 -38z" fill="#5f8fd0" />
      <g className="awake">
        <path d="M20 -31L29 -27L20 -24z" fill="#f58a1f" />
        <circle cx="13" cy="-29" r="2.2" fill={DARK} />
        <circle cx="13.8" cy="-29.8" r="0.7" fill="#fffdf6" />
      </g>
      <circle cx="9" cy="-23" r="2.6" fill="#f3b8c6" />
      <g transform="translate(-3 -20)">
        <g className="guest-wing">
          <path d="M4 -5C-8 -9 -19 -2 -20 7C-9 12 5 9 4 -5z" fill="#5f8fd0" />
        </g>
      </g>
      {/* Ngủ thì rúc đầu vào cánh. */}
      <g className="asleep">
        <Line d="M10 -29q2.5 2.2 5 0" width={1.6} />
        <path d="M17 -17C8 -21 -4 -18 -8 -9C2 -4 14 -7 17 -17z" fill="#5f8fd0" />
      </g>
    </>
  )
}

const SHAPES = { butterfly: Butterfly, bee: Bee, bird: Bird }

export default function Guest({ kind }) {
  const Shape = SHAPES[kind]
  return (
    <g className="guest-body">
      <Shape />
    </g>
  )
}
