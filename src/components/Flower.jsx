// Các hình vẽ hoa. Flower, Bud, Leaf, Sprout là cây có thân, đặt bên trong thẻ <svg>, gốc cây ở điểm (0, 0).
// FlowerIcon là hình chỉ có bông hoa, dùng như một icon.
// playful: cây phản ứng khi chạm (xem src/lib/scenePlay.js), nên có thêm mặt cười và cánh rơi.
// Tem thư, hoa ép, hoa xem trước không truyền playful nên giữ nguyên hình.

// Mỗi loài: số cánh và hình một cánh hướng lên trên. Các cánh khác là cánh này xoay đi.
const FLOWERS = {
  cuc: { count: 8, petal: <circle cy="-17" r="8.5" /> },
  mai: { count: 5, petal: <circle cy="-14.5" r="11.5" /> },
  cam: { count: 13, petal: <circle cy="-18" r="6.5" />, center: <circle r="15" /> },
  sen: { count: 8, petal: <path d="M0 0Q8.6 -15.8 0 -29Q-8.6 -15.8 0 0z" /> },
  sao: { count: 12, petal: <path d="M0 0Q4.6 -17.4 0 -29Q-4.6 -17.4 0 0z" /> },
}

// Nét miệng của từng khuôn mặt.
const MOUTHS = {
  cuoi: 'M-4 2c1.5 3 6.5 3 8 0',
  nhe: 'M-3.5 2.5c2 1.5 5 1.5 7 0',
  thang: 'M-3.5 3h7',
  buon: 'M-3.5 4c2-2 5-2 7 0',
  lo: 'M-4 3.5l2-1.5 2 1.5 2-1.5 2 1.5',
}

export function Petals({ flower }) {
  const { count, petal, center } = FLOWERS[flower]
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <g key={index} transform={`rotate(${(360 / count) * index})`}>
          {petal}
        </g>
      ))}
      {center}
    </>
  )
}

// Biểu cảm phóng đại theo từng khuôn mặt gốc khi kéo gần, chạm nhanh hoặc dỗ hết dỗi (Mẫu A).
function PlayfulFace({ face, color }) {
  if (face === 'cuoi') {
    return (
      <g className="face-anim-bounce">
        <circle cx="-7.2" cy="1.6" r="2.2" fill="#f3b8c6" opacity="0.72" />
        <circle cx="7.2" cy="1.6" r="2.2" fill="#f3b8c6" opacity="0.72" />
        <path
          d="M-6 -1.4q2 -3 4 0M2 -1.4q2 -3 4 0"
          fill="none"
          stroke={color}
          strokeWidth="1.55"
          strokeLinecap="round"
        />
        <path d="M-4.3 2h8.6a4.3 4.3 0 0 1 -8.6 0z" fill="var(--color-seal)" />
      </g>
    )
  }
  if (face === 'nhe') {
    return (
      <>
        <circle cx="-6.8" cy="1.8" r="2.1" fill="#f3b8c6" opacity="0.68" />
        <circle cx="6.8" cy="1.8" r="2.1" fill="#f3b8c6" opacity="0.68" />
        <path
          d="M-5.8 -1.8q2 2.4 4 0M1.8 -1.8q2 2.4 4 0"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M-4.2 2.4c2 2.1 6.4 2.1 8.4 0"
          fill="none"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </>
    )
  }
  if (face === 'thang') {
    return (
      <>
        <path d="M-5.5 -4.6q2 -1.4 4 0M1.5 -4.6q2 -1.4 4 0" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
        <g fill={color}>
          <circle cx="-3.6" cy="-1.2" r="1.4" />
          <circle cx="3.6" cy="-1.2" r="1.4" />
        </g>
        <ellipse cx="0" cy="3.6" rx="1.6" ry="2.2" fill="none" stroke={color} strokeWidth="1.5" />
      </>
    )
  }
  if (face === 'buon') {
    return (
      <g className="face-anim-shiver">
        <circle cx="-6.6" cy="1.8" r="2" fill="#f3b8c6" opacity="0.55" />
        <circle cx="6.6" cy="1.8" r="2" fill="#f3b8c6" opacity="0.55" />
        <path
          d="M-5.4 -2.8L-2.6 -1.4L-5.4 0M5.4 -2.8L2.6 -1.4L5.4 0"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M-4 4.8c2.2-2.8 5.8-2.8 8 0" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      </g>
    )
  }
  if (face === 'lo') {
    return (
      <g className="face-anim-jitter">
        <circle cx="-6.8" cy="1.7" r="2" fill="#f0957f" opacity="0.45" />
        <circle cx="6.8" cy="1.7" r="2" fill="#f0957f" opacity="0.45" />
        <path d="M-5.8 -4.4q1.8 -2 3.8 0M2 -4.4q1.8 -2 3.8 0" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
        <g fill={color}>
          <circle cx="-3.6" cy="-1.2" r="1.45" />
          <circle cx="3.6" cy="-1.2" r="1.45" />
        </g>
        <path
          d="M-4.8 4l1.9-1.8 1.9 1.8 1.9-1.8 1.9 1.8 2-1.8"
          fill="none"
          stroke={color}
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    )
  }
  if (face === 'rang') {
    return (
      <g className="face-anim-bounce">
        <circle cx="-7.2" cy="1.6" r="2.3" fill="#f0957f" opacity="0.55" />
        <circle cx="7.2" cy="1.6" r="2.3" fill="#f0957f" opacity="0.55" />
        <path d="M-6.2 -1.6q2.1 -3.1 4.2 0M2 -1.6q2.1 -3.1 4.2 0" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M-4.8 1.8h9.6a4.8 4.8 0 0 1 -9.6 0z" fill="var(--color-seal)" />
      </g>
    )
  }
  if (face === 'yeu') {
    return (
      <g className="face-anim-bounce">
        <circle cx="-7" cy="1.6" r="2.5" fill="#f3b8c6" opacity="0.82" />
        <circle cx="7" cy="1.6" r="2.5" fill="#f3b8c6" opacity="0.82" />
        <path d="M-5.8 -1.4q2 -2.6 4 0M1.8 -1.4q2 -2.6 4 0" fill="none" stroke={color} strokeWidth="1.55" strokeLinecap="round" />
        <path d="M-3.4 2.6c1.6 2 5.2 2 6.8 0" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      </g>
    )
  }
  if (face === 'met') {
    return (
      <g className="face-anim-sleepy">
        <path d="M-5.6 -1.6q1.9 1.6 3.8 0M1.8 -1.6q1.9 1.6 3.8 0" fill="none" stroke={color} strokeWidth="1.55" strokeLinecap="round" />
        <ellipse cx="0" cy="3.6" rx="1.6" ry="2.1" fill="none" stroke={color} strokeWidth="1.5" />
      </g>
    )
  }
  if (face === 'gian') {
    return (
      <g className="face-anim-jitter">
        <circle cx="-7" cy="1.8" r="2.3" fill="#f0957f" opacity="0.68" />
        <circle cx="7" cy="1.8" r="2.3" fill="#f0957f" opacity="0.68" />
        <path d="M-6.2 -5L-1.8 -2.8M6.2 -5L1.8 -2.8" fill="none" stroke={color} strokeWidth="1.65" strokeLinecap="round" />
        <g fill={color}>
          <circle cx="-3.6" cy="-0.8" r="1.35" />
          <circle cx="3.6" cy="-0.8" r="1.35" />
        </g>
        <path d="M-4 4.8c2-2.6 6-2.6 8 0" fill="none" stroke={color} strokeWidth="1.65" strokeLinecap="round" />
      </g>
    )
  }
  if (face === 'so') {
    return (
      <g className="face-anim-shiver">
        <path d="M-6.2 -5q2.1 -2.3 4.2 -0.6M6.2 -5q-2.1 -2.3 -4.2 -0.6" fill="none" stroke={color} strokeWidth="1.45" strokeLinecap="round" />
        <circle cx="-3.8" cy="-1" r="2.3" fill="#fffdf6" stroke={color} strokeWidth="1.35" />
        <circle cx="3.8" cy="-1" r="2.3" fill="#fffdf6" stroke={color} strokeWidth="1.35" />
        <circle cx="-3.8" cy="-1" r="0.95" fill={color} />
        <circle cx="3.8" cy="-1" r="0.95" fill={color} />
        <ellipse cx="0" cy="4.4" rx="2.5" ry="1.8" fill="none" stroke={color} strokeWidth="1.55" />
      </g>
    )
  }
  if (face === 'kho') {
    return (
      <g className="face-anim-jitter">
        <path d="M-6.2 -4.8L-2 -3.2M1.8 -5.2q2.2 -1.4 4.4 0.2" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M-5.6 -1.2h3.6M2 -1.2h3.6" fill="none" stroke={color} strokeWidth="1.55" strokeLinecap="round" />
        <circle cx="-3.2" cy="-0.4" r="1.2" fill={color} />
        <circle cx="4.2" cy="-0.4" r="1.2" fill={color} />
        <path d="M-4 4.4c2.3-2 4.8-0.4 8-2.1" fill="none" stroke={color} strokeWidth="1.65" strokeLinecap="round" />
      </g>
    )
  }
  if (face === 'ghen') {
    return (
      <g className="face-anim-bounce">
        <path d="M-6.2 -2.8h4.4M1.8 -2.8h4.4" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="-2.2" cy="-1.2" r="1.45" fill={color} />
        <circle cx="5.4" cy="-1.2" r="1.45" fill={color} />
        <path d="M-2.4 4q2.8 -1.8 5.6 0.2" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      </g>
    )
  }
  if (face === 'xauho') {
    return (
      <g className="face-anim-bounce">
        <circle cx="-6.8" cy="2" r="3" fill="#f0957f" opacity="0.82" />
        <circle cx="6.8" cy="2" r="3" fill="#f0957f" opacity="0.82" />
        <path d="M-5.6 -1.6q1.9 2.3 3.8 0M1.8 -1.6q1.9 2.3 3.8 0" fill="none" stroke={color} strokeWidth="1.55" strokeLinecap="round" />
        <path d="M-2.8 3.6q1.4 -1.4 2.8 0t2.8 0" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      </g>
    )
  }
  if (face === 'chan') {
    return (
      <g className="face-anim-sleepy">
        <path d="M-6 -2.1h4.4M1.6 -2.1h4.4" fill="none" stroke={color} strokeWidth="1.65" strokeLinecap="round" />
        <path d="M-5.3 -2.1a1.8 1.8 0 0 0 3.4 0M2.1 -2.1a1.8 1.8 0 0 0 3.4 0" fill={color} />
        <path d="M-3.6 4q3.6 -1 7.2 0.5" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      </g>
    )
  }
  return (
    <g className="face-anim-bounce">
      <path d="M-5.8 -5.4q2 -1.6 4 0M1.8 -5.4q2 -1.6 4 0" fill="none" stroke={color} strokeWidth="1.45" strokeLinecap="round" />
      <g fill={color}>
        <circle cx="-3.6" cy="-1.2" r="1.5" />
        <circle cx="3.6" cy="-1.2" r="1.5" />
      </g>
      <ellipse cx="0" cy="3.8" rx="2.1" ry="2.8" fill="none" stroke={color} strokeWidth="1.55" />
    </g>
  )
}

// Khuôn mặt gốc (Bộ A nét mảnh Dayseye cho 9 cảm xúc chính + các mặt cũ cho hoa trang trí & cảm xúc tự tạo).
function UsualFace({ face, color }) {
  const dots = (
    <g fill={color}>
      <circle cx="-3.5" cy="-1.5" r="1.3" />
      <circle cx="3.5" cy="-1.5" r="1.3" />
    </g>
  )
  if (face === 'cuoi') {
    return (
      <>
        <circle cx="-6.8" cy="1.8" r="2.1" fill="#f3b8c6" opacity="0.6" />
        <circle cx="6.8" cy="1.8" r="2.1" fill="#f3b8c6" opacity="0.6" />
        <g fill={color}>
          <circle cx="-3.6" cy="-1.6" r="1.4" />
          <circle cx="3.6" cy="-1.6" r="1.4" />
        </g>
        <path d="M-4.3 1.8c1.5 3.3 7.1 3.3 8.6 0" fill="none" stroke={color} strokeWidth="1.65" strokeLinecap="round" />
      </>
    )
  }
  if (face === 'buon') {
    return (
      <>
        <path d="M-5.8 -3.6L-2.2 -5M5.8 -3.6L2.2 -5" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
        <g fill={color}>
          <circle cx="-3.6" cy="-1" r="1.35" />
          <circle cx="3.6" cy="-1" r="1.35" />
        </g>
        <path d="M-3.6 4.5c2-2.2 5.2-2.2 7.2 0" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      </>
    )
  }
  if (face === 'lo') {
    return (
      <>
        <path d="M-5.8 -3.8q2 -1.8 3.8 -0.9M5.8 -3.8q-2 -1.8 -3.8 -0.9" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
        <g fill={color}>
          <circle cx="-3.4" cy="-1" r="1.3" />
          <circle cx="3.4" cy="-1" r="1.3" />
        </g>
        <path
          d="M-4.6 3.8l1.85-1.6 1.85 1.6 1.85-1.6 1.85 1.6 1.85-1.6"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    )
  }
  if (MOUTHS[face]) {
    return (
      <>
        {dots}
        <path d={MOUTHS[face]} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      </>
    )
  }
  if (face === 'rang') {
    return (
      <>
        <path d="M-5.8 -1.4q1.9 -2.5 3.8 0M2 -1.4q1.9 -2.5 3.8 0" fill="none" stroke={color} strokeWidth="1.55" strokeLinecap="round" />
        <path d="M-4.2 1.8c1.5 3.4 6.9 3.4 8.4 0" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      </>
    )
  }
  if (face === 'yeu') {
    return (
      <>
        <circle cx="-6.6" cy="1.8" r="2" fill="#f3b8c6" opacity="0.65" />
        <circle cx="6.6" cy="1.8" r="2" fill="#f3b8c6" opacity="0.65" />
        <path d="M-5.5 -1.6q1.8 2 3.6 0M1.9 -1.6q1.8 2 3.6 0" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M-3 2.5c1.5 1.6 4.5 1.6 6 0" fill="none" stroke={color} strokeWidth="1.55" strokeLinecap="round" />
      </>
    )
  }
  if (face === 'met') {
    return (
      <>
        <path d="M-5.2 -1.4h3.2M2 -1.4h3.2" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M-2.2 3.2h4.4" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      </>
    )
  }
  if (face === 'gian') {
    return (
      <>
        <path d="M-6 -4.8L-1.8 -2.8M6 -4.8L1.8 -2.8" fill="none" stroke={color} strokeWidth="1.65" strokeLinecap="round" />
        <g fill={color}>
          <circle cx="-3.6" cy="-0.8" r="1.35" />
          <circle cx="3.6" cy="-0.8" r="1.35" />
        </g>
        <path d="M-3.8 4.6c2-2.4 5.6-2.4 7.6 0" fill="none" stroke={color} strokeWidth="1.65" strokeLinecap="round" />
      </>
    )
  }
  if (face === 'so') {
    return (
      <>
        <path d="M-6 -4.5q2 -2.1 4 -0.6M6 -4.5q-2 -2.1 -4 -0.6" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="-3.8" cy="-1" r="2.1" fill="#fffdf6" stroke={color} strokeWidth="1.3" />
        <circle cx="3.8" cy="-1" r="2.1" fill="#fffdf6" stroke={color} strokeWidth="1.3" />
        <circle cx="-3.8" cy="-1" r="0.9" fill={color} />
        <circle cx="3.8" cy="-1" r="0.9" fill={color} />
        <ellipse cx="0" cy="4.2" rx="2.3" ry="1.6" fill="none" stroke={color} strokeWidth="1.5" />
      </>
    )
  }
  if (face === 'kho') {
    return (
      <>
        <path d="M-6 -4.4L-2 -3.2M1.8 -4.8q2.2 -1.2 4.2 0.2" fill="none" stroke={color} strokeWidth="1.45" strokeLinecap="round" />
        <path d="M-5.4 -1.2h3.4M2 -1.2h3.4" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="-3.2" cy="-0.4" r="1.15" fill={color} />
        <circle cx="4.2" cy="-0.4" r="1.15" fill={color} />
        <path d="M-3.8 4.2c2.2-1.8 4.6-0.4 7.6-1.9" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      </>
    )
  }
  if (face === 'ghen') {
    return (
      <>
        <path d="M-6 -2.6h4.2M1.8 -2.6h4.2" fill="none" stroke={color} strokeWidth="1.45" strokeLinecap="round" />
        <circle cx="-2.4" cy="-1.2" r="1.35" fill={color} />
        <circle cx="5.2" cy="-1.2" r="1.35" fill={color} />
        <path d="M-2.2 3.8q2.6 -1.5 5.2 0.2" fill="none" stroke={color} strokeWidth="1.55" strokeLinecap="round" />
      </>
    )
  }
  if (face === 'xauho') {
    return (
      <>
        <circle cx="-6.6" cy="2" r="2.7" fill="#f0957f" opacity="0.72" />
        <circle cx="6.6" cy="2" r="2.7" fill="#f0957f" opacity="0.72" />
        <path d="M-5.4 -1.6q1.8 2.1 3.6 0M1.8 -1.6q1.8 2.1 3.6 0" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M-2.6 3.4q1.3 -1.2 2.6 0t2.6 0" fill="none" stroke={color} strokeWidth="1.45" strokeLinecap="round" />
      </>
    )
  }
  if (face === 'chan') {
    return (
      <>
        <path d="M-5.8 -2h4.2M1.6 -2h4.2" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M-5.2 -2a1.7 1.7 0 0 0 3.2 0M2.2 -2a1.7 1.7 0 0 0 3.2 0" fill={color} />
        <path d="M-3.4 3.8q3.4 -0.9 6.8 0.4" fill="none" stroke={color} strokeWidth="1.55" strokeLinecap="round" />
      </>
    )
  }
  return (
    <>
      <path d="M-5.4 -4.5q1.8 -1.2 3.6 0M1.8 -4.5q1.8 -1.2 3.6 0" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      {dots}
      <circle cx="0" cy="3.4" r="1.7" fill="none" stroke={color} strokeWidth="1.5" />
    </>
  )
}

// Khuôn mặt, tâm ở điểm (0, 0).
export function Face({ face, color = '#23211d', playful = false }) {
  const usual = <UsualFace face={face} color={color} />
  if (!playful) return usual
  return (
    <>
      <g className="usual-face">{usual}</g>
      {/* Biểu cảm phóng đại theo đúng mặt gốc khi chạm, kéo gần hoặc dỗ hết dỗi. */}
      <g className="happy-face">
        <PlayfulFace face={face} color={color} />
      </g>
      {/* Mặt lúc dỗi: mày cau, mắt liếc, má phồng, miệng mím. */}
      <g className="sulk-face" transform="translate(-1.6 0.4) scale(1.18)">
        <path d="M-6.8 -5.4L-2.4 -3.6M5.6 -5.4L1.6 -3.6" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M-6 -1h3.6M1.4 -1h3.6" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="-5" cy="0" r="1.2" fill={color} />
        <circle cx="2.2" cy="0" r="1.2" fill={color} />
        <circle cx="-7" cy="3.4" r="2.6" fill="#f0957f" opacity="0.75" />
        <circle cx="6.4" cy="3.4" r="2.6" fill="#f0957f" opacity="0.75" />
        <path d="M-2.6 5.4q2.2 -2.6 4.4 0" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </>
  )
}

// Ba cánh rơi khi chạm: [ngang, dọc, bay lệch sang bên bao nhiêu].
const FALLING_PETALS = [
  [-14, -60, -22],
  [4, -48, 10],
  [16, -64, 26],
]

function Stem({ color, path = 'M0 2C-3 -22 3 -37 0 -54' }) {
  return (
    <>
      <path d={path} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" />
      <path
        d="M0 -12C-16 -12 -20 -22 -21 -28C-9 -27 -2 -22 0 -12zM0 -20C13 -20 18 -29 19 -35C8 -34 2 -30 0 -20z"
        fill={color}
      />
    </>
  )
}

const isCream = (color) => typeof color === 'string' && color.toLowerCase() === '#f6ebcf'

// Bông hoa không có thân, tâm ở điểm (0, 0). Cũng dùng cho các cành trong bó hoa của tháng.
export function FlowerHead({ flower, color, face, playful = false }) {
  return (
    <>
      {isCream(color) && (
        <g fill="none" stroke="var(--cream-flower-stroke)" strokeWidth="3" strokeLinejoin="round">
          <Petals flower={flower} />
        </g>
      )}
      <g fill={color}>
        <Petals flower={flower} />
      </g>
      <circle r="11.5" fill="#fff6dd" />
      <Face face={face} playful={playful} />
    </>
  )
}

// Lớp stalk và flower-head để index.css biết phần nào chuyển động. Thẻ đã có transform="translate(...)"
// thì phải bọc thêm một thẻ bên trong, nếu không chuyển động sẽ thay mất vị trí của hình.
export default function Flower({ flower, color, face, stem, playful = false }) {
  return (
    <>
      <g className={playful ? 'stalk' : undefined}>
        {playful && <rect x="-22" y="-88" width="44" height="92" fill="transparent" />}
        <Stem color={stem} />
        <g transform="translate(0 -62)">
          <g className={playful ? 'flower-head' : undefined}>
            <FlowerHead {...{ flower, color, face, playful }} />
          </g>
        </g>
        {playful && (
          <g className="sulk-huff" fill="none" stroke="#fffdf6" strokeWidth="2.6" strokeLinecap="round">
            <path d="M22 -84q5 -5 9 -2M25 -76q6 -3 10 1" />
          </g>
        )}
      </g>
      {playful &&
        FALLING_PETALS.map(([x, y, drift], index) => (
          <ellipse
            key={x}
            className="falling-petal extra"
            style={{ '--drift': `${drift}px`, animationDelay: `${index * 0.13}s` }}
            cx={x}
            cy={y}
            rx="5"
            ry="3.4"
            fill={color}
          />
        ))}
    </>
  )
}

// Nụ hoa của ngày viết bù.
export function Bud({ color, stem }) {
  return (
    <>
      <Stem color={stem} path="M0 2C-3 -18 3 -31 0 -44" />
      <g className="bud">
        {isCream(color) && (
          <path
            d="M0 -72C-15 -56 -14 -42 0 -40C14 -42 15 -56 0 -72z"
            fill="none"
            stroke="var(--cream-flower-stroke)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        )}
        <path d="M0 -72C-15 -56 -14 -42 0 -40C14 -42 15 -56 0 -72z" fill={color} />
        <path d="M-12 -50C-8 -38 8 -38 12 -50C8 -46 -8 -46 -12 -50z" fill={stem} />
      </g>
    </>
  )
}

// Cây lá xanh của ngày không có cảm xúc.
export function Leaf({ stem, color = 'var(--leaf)' }) {
  return (
    <>
      <path d="M0 2C-3 -22 3 -37 0 -54" fill="none" stroke={stem} strokeWidth="4" strokeLinecap="round" />
      <path
        d="M0 -20C-17 -20 -22 -31 -23 -38C-11 -37 -2 -31 0 -20zM0 -20C17 -20 22 -31 23 -38C11 -37 2 -31 0 -20z
           M0 -38C-15 -38 -20 -49 -21 -56C-9 -55 -2 -49 0 -38zM0 -38C15 -38 20 -49 21 -56C9 -55 2 -49 0 -38z
           M0 -57C-11 -57 -16 -68 -17 -75C-5 -74 -2 -68 0 -57zM0 -57C11 -57 16 -68 17 -75C5 -74 2 -68 0 -57z"
        fill={color}
      />
    </>
  )
}

// Mầm cây của hôm nay khi chưa viết.
export function Sprout({ color }) {
  return (
    <>
      <path d="M0 0V-24" stroke={color} strokeWidth="4" />
      <path
        d="M0 -22C-20 -22 -25 -34 -26 -41C-11 -40 -2 -34 0 -22zM0 -22C20 -22 25 -34 26 -41C11 -40 2 -34 0 -22z"
        fill={color}
      />
    </>
  )
}

// Bông hoa không có thân. Không truyền face thì ở giữa là khoảng trống, dùng khi chọn loài hoa.
// isAsking: bông hoa hỏi chuyện ở trang câu hỏi trên điện thoại, chạm vào thì gật đầu.
export function FlowerIcon({ flower, color, face, size = 40, isAsking = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-30 -30 60 60"
      aria-hidden="true"
      className={`shrink-0 ${isAsking ? 'overflow-visible' : ''}`}
    >
      <g data-play={isAsking ? 'asker' : undefined}>
        <g className={isAsking ? 'flower-head' : undefined}>
          {isCream(color) && (
            <g fill="none" stroke="var(--cream-flower-stroke)" strokeWidth="3" strokeLinejoin="round">
              <Petals flower={flower} />
            </g>
          )}
          <g fill={color}>
            <Petals flower={flower} />
          </g>
          <circle r={face ? 11.5 : 9} fill={face ? '#fff6dd' : 'var(--field)'} />
          {face && <Face face={face} playful={isAsking} />}
          {isAsking && (
            <g className="sulk-huff" fill="none" stroke="#fffdf6" strokeWidth="2.4" strokeLinecap="round">
              <path d="M18 -20q5 -5 9 -2M21 -12q6 -3 10 1" />
            </g>
          )}
        </g>
      </g>
    </svg>
  )
}
