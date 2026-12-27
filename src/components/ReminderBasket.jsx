// Bên trong rổ táo thành tựu (/nhac-nho?xem=ro-tao, mục 2.29):
// Phóng chính cảnh vườn thật lại gần rổ (công thức zoom, shape, basket, leave từ bản mẫu).
// Không vẽ nền đồi riêng; táo luôn bị clipPath gọn trong lòng rổ ở mọi khung hình.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { packApples } from '../lib/remindersMath.js'
import { AppleArt } from './ReminderTree.jsx'

const mix = (a, b, t) => a + (b - a) * t
const ez = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const PEEK = [
  [-19, -88],
  [18, -87],
  [0, -97],
]

function computeGeo(w, h) {
  const ph = w < 640
  const U = (ph ? w * 0.82 : Math.min(w * 0.54, 650)) / 100
  const cx = w / 2
  const by = h - (ph ? 66 : 52)
  const hb = Math.max(60, (ph ? h * 0.57 : h * 0.6) / U)
  const bas = document.getElementById('rm-bas')
  const k = Number(bas?.dataset?.k) || 1
  const X = Number(bas?.dataset?.x) || cx
  const Y = Number(bas?.dataset?.y) || by
  return { w, h, ph, U, cx, by, hb, X, Y, Z: U / k }
}

function applyZoom(sceneEl, g, q) {
  if (!sceneEl) return
  if (q <= 0.0001) {
    sceneEl.style.cssText = ''
    return
  }
  const z = g.Z ** q
  const x = mix(g.X, g.cx, q)
  const y = mix(g.Y, g.by, q)
  sceneEl.style.cssText = `transform-origin:0 0;transform:translate(${x - g.X * z}px,${y - g.Y * z}px) scale(${z})`
}

function animateStep(ms, fn, cancelRef) {
  return new Promise((resolve) => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced || ms <= 0) {
      fn(1)
      resolve()
      return
    }
    const t0 = performance.now()
    const tick = (t) => {
      if (cancelRef.current) {
        resolve(false)
        return
      }
      const q = Math.min(1, (t - t0) / ms)
      fn(q)
      if (q < 1) requestAnimationFrame(tick)
      else resolve(true)
    }
    requestAnimationFrame(tick)
  })
}

export default function ReminderBasket({
  sceneRef,
  animateEnter = true,
  achievements,
  newestId,
  onSetHideBasket,
  onBack,
  onAddAchievement,
  onOpenAchievement,
}) {
  const wrapRef = useRef(null)
  const cancelRef = useRef(false)
  const goingRef = useRef(false)
  const [size, setSize] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }))
  const [layer, setLayer] = useState(0)
  // o: rổ cao dần (0..1), f: vách trước hạ xuống (0..1), d: 3 quả trên miệng rổ chìm vào trong (0..1), showOverlay: hiện rổ phóng to
  const [anim, setAnim] = useState({ o: animateEnter ? 0 : 1, f: animateEnter ? 0 : 1, d: animateEnter ? 0 : 1, showOverlay: !animateEnter, showApples: !animateEnter })

  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return undefined
    const measure = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        setSize({ w: el.clientWidth, h: el.clientHeight })
      }
    }
    measure()
    const obs = new ResizeObserver(measure)
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  // Khi vào rổ: chạy zoom(0->1) -> ẩn rổ nhỏ -> d(0->1) -> hiện táo -> o/f(0->1).
  useEffect(() => {
    cancelRef.current = false
    const sceneEl = sceneRef?.current
    const runEnter = async () => {
      const g = computeGeo(window.innerWidth, window.innerHeight)
      if (!animateEnter || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        applyZoom(sceneEl, g, 1)
        onSetHideBasket?.(true)
        setAnim({ o: 1, f: 1, d: 1, showOverlay: true, showApples: true })
        return
      }
      goingRef.current = true
      const ok1 = await animateStep(900, (q) => applyZoom(sceneEl, g, ez(q)), cancelRef)
      if (!ok1) return
      onSetHideBasket?.(true)
      setAnim({ o: 0, f: 0, d: 0, showOverlay: true, showApples: false })
      const ok2 = await animateStep(300, (q) => setAnim({ o: 0, f: 0, d: q, showOverlay: true, showApples: false }), cancelRef)
      if (!ok2) return
      setAnim({ o: 0, f: 0, d: 1, showOverlay: true, showApples: true })
      await animateStep(620, (q) => {
        const e = ez(q)
        setAnim({ o: Math.min(1, e * 1.15), f: e, d: 1, showOverlay: true, showApples: true })
      }, cancelRef)
      goingRef.current = false
    }
    runEnter()
    return () => {
      cancelRef.current = true
      applyZoom(sceneEl, computeGeo(window.innerWidth, window.innerHeight), 0)
      onSetHideBasket?.(false)
    }
  }, [])

  // Đổi cỡ màn hình khi đang đứng yên trong rổ -> cập nhật lại zoom để rổ luôn khớp nền vườn thật.
  useEffect(() => {
    if (goingRef.current || !anim.showOverlay) return
    const g = computeGeo(size.w, size.h)
    applyZoom(sceneRef?.current, g, 1)
  }, [size.w, size.h, anim.showOverlay, sceneRef])

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') handleLeave()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  async function handleLeave() {
    if (goingRef.current) return
    goingRef.current = true
    const sceneEl = sceneRef?.current
    const g = computeGeo(size.w, size.h)
    await animateStep(480, (q) => {
      const e = 1 - ez(q)
      setAnim({ o: e, f: e, d: 1, showOverlay: true, showApples: true })
    }, cancelRef)
    setAnim({ o: 0, f: 0, d: 1, showOverlay: true, showApples: false })
    await animateStep(240, (q) => setAnim({ o: 0, f: 0, d: 1 - q, showOverlay: true, showApples: false }), cancelRef)
    setAnim({ o: 0, f: 0, d: 0, showOverlay: false, showApples: false })
    onSetHideBasket?.(false)
    await animateStep(760, (q) => applyZoom(sceneEl, g, 1 - ez(q)), cancelRef)
    applyZoom(sceneEl, g, 0)
    goingRef.current = false
    onBack()
  }

  const g = computeGeo(size.w, size.h)
  const hb = mix(60, g.hb, anim.o)
  const top = 2 - hb
  const hw = (y) => mix(38, 46, (2 - y) / hb)
  const peak = Math.max(top - 46, 2 - (g.by - (g.ph ? 84 : 24)) / g.U)
  const yf = mix(top, 2 - hb * 0.11, anim.f)

  const pk = packApples({ by: g.by, hb: g.hb, U: g.U, ph: g.ph }, achievements.length)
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
      const x = g.cx + (j - (chunk.length - 1) / 2) * pk.size * 0.95
      placed.push({ item, x, y: rowY, rot: ((j * 47 + r * 31) % 34) - 17 })
    })
  }

  const px = (x, y) => `${g.cx + x * g.U}px ${g.by + (y - 2) * g.U}px`
  // Luôn cắt gọn táo theo lòng rổ ở cả lúc đang mở lẫn lúc đóng.
  const clipPolygon = `polygon(${px(-hw(yf) * 0.92, yf)},${px(-hw(top) * 0.92, top)},${px(hw(top) * 0.92, top)},${px(hw(yf) * 0.92, yf)})`
  const upCount = safeLayer * pk.cap
  const downCount = Math.max(0, achievements.length - upCount - pk.cap)

  const weaveLines = []
  for (let y = top + (18 * hb) / 60; y < 0; y += 15 * (hb / 60 > 1.3 ? 1 : hb / 60)) {
    if (y > yf + 2 && 2 - yf > 16) weaveLines.push(`M${-hw(y) + 0.6} ${y}H${hw(y) - 0.6}`)
  }

  return (
    <div ref={wrapRef} className="pointer-events-auto absolute inset-0 z-20 overflow-hidden">
      {anim.showOverlay && (
        <>
          {/* Nền sau lòng rổ */}
          <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
            <defs>
              <pattern id="rm-wk" width="15" height="9" patternUnits="userSpaceOnUse">
                <rect width="15" height="9" fill="var(--rm-i1)" />
                <rect width="7.5" height="4.5" fill="var(--rm-i2)" />
                <rect x="7.5" y="4.5" width="7.5" height="4.5" fill="var(--rm-i2)" />
              </pattern>
            </defs>
            <g transform={`translate(${g.cx} ${g.by - 2 * g.U}) scale(${g.U})`}>
              <path d={`M-38 ${top}Q0 ${peak * 2 - top} 38 ${top}`} fill="none" stroke="var(--rm-wd2)" strokeWidth="6" />
              {anim.d < 1 && (
                <>
                  <clipPath id="rm-pk">
                    <rect x="-60" y={top - 200} width="120" height="206" />
                  </clipPath>
                  <g clipPath="url(#rm-pk)">
                    {PEEK.slice(0, Math.min(3, achievements.length)).map(([a, b], i) => (
                      <g key={i} transform={`translate(${a} ${b + anim.d * anim.d * 50}) scale(0.62)`}>
                        <AppleArt />
                      </g>
                    ))}
                  </g>
                </>
              )}
              <path d={`M-46 ${top}H46L38 2H-38z`} fill="var(--rm-wd)" />
              <path d={`M-42.5 ${top}H42.5L35 0H-35z`} fill="url(#rm-wk)" />
            </g>
          </svg>

          {/* Lớp táo bên trong rổ */}
          {anim.showApples && (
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
          )}

          {/* Vách trước của rổ */}
          <svg className="pointer-events-none absolute inset-0 z-2 size-full" aria-hidden="true">
            <g transform={`translate(${g.cx} ${g.by - 2 * g.U}) scale(${g.U})`}>
              <path d={`M${-hw(yf)} ${yf}H${hw(yf)}L38 2H-38z`} fill="var(--rm-wd)" />
              {weaveLines.length > 0 && <path d={weaveLines.join('')} stroke="var(--rm-wd2)" strokeWidth="3" />}
              {anim.f > 0.02 && <path d={`M${-hw(yf)} ${yf}H${hw(yf)}`} stroke="var(--rm-wd2)" strokeWidth="3" />}
              <rect x="-50" y={top - mix(6, 4, anim.o)} width="100" height={mix(11, 7, anim.o)} rx={mix(5.5, 3.5, anim.o)} fill="var(--rm-wd2)" />
            </g>
          </svg>
        </>
      )}

      {/* Hai nút điều khiển trên cùng */}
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
      {anim.showApples && (upCount > 0 || downCount > 0) && (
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
