// Cảnh nền của các trang thư: trời, mây, sao (buổi tối) và đồi. Màu nằm trong index.css.
// opening: cảnh mở thư, có thêm vầng sáng quanh phong bì, quả đồi gần nhất và hoa.
import Flower from './Flower.jsx'
import { Cloud, Hills, PHONE_HILLS, Stars, WIDE_HILLS } from './SceneParts.jsx'

const CUC = { flower: 'cuc', color: 'var(--flower-yellow)', face: 'cuoi' }
const MAI = { flower: 'mai', color: 'var(--flower-purple)', face: 'nhe' }

// Vị trí sao: [ngang, dọc] theo phần trăm màn hình, và bán kính. Tránh chỗ có tiêu đề,
// vì một chấm sao nằm dưới chữ trông như dấu nặng.
const LETTER_STARS = [
  [30, 1.6, 1.4],
  [47, 2.2, 1.2],
  [62, 1.2, 1.6],
  [74, 2.4, 1.3],
  [91, 1.8, 1.5],
  [96, 9, 1.6],
  [89, 15, 1.2],
  [97, 21, 2],
  [93, 28, 1.3],
  [52, 31, 1.6],
  [66, 27, 1.3],
  [78, 33, 2],
  [58, 43, 1.3],
  [71, 47, 1.6],
  [86, 41, 1.4],
  [96, 52, 1.5],
  [48, 52, 1.3],
  [3, 20, 1.6],
  [2, 33, 1.3],
  [4, 45, 1.8],
]

// Hai khóm hoa ở hai góc dưới, khung vẽ 380x320. x, y là gốc cây. Hàng sau xếp trước để hàng trước đè lên.
const LEFT_FLOWERS = [
  { x: 250, y: 190, scale: 1.8, ...CUC },
  { x: 160, y: 220, scale: 1.4, ...CUC },
  { x: 60, y: 336, scale: 2.3, ...CUC },
  { x: 190, y: 350, scale: 1.8, ...CUC },
  { x: 330, y: 342, scale: 1.5, ...MAI },
]
const RIGHT_FLOWERS = [
  { x: 130, y: 190, scale: 1.8, ...MAI },
  { x: 225, y: 222, scale: 1.4, ...MAI },
  { x: 60, y: 342, scale: 1.5, ...MAI },
  { x: 200, y: 350, scale: 1.8, ...MAI },
  { x: 325, y: 336, scale: 2.3, ...CUC },
]

function FlowerCorner({ flowers, className }) {
  return (
    <svg viewBox="0 0 380 320" className={`absolute w-[46%] overflow-visible md:w-[32%] ${className}`}>
      {flowers.map(({ x, y, scale, ...flower }, index) => (
        <g key={x} data-play="flower" transform={`translate(${x} ${y}) scale(${scale})`}>
          {/* Độ trễ khác nhau để các bông không đung đưa cùng nhịp. */}
          <g className="sway" style={{ animationDelay: `${index * -0.9}s` }}>
            <Flower {...flower} stem="var(--stem)" playful />
          </g>
        </g>
      ))}
    </svg>
  )
}

export default function LetterScene({ opening = false }) {
  // Các trang khác chỉ có hai quả đồi, vì chữ cuộn qua quả đồi thứ ba (xanh đậm) thì khó đọc.
  const hillCount = opening ? 3 : 2

  return (
    <div className="scene letter-scene fixed inset-0 -z-10 overflow-hidden bg-(--letter-sky)" aria-hidden="true">
      <Stars stars={LETTER_STARS} />
      {opening && (
        <svg
          viewBox="0 0 608 608"
          className="absolute top-[53.7%] left-1/2 size-[max(560px,min(74vh,74vw))] -translate-1/2"
        >
          <circle cx="304" cy="304" r="304" fill="var(--letter-halo-outer)" />
          <circle cx="304" cy="304" r="190" fill="var(--letter-halo-inner)" />
        </svg>
      )}
      {/* Trên điện thoại chỉ có hai đám mây nhỏ, đặt ở chỗ không có chữ.
          key: chuyển sang cảnh mở thì vẽ mây mới ở chỗ mới, để mây không trượt ngang qua trời. */}
      <Cloud
        key={opening ? 'mo-1' : 'thuong-1'}
        className={`w-20 md:top-[11%] md:right-[9%] md:w-54 ${opening ? 'top-[3%] right-[24%]' : 'top-[11%] right-[9%]'}`}
      />
      <Cloud
        key={opening ? 'mo-2' : 'thuong-2'}
        className={`hidden w-48 md:block ${opening ? 'top-[17%] left-[9%]' : 'top-[36%] left-[26%]'}`}
      />
      <Cloud className="top-[43%] right-[2%] hidden w-39 md:block" />
      <Cloud className="top-[49%] left-[3%] w-20 md:w-36" />

      <Hills paths={PHONE_HILLS.slice(0, hillCount)} viewBox="0 0 390 230" className="h-[26%] md:hidden" />
      <Hills paths={WIDE_HILLS.slice(0, hillCount)} viewBox="0 0 1180 230" className="hidden h-[27%] md:block" />
      {opening && (
        <>
          <FlowerCorner flowers={LEFT_FLOWERS} className="bottom-0 left-0" />
          <FlowerCorner flowers={RIGHT_FLOWERS} className="right-0 bottom-0" />
        </>
      )}
    </div>
  )
}
