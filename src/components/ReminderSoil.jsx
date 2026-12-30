// Cảnh dưới lòng đất của trang Cây nhắc nhở (mục 2.29):
// rễ cây, 3 lớp đất phủ kín 100% khung nhìn, sỏi, sinh vật có chuyển động nhẹ + tương tác khi chạm,
// và bảng danh sách Lời nhắc / Thành tựu ở giữa.
import { useEffect, useRef, useState } from 'react'
import { formatFullDay, toDay } from '../lib/dates.js'
import { isMotionReduced } from '../lib/scenePlay.js'
import { AppleArt } from './ReminderTree.jsx'

function RootLimb(x0, y0, cx, cy, x1, y1, w0, w1) {
  const L = []
  const R = []
  for (let i = 0; i <= 16; i++) {
    const t = i / 16
    const u = 1 - t
    const x = u * u * x0 + 2 * u * t * cx + t * t * x1
    const y = u * u * y0 + 2 * u * t * cy + t * t * y1
    const dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx)
    const dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy)
    const m = Math.hypot(dx, dy) || 1
    const w = (w0 + (w1 - w0) * t) / 2
    L.push(`${(x - (dy / m) * w).toFixed(1)} ${(y + (dx / m) * w).toFixed(1)}`)
    R.unshift(`${(x + (dy / m) * w).toFixed(1)} ${(y - (dx / m) * w).toFixed(1)}`)
  }
  return `M${L.join('L')}L${R.join('L')}Z`
}

function SoilCritters({ w, h, ph }) {
  const [playing, setPlaying] = useState({})
  const timersRef = useRef({})

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      Object.values(timers).forEach(clearTimeout)
    }
  }, [])

  function trigger(id, duration = 1800) {
    if (isMotionReduced()) return
    clearTimeout(timersRef.current[id])
    setPlaying((old) => ({ ...old, [id]: false }))
    requestAnimationFrame(() => {
      setPlaying((old) => ({ ...old, [id]: true }))
      timersRef.current[id] = setTimeout(() => {
        setPlaying((old) => ({ ...old, [id]: false }))
      }, duration)
    })
  }

  // Trên desktop/iPad có sidebar rộng ~256px bên trái; căn rễ cây theo tâm vùng nội dung.
  const sidebarW = ph ? 0 : w >= 768 ? 256 : 0
  const contentW = Math.max(320, w - sidebarW)
  const c = sidebarW + contentW / 2
  const k = ph ? 0.62 : 1
  const boardW = Math.min(820, Math.max(300, contentW - 48))
  const sideGap = Math.max(46, (contentW - boardW) / 4)
  const leftMarginX = sidebarW + sideGap
  const rightMarginX = w - sideGap
  const hasWideSides = !ph && contentW - boardW >= 110

  const wave = (y, a, q) => {
    let d = `M0 ${h}V${y}`
    for (let x = 0; x <= w + 24; x += 24) d += `L${x} ${y + Math.sin((x / w) * 7 + q) * a}`
    return `${d}L${w + 24} ${h}Z`
  }
  const stone = (x, y, s, fill = 'var(--rm-sto)') => (
    <path transform={`translate(${x} ${y}) scale(${s})`} d="M-22 8Q-26 -8 -10 -14Q6 -19 19 -9Q29 2 20 11Q0 17 -22 8z" fill={fill} />
  )
  const eye = (
    <>
      <circle cx="-5" r="2" fill="#23211d" />
      <circle cx="5" r="2" fill="#23211d" />
      <path d="M-4 5q4 4 8 0" fill="none" stroke="#23211d" strokeWidth="2" strokeLinecap="round" />
    </>
  )
  const ant = (x, y) => (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-7 5l-3 7M0 5v7M7 5l3 7M13 -5l5 -7" stroke="#23211d" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="-10" r="6" fill="#23211d" />
      <circle r="4.5" fill="#23211d" />
      <circle cx="10" cy="-1" r="5" fill="#23211d" />
    </g>
  )
  const worm = (x, y, s, id) => (
    <g
      transform={`translate(${x} ${y}) scale(${s})`}
      className={`rm-critter ${playing[id] ? 'is-playing' : ''}`}
      onClick={() => trigger(id, 1850)}
    >
      <clipPath id={`rm-wc-${id}`}>
        <rect x="-50" y="-92" width="100" height="92" />
      </clipPath>
      <ellipse cy="0" rx="30" ry="9" fill="var(--rm-rt)" />
      <g clipPath={`url(#rm-wc-${id})`}>
        <g className="rm-critter-inner rm-idle-worm">
          <path d="M0 30V-34Q0 -62 24 -56" fill="none" stroke="#f0957f" strokeWidth="24" strokeLinecap="round" />
          <path d="M-12 -14H12M-12 0H12" stroke="#d9745d" strokeWidth="3" />
          <g transform="translate(22 -57)">{eye}</g>
        </g>
      </g>
    </g>
  )

  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full">
      <rect width={w} height={h} fill="var(--rm-s1)" />
      <path d={wave(h * 0.34, 16, 1)} fill="var(--rm-s2)" />
      <path d={wave(h * 0.68, 18, 3)} fill="var(--rm-s3)" />
      <path
        d={`M0 0H${w}V16Q${w * 0.94} 34 ${w * 0.88} 18T${w * 0.76} 20T${w * 0.62} 18T${w * 0.5} 22T${w * 0.36} 18T${w * 0.22} 21T${w * 0.1} 18T0 20z`}
        fill="var(--rm-g2)"
      />
      <path d={RootLimb(c - 26 * k, 0, c - 70 * k, 90 * k, c - (ph ? w * 0.46 : 470), ph ? 128 : 150, 46 * k, 8)} fill="var(--rm-t2)" />
      <path d={RootLimb(c + 26 * k, 0, c + 70 * k, 90 * k, c + (ph ? w * 0.46 : 480), ph ? 124 : 160, 46 * k, 8)} fill="var(--rm-t2)" />
      <path d={RootLimb(c, 0, c - 14, 70, c - 30 * k, ph ? 150 : 170, 54 * k, 18)} fill="var(--rm-t2)" />
      <path d={RootLimb(c + 8, 0, c + 60 * k, 70, c + 130 * k, ph ? 150 : 170, 34 * k, 12)} fill="var(--rm-t2)" />
      <path d={RootLimb(c - 8, 0, c - 70 * k, 60, c - 170 * k, ph ? 150 : 170, 34 * k, 12)} fill="var(--rm-t2)" />

      {ph ? (
        <>
          {stone(w - 54, 70, 0.8)}
          {stone(w - 26, 84, 0.5, '#b8b09c')}
          <g className={`rm-critter ${playing.ants ? 'is-playing' : ''}`} onClick={() => trigger('ants', 1650)}>
            <g className="rm-critter-inner rm-idle-ants">
              {ant(w * 0.34, 122)}
              {ant(w * 0.34 + 30, 120)}
            </g>
          </g>
          {worm(w - 40, 130, 0.55, 'worm-ph')}
          {stone(12, h * 0.45, 0.7)}
          {stone(w - 6, h * 0.62, 0.8)}
          {stone(8, h * 0.86, 0.8, '#b8b09c')}
        </>
      ) : (
        <>
          {stone(leftMarginX - 6, h * 0.31, 1.05)}
          {stone(leftMarginX + 38, h * 0.34, 0.58, '#b8b09c')}
          {worm(leftMarginX - 2, h * 0.54, 0.94, 'worm')}
          <g
            transform={`translate(${leftMarginX + 18} ${h * 0.72}) scale(0.88)`}
            className={`rm-critter ${playing.bug ? 'is-playing' : ''}`}
            onClick={() => trigger('bug', 1450)}
          >
            <g className="rm-critter-inner rm-idle-bug">
              <path d="M-20 6l-9 7M-22 -4l-10 -2M20 6l9 7M22 -4l10 -2M-14 12l-5 9M14 12l5 9" stroke="#23211d" strokeWidth="3" strokeLinecap="round" />
              <circle cy="-17" r="11" fill="#23211d" />
              <ellipse rx="22" ry="20" fill="#d9745d" />
              <path d="M0 -20V20" stroke="#23211d" strokeWidth="2.5" />
              <circle cx="-10" cy="-5" r="4" fill="#23211d" />
              <circle cx="10" cy="-5" r="4" fill="#23211d" />
              <circle cx="-9" cy="8" r="3.5" fill="#23211d" />
              <circle cx="9" cy="8" r="3.5" fill="#23211d" />
              <circle cx="-4" cy="-20" r="2.2" fill="#fff" />
              <circle cx="4" cy="-20" r="2.2" fill="#fff" />
            </g>
          </g>
          {stone(leftMarginX - 18, h * 0.88, 1.2, '#b8b09c')}
          {stone(leftMarginX + 34, h * 0.9, 0.65)}
          {hasWideSides && (
            <>
              <g
                transform={`translate(${rightMarginX} ${h * 0.31}) scale(1.05)`}
                className={`rm-critter ${playing.fossil ? 'is-playing' : ''}`}
                onClick={() => trigger('fossil', 1250)}
              >
                <g className="rm-critter-inner rm-idle-fossil">
                  <circle r="24" fill="var(--rm-sto)" />
                  <path d="M0 0a5 5 0 0 1 9 3a11 11 0 0 1 -20 1a16 16 0 0 1 29 -8" fill="none" stroke="var(--rm-s3)" strokeWidth="4" strokeLinecap="round" />
                </g>
              </g>
              <g
                transform={`translate(${rightMarginX - 4} ${h * 0.58})`}
                className={`rm-critter ${playing.bulb ? 'is-playing' : ''}`}
                onClick={() => trigger('bulb', 1350)}
              >
                <g className="rm-critter-inner rm-idle-bulb">
                  <path d="M0 -26Q-2 -44 -10 -52M0 -26Q3 -46 11 -50" fill="none" stroke="#9fbe5a" strokeWidth="5" strokeLinecap="round" />
                  <path d="M0 -30C-22 -18 -26 12 0 16C26 12 22 -18 0 -30z" fill="#e3daff" />
                  <path d="M-6 16l-4 12M0 16v14M6 16l4 12" stroke="#fff1cf" strokeWidth="2.5" strokeLinecap="round" />
                  <g transform="translate(0 -3)">{eye}</g>
                </g>
              </g>
              <g
                transform={`translate(${rightMarginX} ${h - 58}) scale(1.0)`}
                className={`rm-critter ${playing.mole ? 'is-playing' : ''}`}
                onClick={() => trigger('mole', 1950)}
              >
                <clipPath id="rm-mole-clip">
                  <rect x="-60" y="-94" width="120" height="98" />
                </clipPath>
                <ellipse rx="50" ry="13" fill="var(--rm-rt)" />
                <g clipPath="url(#rm-mole-clip)">
                  <g className="rm-critter-inner rm-idle-mole">
                    <path d="M-34 10V-30Q-34 -66 0 -66Q34 -66 34 -30V10z" fill="#6b5a66" />
                    <ellipse cy="-34" rx="20" ry="15" fill="#f3d3cc" />
                    <ellipse cy="-41" rx="8" ry="6" fill="#d9745d" />
                    <circle cx="-14" cy="-52" r="2.6" fill="#23211d" />
                    <circle cx="14" cy="-52" r="2.6" fill="#23211d" />
                    <path d="M-6 -29q6 5 12 0" fill="none" stroke="#23211d" strokeWidth="2.2" strokeLinecap="round" />
                    <ellipse cx="-32" cy="-4" rx="11" ry="9" fill="#f3d3cc" />
                    <ellipse cx="32" cy="-4" rx="11" ry="9" fill="#f3d3cc" />
                  </g>
                </g>
              </g>
            </>
          )}
          <g className={`rm-critter ${playing.ants ? 'is-playing' : ''}`} onClick={() => trigger('ants', 1650)}>
            <g className="rm-critter-inner rm-idle-ants">
              {ant(c + 160, 74)}
              {ant(c + 196, 72)}
              {ant(c + 232, 74)}
              <path d={`M${c + 228} 60l12 -9l9 8z`} fill="#9fbe5a" />
            </g>
          </g>
        </>
      )}
    </svg>
  )
}

export default function ReminderSoil({
  tab,
  onTabChange,
  onGoUp,
  notes,
  kinds,
  achievements,
  basketOpen,
  streakDisplay,
  onOpenNote,
  onOpenAchievement,
  onEditKinds,
}) {
  const [selectedKinds, setSelectedKinds] = useState(() => new Set())
  const hostRef = useRef(null)
  const [size, setSize] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }))

  useEffect(() => {
    const el = hostRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const update = () => {
      const rect = el.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        setSize({ w: Math.round(rect.width), h: Math.round(rect.height) })
      }
    }
    update()
    const obs = new ResizeObserver(update)
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const isPhone = size.w < 640
  const kindMap = new Map(kinds.map((k) => [k.id, k]))

  function toggleKind(id) {
    setSelectedKinds((old) => {
      const next = new Set(old)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const filteredNotes = selectedKinds.size === 0 ? notes : notes.filter((n) => selectedKinds.has(n.kind_id))

  return (
    <div ref={hostRef} className="relative h-full overflow-hidden bg-(--rm-s3) md:pl-[calc(256px+var(--safe-left))]">
      <SoilCritters w={size.w} h={size.h} ph={isPhone} />

      <button
        type="button"
        onClick={onGoUp}
        className="press-soft absolute top-[calc(24px+env(safe-area-inset-top))] left-4.5 z-10 flex min-h-12 items-center gap-2 rounded-xl bg-(--rm-wd) px-4.5 text-[15px] font-bold text-[#23211d] md:left-[calc(276px+var(--safe-left))]"
      >
        <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true">
          <path d="M9 18V3M3 9l6-6 6 6" fill="none" stroke="#23211d" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Lên mặt đất
      </button>

      {/* Bảng ở giữa lòng đất */}
      <div className="absolute inset-x-4 top-[calc(88px+env(safe-area-inset-top))] bottom-[calc(92px+env(safe-area-inset-bottom))] z-10 mx-auto flex max-w-[820px] flex-col rounded-[40px] border-[12px] border-(--rm-rt) bg-card px-5 pt-4 text-ink md:inset-x-auto md:top-24 md:bottom-7 md:left-[calc(50%+128px)] md:w-[min(820px,calc(100%-304px))] md:-translate-x-1/2">
        <div role="group" aria-label="Lời nhắc hoặc thành tựu" className="mb-2 inline-flex gap-1 self-start rounded-[28px] bg-selected p-1">
          {[
            ['n', 'Lời nhắc'],
            ['a', 'Thành tựu'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={tab === id}
              onClick={() => onTabChange(id)}
              className={`min-h-11 rounded-[23px] px-5 font-semibold ${tab === id ? 'bg-brand text-on-brand' : 'text-ink'}`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'n' && notes.length > 0 && (
          <div role="group" aria-label="Lọc theo loại" className="mb-2.5 flex flex-wrap items-center gap-2">
            {kinds.map((k) => {
              const count = notes.filter((n) => n.kind_id === k.id).length
              const active = selectedKinds.has(k.id)
              return (
                <button
                  key={k.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleKind(k.id)}
                  className={`flex min-h-11 items-center gap-2 rounded-xl border-[1.5px] px-3 text-sm font-semibold ${
                    active ? 'border-ink ring-1 ring-ink' : 'border-line'
                  }`}
                >
                  <i aria-hidden="true" className="h-5.5 w-4.5 rounded-[2px_2px_6px_2px]" style={{ background: k.color }} />
                  {k.name}
                  <small className="text-[13px] font-medium text-ink-soft">{count}</small>
                </button>
              )
            })}
            {selectedKinds.size > 0 && (
              <button type="button" onClick={() => setSelectedKinds(new Set())} className="min-h-11 px-1.5 text-sm font-semibold underline">
                Bỏ lọc
              </button>
            )}
            <button type="button" onClick={onEditKinds} className="min-h-11 px-1.5 text-sm font-semibold underline">
              Sửa các loại
            </button>
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto pb-3">
          {tab === 'n' ? (
            filteredNotes.length > 0 ? (
              filteredNotes.map((note) => {
                const kind = kindMap.get(note.kind_id) ?? kinds[0]
                return (
                  <div key={note.id} className="grid grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-3 border-t border-line py-2.5 text-[15px]">
                    <i aria-hidden="true" className="h-8 w-6.5 justify-self-center rounded-[2px_2px_9px_2px]" style={{ background: kind?.color ?? '#FFE09A' }} />
                    <div className="min-w-0 wrap-anywhere">
                      {note.content}
                      <small className="block text-[13px] text-ink-soft">
                        {kind?.name}, {formatFullDay(toDay(new Date(note.created_at)))}
                      </small>
                    </div>
                    <button type="button" onClick={() => onOpenNote(note)} className="min-h-11 px-1.5 text-sm font-semibold underline">
                      Xem
                    </button>
                  </div>
                )
              })
            ) : (
              <p className="py-4 text-ink-soft">
                {notes.length > 0
                  ? 'Chưa có lời nhắc nào thuộc loại này.'
                  : 'Chưa có lời nhắc nào. Viết một câu bạn muốn nghe vào ngày mệt.'}
              </p>
            )
          ) : !basketOpen ? (
            <p className="py-4 text-ink-soft">
              Viết liên tiếp 7 ngày để mở rổ táo thành tựu. Bạn đang có {streakDisplay} ngày.
            </p>
          ) : achievements.length > 0 ? (
            achievements.map((item) => (
              <div key={item.id} className="grid grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-3 border-t border-line py-2.5 text-[15px]">
                <svg viewBox="-32 -10 64 74" className="w-8" aria-hidden="true">
                  <path d="M0 0V15" stroke="#74443a" strokeWidth="4" strokeLinecap="round" />
                  <path d="M1 4Q11 -9 24 -2Q14 11 1 4z" fill="#3f6826" />
                  <AppleArt />
                </svg>
                <div className="min-w-0 wrap-anywhere">
                  {item.title}
                  <small className="block text-[13px] text-ink-soft">{formatFullDay(item.happened_on)}</small>
                </div>
                <button type="button" onClick={() => onOpenAchievement(item)} className="min-h-11 px-1.5 text-sm font-semibold underline">
                  Xem
                </button>
              </div>
            ))
          ) : (
            <p className="py-4 text-ink-soft">Chưa có thành tựu nào. Chuyện nhỏ cũng tính.</p>
          )}
        </div>
      </div>
    </div>
  )
}
