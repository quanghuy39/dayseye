// Cảnh trên mặt đất của trang Cây nhắc nhở (mục 2.29): hình phẳng, tối đa 12 tờ giấy đung đưa,
// rê chuột gần đứng yên, kéo thả tắt dần, chạm trong 26px nhận tờ gần nhất.
import { useEffect, useRef, useState } from 'react'
import { useGuide } from '../lib/GuideContext.jsx'
import { pickTreeNotes, shadeHex } from '../lib/remindersMath.js'
import { isMotionReduced } from '../lib/scenePlay.js'
import Button from './Button.jsx'

// 12 chỗ treo xếp từ trên xuống dưới: 2 trên ngọn, 4 giữa tán, 6 dưới tán.
const TREE_SLOTS = [
  [-88, -505, 14],
  [92, -498, 14],
  [-292, -388, 12],
  [-98, -392, 14],
  [100, -388, 14],
  [292, -386, 12],
  [-374, -250, 34],
  [-240, -236, 56],
  [-112, -238, 46],
  [116, -238, 46],
  [240, -236, 58],
  [374, -250, 34],
]

const PEEK = [
  [-19, -88],
  [18, -87],
  [0, -97],
]

export const APPLE_PATH = 'M0 14C-9 5 -27 11 -26 33C-25 53 -11 63 0 57C11 63 25 53 26 33C27 11 9 5 0 14z'
export const STAR_PATH = 'M0 22l3.9 8 8.8 1.3 -6.4 6.2 1.5 8.7 -7.8 -4.1 -7.8 4.1 1.5 -8.7 -6.4 -6.2 8.8 -1.3z'

export function AppleArt() {
  return (
    <>
      <path d={APPLE_PATH} fill="#fdbb2e" />
      <path d={STAR_PATH} fill="#fff6dd" />
    </>
  )
}

function NoteArt({ color }) {
  return (
    <>
      <path d="M-26 0H26V52L11 67H-26z" fill={color} />
      <path d="M26 52H11V67z" fill={shadeHex(color, 0.86)} />
      <circle cy="9" r="3.6" fill="#74443a" />
    </>
  )
}

function Grass({ x, y, s = 1 }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M-13 0Q-12 -11 -17 -17Q-7 -13 -6 -2Q-5 -17 0 -25Q4 -16 4 -2Q7 -13 15 -16Q11 -9 12 0z"
      fill="var(--rm-g3)"
    />
  )
}

function Shroom({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-5 0Q-3 -8 -5 -16H5Q3 -8 6 0z" fill="#fff6dd" />
      <path d="M-17 -13Q-15 -31 0 -31Q15 -31 17 -13Q0 -8 -17 -13z" fill="#d9745d" />
      <circle cx="-7" cy="-20" r="3" fill="#fff6dd" />
      <circle cx="3" cy="-24" r="2.4" fill="#fff6dd" />
    </g>
  )
}

function Daisy({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[
        [-9, -15],
        [2, -23],
        [11, -13],
      ].map(([a, b]) => (
        <g key={`${a}-${b}`}>
          <path d={`M${a * 0.3} 0L${a} ${b}`} stroke="var(--rm-g3)" strokeWidth="2.5" />
          <g transform={`translate(${a} ${b})`} fill="#fffdf6">
            <circle cx="-3.5" r="3.2" />
            <circle cx="3.5" r="3.2" />
            <circle cy="-3.5" r="3.2" />
            <circle cy="3.5" r="3.2" />
            <circle r="2.4" fill="#fdbb2e" />
          </g>
        </g>
      ))}
    </g>
  )
}

function Bench({ x, y, s }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-58 0V-60M58 0V-60" stroke="var(--rm-wd2)" strokeWidth="9" strokeLinecap="round" />
      <rect x="-70" y="-66" width="140" height="11" rx="5" fill="var(--rm-wd)" />
      <rect x="-70" y="-50" width="140" height="11" rx="5" fill="var(--rm-wd)" />
      <path d="M-74 -32H66L76 -22H-66z" fill="var(--rm-wd)" />
      <path d="M-66 -22H76V-15H-66z" fill="var(--rm-wd2)" />
      <path d="M-60 -15V4M68 -15V4" stroke="var(--rm-wd2)" strokeWidth="8" strokeLinecap="round" />
    </g>
  )
}

export default function ReminderTree({
  active,
  isNight,
  unlock,
  writtenCount,
  notes,
  kinds,
  achievements,
  dailyNoteOn,
  dailyError,
  onToggleDaily,
  onWriteNote,
  onAddAchievement,
  onOpenNote,
  onOpenSoil,
  onOpenBasket,
  swingTrigger,
  hideBasket = false,
  hideHeader = false,
  sceneRef,
}) {
  const wrapRef = useRef(null)
  const svgRef = useRef(null)
  const noteRefs = useRef([])
  const physRef = useRef([])
  const grabRef = useRef(null)
  const overRef = useRef(null)
  const pmRef = useRef(null)
  const [size, setSize] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }))
  const guide = useGuide()
  const freezeNoteRef = useRef(false)
  freezeNoteRef.current = guide?.guideState?.active?.target === 'reminder-note'

  useEffect(() => {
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

  const treeNotes = unlock.treeOpen ? pickTreeNotes(notes, kinds) : []
  const kindMap = new Map(kinds.map((k) => [k.id, k]))

  // Kích thước thật của vùng nhìn để trời, đồi, hàng rào phủ kín 100% cả dưới sidebar.
  const VW = size.w
  const VH = size.h
  const isPhone = VW < 640
  const isTabletPortrait = VW >= 640 && VW < 1024 && VH > VW
  const isPortrait = isPhone || isTabletPortrait
  const sidebarW = VW >= 768 ? 256 : 0
  const contentW = Math.max(320, VW - sidebarW)
  const c = sidebarW + contentW / 2

  // Tính mặt đất G và tỉ lệ cây z sao cho:
  // - Đủ cả 12 tờ nằm trọn trong phần không bị sidebar che ở mọi cỡ màn hình (contentW / 940).
  // - Ngọn cây tròn đầy (đỉnh ở y = -578) luôn nằm dưới thanh tiêu đề & nút.
  // - iPad dọc nâng cây lên một chút và chừa chỗ phía dưới cho biển gỗ lớn hơn.
  const topSafe = isPhone ? 168 : 126
  const bottomSafe = isPhone ? 228 : isTabletPortrait ? 310 : 108
  const G = VH - bottomSafe
  const lift = isPhone ? 22 : isTabletPortrait ? 30 : 0
  const maxByHeight = Math.max(0.36, (G - lift - topSafe) / 578)
  const maxByWidth = Math.max(0.36, contentW / 940)
  const z = Math.min(maxByHeight, maxByWidth, isTabletPortrait ? 0.92 : 1.08)

  const X = (x) => c + x * z
  const Y = (y) => G - lift + y * z

  // Cập nhật dữ liệu vật lý con lắc cho các tờ giấy đang treo.
  useEffect(() => {
    physRef.current = treeNotes.map((note, i) => {
      const [x, y, len] = TREE_SLOTS[i]
      return { note, x: X(x), y: Y(y), len: len * z, z, th: 0, om: 0, i, k: 0.43 / (len + 62) }
    })
  }, [treeNotes.map((n) => n.id).join(','), VW, VH, unlock.treeOpen])

  useEffect(() => {
    if (swingTrigger > 0 && physRef.current[0]) physRef.current[0].om = 0.05
  }, [swingTrigger])

  // Một vòng requestAnimationFrame duy nhất cho đung đưa tờ giấy.
  useEffect(() => {
    if (!active || !unlock.treeOpen || isMotionReduced()) return undefined
    let rafId = 0
    let last = 0
    const step = (t) => {
      rafId = 0
      if (document.hidden || isMotionReduced()) return
      const wl = last ? Math.min(3, (t - last) / 16.7) : 1
      last = t
      physRef.current.forEach((o, idx) => {
        const el = noteRefs.current[idx]
        if (!el) return
        if (idx === 0 && freezeNoteRef.current) {
          o.th = 0
          o.om = 0
          el.setAttribute('transform', `translate(${o.x} ${o.y}) scale(${o.z}) rotate(0)`)
          return
        }
        if (grabRef.current?.idx !== idx) {
          const isOver = overRef.current === idx
          const calm = isOver ? 0.8 : 0.975
          o.om += (-o.k * o.th + (isOver ? 0 : 0.00012) * Math.sin(t * 0.0013 + o.i * 1.3)) * wl
          o.om *= calm ** wl
          o.th += o.om * wl
        }
        el.setAttribute('transform', `translate(${o.x} ${o.y}) scale(${o.z}) rotate(${(o.th * 57.3).toFixed(2)})`)
      })
      rafId = requestAnimationFrame(step)
    }
    const onVisibility = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
        last = 0
      } else if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(step)
      }
    }
    rafId = requestAnimationFrame(step)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [active, unlock.treeOpen, treeNotes.length, VW, VH])

  const toSvgPoint = (e) => {
    const svg = svgRef.current
    if (!svg) return [0, 0]
    const r = svg.getBoundingClientRect()
    const k = svg.viewBox.baseVal.width / Math.max(1, r.width)
    return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]
  }

  const findNearNoteIdx = (e) => {
    const [x, y] = toSvgPoint(e)
    const svg = svgRef.current
    if (!svg) return -1
    const k = svg.viewBox.baseVal.width / Math.max(1, svg.getBoundingClientRect().width)
    let best = -1
    let minD = 26 * k
    physRef.current.forEach((o, idx) => {
      const d = Math.hypot(x - o.x, Math.max(0, Math.abs(y - o.y - o.len - 34 * o.z) - 20 * o.z))
      if (d < minD) {
        minD = d
        best = idx
      }
    })
    return best
  }

  function onPointerDown(e) {
    if (!unlock.treeOpen || e.target.closest('.rm-tap')) return
    const direct = e.target.closest('[data-note-idx]')
    const idx = direct ? Number(direct.dataset.noteIdx) : findNearNoteIdx(e)
    if (idx >= 0 && physRef.current[idx]) {
      grabRef.current = { idx, x: e.clientX, y: e.clientY, mv: false }
      svgRef.current?.setPointerCapture?.(e.pointerId)
    }
  }

  function onPointerMove(e) {
    if (!unlock.treeOpen) return
    const [x, y] = toSvgPoint(e)
    if (grabRef.current) {
      if (Math.hypot(e.clientX - grabRef.current.x, e.clientY - grabRef.current.y) > 6) grabRef.current.mv = true
      if (grabRef.current.mv && !isMotionReduced()) {
        const o = physRef.current[grabRef.current.idx]
        if (o) {
          o.om = 0
          o.th = Math.max(-0.5, Math.min(0.5, -Math.atan2(x - o.x, Math.max(12, y - o.y))))
        }
      }
    } else if (e.pointerType === 'mouse') {
      const direct = e.target.closest?.('[data-note-idx]')
      const idx = direct ? Number(direct.dataset.noteIdx) : null
      if (idx !== null && idx !== overRef.current && physRef.current[idx]) {
        physRef.current[idx].om += x > (pmRef.current?.[0] ?? x) ? -0.006 : 0.006
      }
      overRef.current = idx
    }
    pmRef.current = [x, y]
  }

  function onPointerUp() {
    if (!grabRef.current) return
    const g = grabRef.current
    grabRef.current = null
    if (!g.mv && physRef.current[g.idx]) onOpenNote(physRef.current[g.idx].note)
  }

  const sunX = VW - (isPhone ? 76 : isTabletPortrait ? 96 : 138)
  const sunY = isPhone ? 235 : isTabletPortrait ? 248 : 134
  const fencePosts = []
  for (let x = -6; x < VW + 20; x += 48) {
    const y = G - 48 - Math.sin((x / VW) * 6) * 9
    fencePosts.push(`M${x} ${y}V${y - 31}l6 -7l6 7V${y}z`)
  }

  // Tỉ lệ ghế, biển, rổ luôn đi cùng z của cây và nằm trong phần không bị sidebar/menu dưới che.
  // Điện thoại và iPad dọc dùng bố cục riêng để biển gỗ không đè ghế và chữ trên biển to rõ.
  const benchX = isPortrait ? c - 300 * z : c - Math.min(390 * z, contentW * 0.37)
  const benchY = G + (isPortrait ? 58 : 34) * z
  const benchK = 1.38 * z
  const signX = isPortrait ? c - 130 * z : c - Math.min(220 * z, contentW * 0.21)
  const signY = G + (isPortrait ? 190 : 54) * z
  const signK = (isPortrait ? 1.2 : 0.84) * z
  const basX = isPortrait ? c + 270 * z : c + Math.min(340 * z, contentW * 0.33)
  const basY = G + (isPortrait ? 88 : 28) * z
  const basK = (isPortrait ? 1.25 : 1.04) * z

  // Vùng chạm (rm-hit) mỗi tấm biển trên điện thoại & iPad dọc cao tối thiểu 44px trên màn hình thật.
  // Tấm trên nới lên phía trên (đáy dừng ở +24), tấm dưới nới xuống phía dưới (đỉnh bắt đầu ở -24), không chồng nhau.
  const plankHitH = isPortrait ? Math.max(50, Math.ceil(44 / Math.max(0.2, signK)) + 4) : 50

  const renderPlank = (tab, y, rot, col, text, icon) => {
    const hitY = !isPortrait ? -25 : tab === 'n' ? 20 - plankHitH : -20
    return (
      <g
        className="rm-tap"
        data-guide={tab === 'n' ? 'reminder-sign' : undefined}
        data-plank={tab}
        tabIndex={0}
        role="button"
        aria-label={`Xuống lòng đất: ${text}`}
        transform={`translate(0 ${y}) rotate(${rot})`}
        onClick={() => onOpenSoil(tab)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpenSoil(tab)
          }
        }}
      >
        <path d="M-76 -20H56L78 0L56 20H-76L-65 0z" fill={col} />
        {!isPortrait && <g transform="translate(-46 0)">{icon}</g>}
        <text x={isPortrait ? -3 : 14} y={isPortrait ? 9 : 7} textAnchor="middle" fontSize={isPortrait ? 25 : 19} fontWeight="700" fill="#23211d">
          {text}
        </text>
        <rect className="rm-hit" x="-72" y={hitY} width="154" height={plankHitH} rx="10" fill="transparent" />
      </g>
    )
  }

  return (
    <div ref={wrapRef} className="relative h-full w-full overflow-hidden bg-(--rm-sky)">
      {/* Cảnh SVG phủ kín 100% khung màn hình (nằm cả dưới sidebar), có sceneRef để phóng vào rổ táo */}
      <div ref={sceneRef} className="absolute inset-0 size-full">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VW} ${VH}`}
          role="group"
          aria-label="Cây nhắc nhở"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => { grabRef.current = null }}
          className="block size-full touch-pan-y"
        >
          <circle cx={sunX} cy={sunY} r={isPhone ? 74 : 92} fill="var(--rm-ha)" />
          <circle cx={sunX} cy={sunY} r={isPhone ? 40 : 50} fill="var(--rm-sn)" />
          {isNight &&
            [
              [0.08, 0.14], [0.22, 0.09], [0.34, 0.2], [0.46, 0.12], [0.62, 0.08], [0.76, 0.18], [0.88, 0.09], [0.14, 0.32],
            ].map(([rx, ry], i) => (
              <circle key={i} cx={VW * rx} cy={VH * ry} r={1.6 + (i % 3) * 0.6} fill="#fbefc9" />
            ))}
          <g fill="var(--rm-cl)">
            <path transform={`translate(${sidebarW + contentW * 0.08} ${isPhone ? 236 : isTabletPortrait ? 260 : 185}) scale(${isPhone ? 0.85 : 0.95})`} d="M0 50h96a20 20 0 0 0 0-40 34 34 0 0 0-64-10 25 25 0 0 0-32 50z" />
            {!isPhone && <path transform={`translate(${VW - 170} ${isTabletPortrait ? 316 : 230}) scale(0.75)`} d="M0 50h96a20 20 0 0 0 0-40 34 34 0 0 0-64-10 25 25 0 0 0-32 50z" />}
          </g>

          <path d={`M0 ${G - 95}Q${VW * 0.22} ${G - 150} ${VW * 0.5} ${G - 88}T${VW} ${G - 120}V${VH}H0z`} fill="var(--rm-m1)" />
          <path d={`M0 ${G - 52}Q${VW * 0.3} ${G - 88} ${VW * 0.6} ${G - 50}T${VW} ${G - 66}V${VH}H0z`} fill="var(--rm-m2)" />
          <path d={fencePosts.join('')} fill="var(--rm-cl)" opacity="0.85" />
          <path d={`M0 ${G - 17}Q${VW * 0.5} ${G - 58} ${VW} ${G - 14}V${VH}H0z`} fill="var(--rm-g1)" />

          {!unlock.treeOpen ? (
            <>
              <ellipse cx={c} cy={G - 15} rx="88" ry="14" fill="var(--rm-t2)" />
              <g transform={`translate(${c} ${G - 20}) scale(2)`}>
                <path d="M0 0Q-4 -30 1 -58" fill="none" stroke="var(--rm-g3)" strokeWidth="5" strokeLinecap="round" />
                <path d="M0 -26C-22 -26 -29 -40 -30 -48C-12 -47 -2 -40 0 -26z" fill="var(--rm-c2)" />
                <path d="M0 -40C20 -40 27 -53 28 -61C11 -60 2 -53 0 -40z" fill="var(--rm-c2)" />
                <path d="M1 -56C-13 -60 -14 -76 -9 -84C4 -78 7 -68 1 -56z" fill="var(--rm-c2)" />
              </g>
              <g transform={`translate(${c + 150} ${G - 12})`}>
                <path d="M0 0V-62" stroke="var(--rm-wd2)" strokeWidth="10" />
                <rect x="-48" y="-100" width="96" height="48" rx="9" fill="var(--rm-wd)" />
                <path d="M-48 -62H48V-61Q48 -52 39 -52H-39Q-48 -52 -48 -61z" fill="var(--rm-wd2)" />
                <text y="-71" textAnchor="middle" fontSize="20" fontWeight="700" fill="#23211d">
                  {writtenCount ?? 0}/5 ngày
                </text>
              </g>
            </>
          ) : (
            <>
              {[[-300, -330, 95], [-165, -425, 108], [0, -462, 116], [165, -425, 108], [300, -330, 95]].map(([x, y, r], i) => (
                <circle key={i} cx={X(x)} cy={Y(y)} r={r * z} fill="var(--rm-b2)" />
              ))}
              <g transform={`translate(${c} ${G + 4}) scale(${z} ${(300 * z + lift) / 300})`}>
                <path d="M-10 -150Q-150 -170 -330 -250M10 -150Q150 -170 330 -250" fill="none" stroke="var(--rm-t2)" strokeWidth="22" strokeLinecap="round" />
                <path d="M-74 6C-40 -20 -42 -110 -34 -300H34C42 -110 40 -20 76 6z" fill="var(--rm-t2)" />
              </g>
              <g transform={`translate(${c} ${G - 84}) scale(${isPhone ? 1.45 : 1.6})`} fill="none" stroke="#fff1cf" strokeWidth="2.6" strokeLinecap="round">
                <path d="M-13 -4q4 4 8 0M5 -4q4 4 8 0M-6 4q6 6 12 0" />
              </g>
              {[[-378, -285, 76], [-215, -330, 104], [-60, -380, 114], [98, -378, 112], [238, -325, 103], [380, -282, 74]].map(([x, y, r], i) => (
                <circle key={i} cx={X(x)} cy={Y(y)} r={r * z} fill="var(--rm-c2)" />
              ))}

              {/* 6 tờ dưới tán */}
              {treeNotes.map((note, i) => {
                if (i < 6) return null
                const [x, y, len] = TREE_SLOTS[i]
                const kind = kindMap.get(note.kind_id) ?? kinds[0]
                return (
                  <g
                    key={note.id}
                    ref={(el) => { noteRefs.current[i] = el }}
                    data-note-idx={i}
                    data-guide={i === 0 ? 'reminder-note' : undefined}
                    className="rm-note"
                    tabIndex={0}
                    role="button"
                    aria-label={`Lời nhắc, loại ${kind?.name ?? ''}`}
                    transform={`translate(${X(x)} ${Y(y)}) scale(${z})`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        onOpenNote(note)
                      }
                    }}
                  >
                    <path d={`M0 0V${len + 9}`} stroke="var(--rm-wd)" strokeWidth="2.6" />
                    <g transform={`translate(0 ${len})`}>
                      <NoteArt color={kind?.color ?? '#FFE09A'} />
                    </g>
                    <rect className="rm-hit" x="-34" y={len - 8} width="68" height="82" rx="10" fill="transparent" />
                  </g>
                )
              })}

              {[[-288, -266, 64], [-130, -286, 82], [30, -290, 90], [182, -282, 80], [314, -262, 60]].map(([x, y, r], i) => (
                <circle key={i} cx={X(x)} cy={Y(y)} r={r * z} fill="var(--rm-d2)" />
              ))}

              {/* 6 tờ trên tán */}
              {treeNotes.map((note, i) => {
                if (i >= 6) return null
                const [x, y, len] = TREE_SLOTS[i]
                const kind = kindMap.get(note.kind_id) ?? kinds[0]
                return (
                  <g key={note.id}>
                    <g
                      ref={(el) => { noteRefs.current[i] = el }}
                      data-note-idx={i}
                      data-guide={i === 0 ? 'reminder-note' : undefined}
                      className="rm-note"
                      tabIndex={0}
                      role="button"
                      aria-label={`Lời nhắc, loại ${kind?.name ?? ''}`}
                      transform={`translate(${X(x)} ${Y(y)}) scale(${z})`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          onOpenNote(note)
                        }
                      }}
                    >
                      <path d={`M0 0V${len + 9}`} stroke="var(--rm-wd)" strokeWidth="2.6" />
                      <g transform={`translate(0 ${len})`}>
                        <NoteArt color={kind?.color ?? '#FFE09A'} />
                      </g>
                      <rect className="rm-hit" x="-34" y={len - 8} width="68" height="82" rx="10" fill="transparent" />
                    </g>
                    <g transform={`translate(${X(x)} ${Y(y)}) scale(${z})`} pointerEvents="none">
                      <path d="M0 3Q-10 -11 -24 -3Q-13 9 0 3zM0 3Q10 -11 24 -3Q13 9 0 3z" fill="#3f6826" />
                    </g>
                  </g>
                )
              })}
            </>
          )}

          <path d={`M0 ${G + 20}Q${VW * 0.28} ${G - 2} ${VW * 0.55} ${G + 19}T${VW} ${G + 12}V${VH}H0z`} fill="var(--rm-g2)" />

          {unlock.treeOpen && (
            <>
              <Bench x={benchX} y={benchY} s={benchK} />

              {/* Biển gỗ 2 tấm mũi tên có mái và chuột chũi */}
              <g transform={`translate(${signX} ${signY}) scale(${signK})`}>
                <ellipse cx="76" cy="2" rx="42" ry="13" fill="var(--rm-rt)" />
                <clipPath id="rm-mole-hole">
                  <path d="M20 -80H140V2Q118 15 76 15Q34 15 34 2z" />
                </clipPath>
                <g clipPath="url(#rm-mole-hole)">
                  <g>
                    <path d="M52 24V-10Q52 -34 76 -34Q100 -34 100 -10V24z" fill="#6b5a66" />
                    <ellipse cx="76" cy="-11" rx="14" ry="10" fill="#f3d3cc" />
                    <ellipse cx="76" cy="-16" rx="6" ry="4.5" fill="#d9745d" />
                    <circle cx="66" cy="-23" r="2" fill="#23211d" />
                    <circle cx="86" cy="-23" r="2" fill="#23211d" />
                  </g>
                </g>
                <path d="M35 3Q76 24 117 3Q112 17 76 17Q40 17 35 3z" fill="var(--rm-g2)" />
                <path d="M-7 6V-146H7V6z" fill="#74443a" />
                <path d="M-20 8Q-14 -6 -6 -8H6Q14 -6 20 8z" fill="var(--rm-g3)" />
                <path d="M-54 -130L0 -174L54 -130z" fill="#d9745d" />
                {renderPlank('n', -104, -4, '#fdbb2e', 'Lời nhắc', <><path d="M-9 -11H9V6L4 11H-9z" fill="#fffdf6" /><circle cy="-6" r="2" fill="#74443a" /></>)}
                {renderPlank('a', -54, 4, '#f0957f', 'Thành tựu', <g transform="translate(-4 -14) scale(0.36)"><AppleArt /></g>)}
                <path d="M-6 0Q-20 -20 -4 -30" fill="none" stroke="#3f6826" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M-14 -20q-14 -2 -15 -13q13 0 15 13z" fill="#3f6826" />
              </g>

              {/* Rổ táo thành tựu */}
              <g
                id="rm-bas"
                data-x={basX}
                data-y={basY}
                data-k={basK}
                className="rm-tap"
                data-guide="reminder-basket"
                tabIndex={0}
                role="button"
                aria-label="Rổ táo thành tựu"
                style={hideBasket ? { visibility: 'hidden' } : undefined}
                transform={`translate(${basX} ${basY}) scale(${basK})`}
                onClick={onOpenBasket}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onOpenBasket()
                  }
                }}
              >
                <path d="M-38 -58Q0 -150 38 -58" fill="none" stroke="var(--rm-wd2)" strokeWidth="6" />
                {unlock.basketOpen &&
                  PEEK.slice(0, Math.min(3, achievements.length)).map(([a, b], i) => (
                    <g key={i} transform={`translate(${a} ${b}) scale(0.62)`}>
                      <AppleArt />
                    </g>
                  ))}
                <path d="M-46 -58H46L38 2H-38z" fill="var(--rm-wd)" />
                <path d="M-43 -40H43M-41 -25H41M-39 -10H39" stroke="var(--rm-wd2)" strokeWidth="3" />
                <rect x="-50" y="-64" width="100" height="11" rx="5.5" fill="var(--rm-wd2)" />
                {!unlock.basketOpen && (
                  <>
                    <rect x="-32" y="-43" width="64" height="22" rx="7" fill="#fff6dd" />
                    <text y="-27.5" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#23211d">
                      {unlock.streakDisplay}/7 ngày
                    </text>
                  </>
                )}
                <rect className="rm-hit" x="-56" y="-108" width="112" height="116" rx="12" fill="transparent" />
              </g>
            </>
          )}

          {isPortrait ? (
            <>
              <Grass x={isPhone ? 22 : sidebarW + 24} y={G + 46} s={0.95} />
              <Grass x={VW - 28} y={G + 54} s={1.0} />
              <Shroom x={basX - 54 * basK} y={basY + 6} s={0.42} />
              <Daisy x={basX + 52 * basK} y={basY + 8} s={0.46} />
              <Daisy x={isPhone ? 38 : sidebarW + 46} y={G + 122} s={0.9} />
              <Shroom x={VW - 34} y={G + 148} s={0.9} />
              <Grass x={c + 6} y={G + 48} s={0.8} />
            </>
          ) : (
            <>
              <Grass x={sidebarW + contentW * 0.06} y={G + 46} s={1.05} />
              <Daisy x={c - 120 * z} y={G + 60} />
              <Grass x={c - 75 * z} y={G + 42} />
              <Grass x={c + 120 * z} y={G + 38} s={1.05} />
              <Daisy x={c + 210 * z} y={G + 56} s={1.05} />
              <Shroom x={basX - 66 * basK} y={basY + 6} s={0.46 * z} />
              <Daisy x={basX + 64 * basK} y={basY + 8} s={0.5 * z} />
              <Grass x={basX + 54 * basK} y={basY - 4} s={0.42 * z} />
              <Grass x={basX - 78 * basK} y={basY + 8} s={0.36 * z} />
              <Grass x={VW - 36} y={G + 42} s={1.05} />
              <Grass x={c + 16} y={G + 66} s={0.9} />
            </>
          )}
        </svg>
      </div>

      {/* Thanh tiêu đề và nút trên trời (đặt nổi trên SVG, chừa sidebar, ẩn khi đang ở trong rổ) */}
      {!hideHeader && (
      <div className="pointer-events-none relative z-10 flex flex-wrap items-start justify-between gap-3 px-4.5 pt-[calc(16px+env(safe-area-inset-top))] md:pr-7 md:pl-[calc(284px+var(--safe-left))] md:pt-5">
        <div>
          <h1 className="text-[26px] leading-[1.2] font-bold text-(--rm-hd) md:text-[30px]">Cây nhắc nhở</h1>
          {unlock.treeOpen && (
            <div className="pointer-events-auto mt-2.5 flex flex-wrap gap-2.5">
              <Button kind="main" data-guide="reminder-add" onClick={onWriteNote}>
                Viết lời nhắc
              </Button>
              <button
                type="button"
                disabled={!unlock.basketOpen}
                onClick={onAddAchievement}
                className="press-soft min-h-11 rounded-full bg-[#f0957f] px-5 font-semibold text-[#23211d] disabled:cursor-default disabled:bg-[#d8cfb4] disabled:text-[#6b675f]"
              >
                Ghi thành tựu
              </button>
            </div>
          )}
        </div>

        {!unlock.loading && !unlock.treeOpen && (
          <div className="pointer-events-auto w-full max-w-[330px] rounded-[20px] bg-card p-3.5 text-sm text-ink">
            <b className="block">Viết thêm {unlock.daysRemaining} ngày nữa để cây lớn</b>
            <p className="mt-0.5 text-ink-soft">Đủ 5 ngày viết là mở, không cần liên tiếp.</p>
            <div className="mt-2 h-2.25 overflow-hidden rounded-[5px] bg-[#ece4d2]">
              <div className="h-full rounded-[5px] bg-brand" style={{ width: `${Math.min(100, (writtenCount / 5) * 100)}%` }} />
            </div>
          </div>
        )}

        {!unlock.loading && unlock.treeOpen && !unlock.dailyOpen && (
          <div className="pointer-events-auto w-full max-w-[330px] rounded-[20px] bg-card p-3.5 text-sm text-ink">
            <b className="block">Viết đủ 5 lời nhắc để mở khóa. Bạn có {notes.length}/5.</b>
            <p className="mt-0.5 text-ink-soft">Lần đầu mở web mỗi ngày sẽ hiện ngẫu nhiên một lời.</p>
            <div className="mt-2 h-2.25 overflow-hidden rounded-[5px] bg-[#ece4d2]">
              <div className="h-full rounded-[5px] bg-brand" style={{ width: `${Math.min(100, (notes.length / 5) * 100)}%` }} />
            </div>
          </div>
        )}

        {!unlock.loading && unlock.treeOpen && unlock.dailyOpen && (
          <div className="pointer-events-auto flex flex-col items-end gap-1.5">
            <button
              type="button"
              role="switch"
              aria-checked={dailyNoteOn}
              data-guide="reminder-daily-toggle"
              onClick={onToggleDaily}
              className="rm-switch flex min-h-12 items-center gap-3 rounded-full bg-card pr-2.5 pl-5 text-[15px] font-semibold text-ink"
            >
              Lời nhắc mỗi ngày
              <i aria-hidden="true" />
            </button>
            {dailyError && (
              <p role="alert" className="rounded-xl bg-card px-3 py-1.5 text-xs font-medium text-error">
                {dailyError}
              </p>
            )}
          </div>
        )}
      </div>
      )}
    </div>
  )
}
