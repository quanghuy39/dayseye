// Vẽ một bông hoa có thân, đặt bên trong thẻ <svg>. Gốc cây nằm ở điểm (0, 0).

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

export default function Flower({ flower, color, face, stem }) {
  const { count, petal, center } = FLOWERS[flower]

  return (
    <>
      <path d="M0 2C-3 -22 3 -37 0 -54" fill="none" stroke={stem} strokeWidth="4" strokeLinecap="round" />
      <path
        d="M0 -12C-16 -12 -20 -22 -21 -28C-9 -27 -2 -22 0 -12zM0 -20C13 -20 18 -29 19 -35C8 -34 2 -30 0 -20z"
        fill={stem}
      />
      <g transform="translate(0 -62)">
        <g fill={color}>
          {Array.from({ length: count }, (_, index) => (
            <g key={index} transform={`rotate(${(360 / count) * index})`}>
              {petal}
            </g>
          ))}
          {center}
        </g>
        <circle r="11.5" fill="#fff6dd" />
        <g fill="#23211d">
          <circle cx="-3.5" cy="-1.5" r="1.3" />
          <circle cx="3.5" cy="-1.5" r="1.3" />
        </g>
        <path d={MOUTHS[face]} fill="none" stroke="#23211d" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </>
  )
}
