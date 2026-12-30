// Nền trang viết và trang đọc theo cảm xúc: màu pha (qua CSS), đồi, hoa/cây lá và thời tiết.
// Hình thời tiết lấy từ docs/mau-giao-dien/giai-doan-7/hinh-ve.html. Đều là hình tĩnh, không gắn data-play.
import Flower, { Leaf } from './Flower.jsx'
import { GrassTuft, Mushroom, Wildflower } from './GardenProps.jsx'

// Màu hoa dùng để pha nền. Hoa màu kem (#F6EBCF) ở bản sáng dùng #D9C48A cho rõ màu.
export function getMoodTintStyle(mood) {
  if (!mood?.color) return undefined
  const light = mood.color.toLowerCase() === '#f6ebcf' ? '#d9c48a' : mood.color
  return { '--mood-tint-light': light, '--mood-tint-dark': mood.color }
}

// Tạo các lớp sáng tròn hòa màu dịu nhẹ (kiểu viên bi ký ức Inside Out) khi bài có nhiều cảm xúc.
const ORB_SPOTS = [
  ['18%', '22%', '58%'],
  ['84%', '26%', '54%'],
  ['52%', '86%', '60%'],
  ['14%', '78%', '48%'],
  ['86%', '76%', '48%'],
]

function buildOrbBackground(moods, isDark) {
  if (!moods || moods.length <= 1) return undefined
  const mainStrength = isDark ? 20 : 28
  const subStrength = isDark ? 16 : 24
  return moods
    .slice(0, ORB_SPOTS.length)
    .map((item, idx) => {
      const [x, y, r] = ORB_SPOTS[idx]
      const raw = item.color.toLowerCase() === '#f6ebcf' && !isDark ? '#d9c48a' : item.color
      const strength = idx === 0 ? mainStrength : subStrength
      return `radial-gradient(circle at ${x} ${y}, color-mix(in srgb, ${raw} ${strength}%, transparent) 0%, transparent ${r})`
    })
    .join(', ')
}

// Thời tiết theo khuôn mặt của cảm xúc. Không có cảm xúc thì không vẽ gì.
function Weather({ face, color, className = '' }) {
  if (!face) return null
  if (face === 'cuoi' || face === 'rang') {
    return (
      <svg viewBox="-114 -114 228 228" aria-hidden="true" className={`overflow-visible ${className}`}>
        <g stroke={color} strokeWidth="7" strokeLinecap="round">
          {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((angle) => (
            <path key={angle} d="M0 -78V-104" transform={`rotate(${angle})`} />
          ))}
        </g>
        <circle r="58" fill={color} />
      </svg>
    )
  }
  if (face === 'nhe' || face === 'yeu' || face === 'met') {
    return (
      <svg viewBox="-116 -94 218 138" aria-hidden="true" className={`overflow-visible ${className}`}>
        <path
          fill={color}
          d="M-80 30a30 30 0 0 1 6 -59a46 46 0 0 1 86 -14a36 36 0 0 1 58 30a22 22 0 0 1 0 43z"
        />
      </svg>
    )
  }
  if (face === 'thang' || face === 'ngac') {
    return (
      <svg viewBox="-75 -106 162 178" aria-hidden="true" className={`overflow-visible ${className}`}>
        <path transform="translate(-60 0) rotate(-20) scale(2.6)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill={color} />
        <path transform="translate(10 40) rotate(30) scale(2.2)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill={color} />
        <path transform="translate(20 -40) rotate(-60) scale(2.4)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill={color} />
      </svg>
    )
  }
  if (face === 'buon') {
    return (
      <svg viewBox="-116 -122 218 216" aria-hidden="true" className={`overflow-visible ${className}`}>
        <path
          fill={color}
          d="M-80 0a30 30 0 0 1 6 -59a46 46 0 0 1 86 -14a36 36 0 0 1 58 30a22 22 0 0 1 0 43z"
        />
        <path transform="translate(-55 22)" fill={color} d="M0 0Q9 13 0 18Q-9 13 0 0z" />
        <path transform="translate(-15 34)" fill={color} d="M0 0Q9 13 0 18Q-9 13 0 0z" />
        <path transform="translate(25 20)" fill={color} d="M0 0Q9 13 0 18Q-9 13 0 0z" />
        <path transform="translate(58 36)" fill={color} d="M0 0Q9 13 0 18Q-9 13 0 0z" />
        <path transform="translate(-35 62)" fill={color} d="M0 0Q9 13 0 18Q-9 13 0 0z" />
        <path transform="translate(8 70)" fill={color} d="M0 0Q9 13 0 18Q-9 13 0 0z" />
        <path transform="translate(44 66)" fill={color} d="M0 0Q9 13 0 18Q-9 13 0 0z" />
      </svg>
    )
  }
  return (
    <svg viewBox="-100 -70 210 132" aria-hidden="true" className={`overflow-visible ${className}`}>
      <g fill="none" stroke={color} strokeWidth="7" strokeLinecap="round">
        <path d="M-90 -20H40a20 20 0 1 0 -20 -20M-60 8H76a22 22 0 1 1 -22 22M-90 36H4" />
      </g>
    </svg>
  )
}

// Bông hoa hoặc cây lá trang trí, gốc ở (0, 0).
function Plant({ mood, stem, leaf }) {
  if (mood) return <Flower {...mood} stem={stem} />
  return <Leaf stem={stem} color={leaf} />
}

export default function MoodScene({ mood, secondaryMoods = [], variant = 'write' }) {
  const allMoods = mood ? [mood, ...secondaryMoods.filter((m) => m && m.id !== mood.id)] : []
  const isDark = typeof document !== 'undefined' && document.documentElement.dataset.scene === 'toi'
  const orbBg = buildOrbBackground(allMoods, isDark)
  const leftSubMood = allMoods[1] ?? mood
  const rightMainMood = allMoods[2] ?? mood
  const rightSubMood = allMoods[3] ?? null

  if (variant === 'read') {
    return (
      <div className="mood-bg pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none" aria-hidden="true">
        {orbBg && <div className="absolute inset-0 transition-opacity duration-500" style={{ background: orbBg }} />}
        {/* Đồi nhỏ phía sau nút Bài trước / Bài sau trên điện thoại và iPad dọc. */}
        <svg
          viewBox="0 0 390 120"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-28 w-full lg:hidden"
        >
          <path d="M0 44Q95 14 205 42T390 36V120H0Z" fill="var(--hill-2)" />
        </svg>

        {/* Màn hình ngang từ 1024px: hai lớp đồi xanh, phụ kiện nhỏ, hoa lớn bên phải và thời tiết. */}
        <div className="hidden lg:block">
          <svg
            viewBox="0 0 1440 220"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 h-44 w-full"
          >
            <path d="M0 105Q260 68 580 96T1180 62T1440 78V220H0Z" fill="var(--hill-2)" />
            <path d="M0 138Q340 108 720 136T1440 112V220H0Z" fill="var(--hill-3)" />
          </svg>

          {/* Phụ kiện nhỏ dọc theo đồi */}
          <svg viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-44 w-full">
            <Wildflower x={515} y={108} scale={0.95} />
            <GrassTuft x={810} y={128} scale={1.1} />
            <GrassTuft x={1145} y={118} scale={1.05} />
            <Mushroom x={1350} y={118} scale={1.05} />
          </svg>

          {mood && (
            <Weather
              face={mood.face}
              color="var(--mood-read-weather)"
              className="absolute top-[11%] right-[5%] w-52 xl:right-[6%] xl:w-58"
            />
          )}

          {/* Hoa lớn đứng trên đồi bên phải */}
          <svg
            viewBox="-45 -105 90 112"
            className="absolute right-[3%] bottom-20 h-60 w-auto overflow-visible xl:right-[4.5%] xl:h-68"
          >
            <Plant mood={mood} stem="var(--stem)" leaf="var(--leaf)" />
          </svg>
        </div>
      </div>
    )
  }

  // variant === 'write'
  return (
    <div className="mood-bg pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none" aria-hidden="true">
      {orbBg && <div className="absolute inset-0 transition-opacity duration-500" style={{ background: orbBg }} />}
      {/* Dưới 1024px: hai bông hoa nhỏ ló lên trên thanh dưới, ẩn khi bàn phím ảo mở. */}
      <div className="in-data-keyboard:hidden lg:hidden">
        <svg
          viewBox="-90 -110 150 116"
          className="absolute right-6 bottom-[calc(146px+env(safe-area-inset-bottom))] h-22 w-auto overflow-visible md:right-12 md:bottom-[calc(126px+env(safe-area-inset-bottom))] md:h-26"
        >
          <g transform="translate(-48 4) scale(0.62)">
            <Plant mood={leftSubMood} stem="var(--stem)" leaf="var(--leaf)" />
          </g>
          <g transform="translate(8 0) scale(0.9)">
            <Plant mood={mood} stem="var(--stem)" leaf="var(--leaf)" />
          </g>
        </svg>
      </div>

      {/* Từ 1024px: đồi màu pha ở đáy, 2 bông hoa bên trái, 1–2 bông hoa bên phải và thời tiết theo cảm xúc chính. */}
      <div className="hidden lg:block">
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-44 w-full"
        >
          <path d="M0 92Q280 56 620 96T1260 66T1440 82V220H0Z" fill="var(--mood-hill)" />
        </svg>

        {mood && (
          <Weather
            face={mood.face}
            color="var(--mood-write-weather)"
            className="absolute top-[19%] right-[4%] w-52 xl:right-[6%] xl:w-60"
          />
        )}

        <svg
          viewBox="-45 -105 180 115"
          className="absolute bottom-28 left-[5%] h-40 w-auto overflow-visible xl:left-[7%] xl:h-46"
        >
          <Plant mood={mood} stem="var(--stem)" leaf="var(--leaf)" />
          <g transform="translate(64 4) scale(0.66)">
            <Plant mood={leftSubMood} stem="var(--stem)" leaf="var(--leaf)" />
          </g>
          <GrassTuft x={98} y={6} scale={0.95} />
        </svg>

        <svg
          viewBox="-120 -105 170 115"
          className="absolute right-[5%] bottom-28 h-38 w-auto overflow-visible xl:right-[7%] xl:h-44"
        >
          <GrassTuft x={-64} y={6} scale={0.95} />
          {rightSubMood && (
            <g transform="translate(-62 6) scale(0.62)">
              <Plant mood={rightSubMood} stem="var(--stem)" leaf="var(--leaf)" />
            </g>
          )}
          <g transform="translate(0 0) scale(0.92)">
            <Plant mood={rightMainMood} stem="var(--stem)" leaf="var(--leaf)" />
          </g>
        </svg>
      </div>
    </div>
  )
}
