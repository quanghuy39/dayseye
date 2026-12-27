// Bên trong rổ táo thành tựu (/nhac-nho?xem=ro-tao, mục 2.29):
// dùng packApples để xếp vừa khít lòng rổ, clipPath đảm bảo không bao giờ có quả lọt ra ngoài rổ.
// Ẩn sidebar và menu dưới khi đang ở trong rổ (xử lý ở Layout.jsx).
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { packApples } from '../lib/remindersMath.js'
import { AppleArt } from './ReminderTree.jsx'

const mix = (a, b, t) => a + (b - a) * t

export default function ReminderBasket({
  isNight,
  achievements,
  newestId,
  onBack,
  onAddAchievement,
  onOpenAchievement,
}) {
  const wrapRef = useRef(null)
  const [size, setSize] = useState({ w: 1200, h: 760 })
  const [layer, setLayer] = useState(0)
  const [openProgress, setOpenProgress] = useState(0) // 0: vách cao che táo, 1: vách hạ lộ táo
  const leavingRef = useRef(false)

  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return undefined
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const obs = new ResizeObserver(measure)
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  // Chạy hiệu ứng hạ vách trước khi mở rổ.
  useEffect(() => {
    leavingRef.current = false
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setOpenProgress(1)
      return undefined
    }
    let rafId = 0
    const start = performance.now()
    const dur = 620
    const tick = (t) => {
      const q = Math.min(1, (t - start) / dur)
      const e = q < 0.5 ? 4 * q * q * q : 1 - (-2 * q + 2) ** 3 / 2
      setOpenProgress(e)
      if (q < 1) rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') handleLeave()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function handleLeave() {
    if (leavingRef.current) return
    leavingRef.current = true
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      onBack()
      return
    }
    const start = performance.now()
    const dur = 360
    const tick = (t) => {
      const q = Math.min(1, (t - start) / dur)
      setOpenProgress(1 - q)
      if (q < 1) requestAnimationFrame(tick)
      else onBack()
    }
    requestAnimationFrame(tick)
  }

  const { w, h } = size
  const ph = w < 640
  const U = (ph ? w * 0.82 : Math.min(w * 0.54, 650)) / 100
  const cx = w / 2
  const by = h - (ph ? 72 : 52)
  const hb = Math.max(60, (ph ? h * 0.58 : h * 0.62) / U)
  const top = 2 - hb
  const hw = (y) => mix(38, 46, (2 - y) / hb)
  const peak = Math.max(top - 46, 2 - (by - (ph ? 84 : 24)) / U)
  const yf = mix(top, 2 - hb * 0.11, openProgress)

  const pk = packApples({ by, hb, U, ph }, achievements.length)
  const lastLayer = Math.max(0, Math.ceil(achievements.length / pk.cap) - 1)
  const safeLayer = Math.min(layer, lastLayer)
  const visible = achievements.slice(safeLayer * pk.cap, (safeLayer + 1) * pk.cap).reverse()

  const placed = []
  let idx = 0
  for (let r = 0; r < pk.rows.length && idx < visible.length; r++) {
    const [rowY, rowCount] = pk.rows[r]
    const chunk = visible.slice(idx, idx + rowCount)
    idx += rowCount
    chunk.forEach((item, j) => {
      const x = cx + (j - (chunk.length - 1) / 2) * pk.size * 0.95
      placed.push({ item, x, y: rowY, rot: ((j * 47 + r * 31) % 34) - 17 })
    })
  }

  const px = (x, y) => `${cx + x * U}px ${by + (y - 2) * U}px`
  // Luôn clip bên trong lòng rổ để không khung hình nào có táo lọt ra ngoài.
  const clipPolygon = `polygon(${px(-hw(top) * 0.92, top)},${px(hw(top) * 0.92, top)},${px(35, 0)},${px(-35, 0)})`
  const upCount = safeLayer * pk.cap
  const downCount = Math.max(0, achievements.length - upCount - pk.cap)

  const weaveLines = []
  for (let y = top + (18 * hb) / 60; y < 0; y += 15 * (hb / 60 > 1.3 ? 1 : hb / 60)) {
    if (y > yf + 2 && 2 - yf > 16) weaveLines.push(`M${-hw(y) + 0.6} ${y}H${hw(y) - 0.6}`)
  }

  return (
    <div ref={wrapRef} className="relative h-dvh w-full overflow-hidden bg-(--rm-sky)">
      {/* Cảnh vườn nền phẳng xung quanh rổ */}
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
        <circle cx={ph ? w - 64 : w - 160} cy={ph ? 90 : 120} r={ph ? 64 : 84} fill="var(--rm-ha)" />
        <circle cx={ph ? w - 64 : w - 160} cy={ph ? 90 : 120} r={ph ? 36 : 46} fill="var(--rm-sn)" />
        {isNight && (
          <>
            <circle cx={w * 0.14} cy={h * 0.18} r="2.2" fill="#fbefc9" />
            <circle cx={w * 0.35} cy={h * 0.12} r="1.8" fill="#fbefc9" />
            <circle cx={w * 0.72} cy={h * 0.14} r="2.4" fill="#fbefc9" />
          </>
        )}
        <path d={`M0 ${h * 0.66}Q${w * 0.25} ${h * 0.58} ${w * 0.55} ${h * 0.66}T${w} ${h * 0.62}V${h}H0z`} fill="var(--rm-m1)" />
        <path d={`M0 ${h * 0.76}Q${w * 0.3} ${h * 0.7} ${w * 0.65} ${h * 0.76}T${w} ${h * 0.74}V${h}H0z`} fill="var(--rm-g1)" />
        <path d={`M0 ${h * 0.86}Q${w * 0.35} ${h * 0.82} ${w * 0.7} ${h * 0.86}T${w} ${h * 0.84}V${h}H0z`} fill="var(--rm-g2)" />
      </svg>

      {/* Nền sau lòng rổ */}
      <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <pattern id="rm-wk" width="15" height="9" patternUnits="userSpaceOnUse">
            <rect width="15" height="9" fill="var(--rm-i1)" />
            <rect width="7.5" height="4.5" fill="var(--rm-i2)" />
            <rect x="7.5" y="4.5" width="7.5" height="4.5" fill="var(--rm-i2)" />
          </pattern>
        </defs>
        <g transform={`translate(${cx} ${by - 2 * U}) scale(${U})`}>
          <path d={`M-38 ${top}Q0 ${peak * 2 - top} 38 ${top}`} fill="none" stroke="var(--rm-wd2)" strokeWidth="6" />
          <path d={`M-46 ${top}H46L38 2H-38z`} fill="var(--rm-wd)" />
          <path d={`M-42.5 ${top}H42.5L35 0H-35z`} fill="url(#rm-wk)" />
        </g>
      </svg>

      {/* Lớp táo bên trong rổ, luôn bị cắt gọn theo lòng rổ */}
      <div className="absolute inset-0 z-1" style={{ clipPath: clipPolygon }}>
        {placed.map(({ item, x, y, rot }) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.title}
            title={item.title}
            onClick={() => onOpenAchievement(item)}
            style={{
              width: pk.size,
              height: pk.size,
              left: x - pk.size / 2,
              top: y - pk.size / 2,
              transform: `rotate(${rot}deg)`,
            }}
            className={`rm-apple absolute cursor-pointer border-0 bg-transparent p-0 ${newestId === item.id ? 'is-new' : ''}`}
          >
            <svg viewBox="-32 -10 64 74" className="size-full" aria-hidden="true">
              <path d="M0 0V15" stroke="#74443a" strokeWidth="4" strokeLinecap="round" />
              <path d="M1 4Q11 -9 24 -2Q14 11 1 4z" fill="#3f6826" />
              <AppleArt />
            </svg>
          </button>
        ))}
      </div>

      {/* Vách trước của rổ */}
      <svg className="pointer-events-none absolute inset-0 z-2 size-full" aria-hidden="true">
        <g transform={`translate(${cx} ${by - 2 * U}) scale(${U})`}>
          <path d={`M${-hw(yf)} ${yf}H${hw(yf)}L38 2H-38z`} fill="var(--rm-wd)" />
          {weaveLines.length > 0 && <path d={weaveLines.join('')} stroke="var(--rm-wd2)" strokeWidth="3" />}
          {openProgress > 0.02 && <path d={`M${-hw(yf)} ${yf}H${hw(yf)}`} stroke="var(--rm-wd2)" strokeWidth="3" />}
          <rect x="-50" y={top - mix(6, 4, openProgress)} width="100" height={mix(11, 7, openProgress)} rx={mix(5.5, 3.5, openProgress)} fill="var(--rm-wd2)" />
        </g>
      </svg>

      {/* Hai nút điều khiển trên cùng, không tiêu đề, không khăn lót */}
      <div className="absolute inset-x-4.5 top-[calc(18px+env(safe-area-inset-top))] z-3 flex items-center justify-between gap-2.5 md:inset-x-6">
        <button
          type="button"
          onClick={handleLeave}
          className="press-soft flex min-h-12 items-center gap-2 rounded-full bg-card pr-5 pl-3.5 font-semibold text-ink"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Về cây
        </button>
        <button
          type="button"
          onClick={onAddAchievement}
          className="press-soft min-h-12 rounded-full bg-[#f0957f] px-5 font-semibold text-[#23211d]"
        >
          Ghi thành tựu
        </button>
      </div>

      {/* Chuyển lớp táo khi có nhiều quả */}
      {(upCount > 0 || downCount > 0) && (
        <div className="absolute inset-x-0 bottom-[calc(14px+env(safe-area-inset-bottom))] z-3 flex justify-center gap-2">
          {upCount > 0 && (
            <button
              type="button"
              onClick={() => setLayer((l) => Math.max(0, l - 1))}
              className="press-soft min-h-11 rounded-full bg-card px-4.5 text-sm font-semibold text-ink"
            >
              {upCount} quả mới hơn
            </button>
          )}
          {downCount > 0 && (
            <button
              type="button"
              onClick={() => setLayer((l) => Math.min(lastLayer, l + 1))}
              className="press-soft min-h-11 rounded-full bg-card px-4.5 text-sm font-semibold text-ink"
            >
              Còn {downCount} quả bên dưới
            </button>
          )}
        </div>
      )}
    </div>
  )
}
