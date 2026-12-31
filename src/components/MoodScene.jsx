// Nền trang viết và trang đọc theo cảm xúc: 1 cảm xúc thì pha màu đơn; từ 2 cảm xúc trở lên
// dùng hiệu ứng Sóng lụa chéo nhiều tầng (Kiểu 3 đã duyệt), đồi hòa màu, hoa phụ nở hai bên và thời tiết theo cảm xúc chính.
import { useId } from 'react'
import Flower, { Leaf } from './Flower.jsx'
import { GrassTuft, Mushroom, Wildflower } from './GardenProps.jsx'

// Màu hoa dùng để pha nền. Hoa màu kem (#F6EBCF) ở bản sáng dùng #D9C48A cho rõ màu.
export function getMoodTintStyle(mood) {
  if (!mood?.color) return undefined
  const light = mood.color.toLowerCase() === '#f6ebcf' ? '#d9c48a' : mood.color
  return { '--mood-tint-light': light, '--mood-tint-dark': mood.color }
}

// Sóng lụa chéo nhiều tầng (Kiểu 3): đan xen rõ từng màu cảm xúc.
// Ở bản tối, làm sáng nhẹ màu hoa và hòa sáng (screen) trên nền đêm xanh để không bị xỉn đục.
function SilkWavesLayer({ moods, isDark, gradId }) {
  const n = moods.length
  const baseOp = isDark ? 0.36 : 0.44
  const waveOp = isDark ? 0.32 : 0.36
  const step = 100 / Math.max(1, n * 2)
  const getColor = (raw) => {
    if (isDark) return `color-mix(in srgb, ${raw} 76%, #fffdf6)`
    return raw.toLowerCase() === '#f6ebcf' ? '#d9c48a' : raw
  }

  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute -inset-[10%] size-[120%] transition-opacity duration-500"
      style={{
        filter: 'blur(38px)',
        mixBlendMode: isDark ? 'screen' : 'normal',
      }}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          {Array.from({ length: n * 2 }, (_, i) => (
            <stop
              key={i}
              offset={`${(i * step + step / 2).toFixed(1)}%`}
              stopColor={getColor(moods[i % n].color)}
              stopOpacity={baseOp}
            />
          ))}
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill={`url(#${gradId})`} />
      {moods.map((item, i) => {
        const y = 120 + (i * 680) / Math.max(1, n)
        return (
          <path
            key={item.id ?? i}
            d={`M-120 ${y} Q 360 ${y - 140} 720 ${y + 40} T 1560 ${y - 60}`}
            fill="none"
            stroke={getColor(item.color)}
            strokeWidth="195"
            opacity={waveOp}
          />
        )
      })}
    </svg>
  )
}

// Thời tiết theo khuôn mặt của cảm xúc chủ đạo. Không có cảm xúc thì không vẽ gì.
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
  if (face === 'nhe' || face === 'yeu' || face === 'met' || face === 'ghen' || face === 'xauho' || face === 'chan') {
    return (
      <svg viewBox="-116 -94 218 138" aria-hidden="true" className={`overflow-visible ${className}`}>
        <path
          fill={color}
          d="M-80 30a30 30 0 0 1 6 -59a46 46 0 0 1 86 -14a36 36 0 0 1 58 30a22 22 0 0 1 0 43z"
        />
      </svg>
    )
  }
  if (face === 'thang' || face === 'ngac' || face === 'kho') {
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
  const uid = useId().replace(/:/g, '')
  const allMoods = mood ? [mood, ...secondaryMoods.filter((m) => m && m.id !== mood.id)] : []
  const isMulti = allMoods.length > 1
  const isDark = typeof document !== 'undefined' && document.documentElement.dataset.scene === 'toi'
  const baseBg = isDark ? '#1d2a40' : '#fffdf6'
  const leftSubMood = allMoods[1] ?? mood
  const rightMainMood = allMoods[2] ?? mood
  const rightSubMood = allMoods[3] ?? null

  if (variant === 'read') {
    return (
      <div
        className="mood-bg pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
        style={isMulti ? { background: baseBg } : undefined}
        aria-hidden="true"
      >
        {isMulti && <SilkWavesLayer moods={allMoods} isDark={isDark} gradId={`wave-${uid}`} />}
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
  const hillGradId = `hill-${uid}`
  return (
    <div
      className="mood-bg pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
      style={isMulti ? { background: baseBg } : undefined}
      aria-hidden="true"
    >
      {isMulti && <SilkWavesLayer moods={allMoods} isDark={isDark} gradId={`wave-${uid}`} />}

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

      {/* Từ 1024px: đồi hòa màu ở đáy, hoa nâng cao trên thanh dưới (bố cục 1A) và thời tiết theo cảm xúc chính. */}
      <div className="hidden lg:block">
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-44 w-full"
        >
          {isMulti && (
            <defs>
              <linearGradient id={hillGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                {allMoods.map((item, i) => (
                  <stop
                    key={item.id ?? i}
                    offset={`${((i / (allMoods.length - 1)) * 100).toFixed(0)}%`}
                    stopColor={`color-mix(in srgb, ${item.color} ${isDark ? 34 : 40}%, ${baseBg})`}
                  />
                ))}
              </linearGradient>
            </defs>
          )}
          <path
            d="M0 92Q280 56 620 96T1260 66T1440 82V220H0Z"
            fill={isMulti ? `url(#${hillGradId})` : 'var(--mood-hill)'}
          />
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
          className="absolute bottom-32 left-[5%] h-40 w-auto overflow-visible xl:left-[7%] xl:h-46"
        >
          <Plant mood={mood} stem="var(--stem)" leaf="var(--leaf)" />
          <g transform="translate(64 4) scale(0.66)">
            <Plant mood={leftSubMood} stem="var(--stem)" leaf="var(--leaf)" />
          </g>
          <GrassTuft x={98} y={6} scale={0.95} />
        </svg>

        <svg
          viewBox="-120 -105 170 115"
          className="absolute right-[5%] bottom-32 h-38 w-auto overflow-visible xl:right-[7%] xl:h-44"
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
