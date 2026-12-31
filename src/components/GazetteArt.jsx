// Hình minh họa SVG và thẻ chậu gốm mở Báo vườn "Vườn tâm trí" (Mẫu 2C) đặt ở trang Câu hỏi mỗi ngày.
import { useId } from 'react'
import { formatShortDay } from '../lib/dates.js'
import { getFeaturedArticle } from '../lib/gazetteData.js'
import Button from './Button.jsx'

export function ArticleArt({ kind, large = false }) {
  const sizeClass = large ? 'h-32 w-52' : 'h-13 w-19'
  if (kind === 'notes') {
    return (
      <svg viewBox="0 0 120 68" aria-hidden="true" className={sizeClass}>
        <rect x="20" y="10" width="80" height="48" rx="10" fill="#fffdf6" stroke="#23211d" strokeOpacity="0.14" strokeWidth="2" />
        <path d="M32 26h50M32 36h38M32 46h26" stroke="#7fae45" strokeWidth="4" strokeLinecap="round" />
        <circle cx="90" cy="44" r="11" fill="#f59b42" />
      </svg>
    )
  }
  if (kind === 'clock') {
    return (
      <svg viewBox="0 0 120 68" aria-hidden="true" className={sizeClass}>
        <circle cx="60" cy="34" r="24" fill="#fffdf6" />
        <path d="M60 18v16l11 7" fill="none" stroke="#23211d" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="92" cy="18" r="7" fill="#fdbb2e" />
      </svg>
    )
  }
  if (kind === 'letter') {
    return (
      <svg viewBox="0 0 120 68" aria-hidden="true" className={sizeClass}>
        <rect x="22" y="14" width="76" height="44" rx="9" fill="#fffdf6" />
        <path d="M22 20l38 22 38-22" fill="none" stroke="#d9745d" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="60" cy="38" r="8" fill="#74443a" />
      </svg>
    )
  }
  if (kind === 'tea') {
    return (
      <svg viewBox="0 0 120 68" aria-hidden="true" className={sizeClass}>
        <path d="M48 14c-3 4 3 6 0 10M60 12c-3 4 3 6 0 10M72 14c-3 4 3 6 0 10" fill="none" stroke="#74443a" strokeOpacity="0.55" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M36 28h44v14c0 10-8 17-22 17s-22-7-22-17V28z" fill="#fffdf6" stroke="#74443a" strokeWidth="2.4" />
        <path d="M80 34h7a6 6 0 0 1 0 12h-7" fill="none" stroke="#74443a" strokeWidth="2.6" />
      </svg>
    )
  }
  if (kind === 'leaf') {
    return (
      <svg viewBox="0 0 120 68" aria-hidden="true" className={sizeClass}>
        <path d="M30 50C34 22 62 12 90 16c-4 28-24 44-52 38" fill="#7fae45" />
        <path d="M30 50C48 38 66 28 84 20" fill="none" stroke="#2f5219" strokeWidth="3" strokeLinecap="round" />
        <circle cx="34" cy="22" r="6" fill="#fdbb2e" />
      </svg>
    )
  }
  if (kind === 'mirror') {
    return (
      <svg viewBox="0 0 120 68" aria-hidden="true" className={sizeClass}>
        <ellipse cx="60" cy="34" rx="22" ry="26" fill="#fffdf6" stroke="#74443a" strokeWidth="2.4" />
        <path d="M49 24l18-10M47 35l24-13" stroke="#c9ddf5" strokeWidth="3" strokeLinecap="round" />
        <circle cx="92" cy="46" r="7" fill="#f3b8c6" />
      </svg>
    )
  }
  if (kind === 'stars') {
    return (
      <svg viewBox="0 0 120 68" aria-hidden="true" className={sizeClass}>
        <circle cx="56" cy="35" r="21" fill="#26364d" />
        <circle cx="64" cy="30" r="17" fill="#fffdf6" />
        <circle cx="34" cy="20" r="4" fill="#fdbb2e" />
        <circle cx="88" cy="24" r="5" fill="#fdbb2e" />
        <circle cx="84" cy="48" r="3.5" fill="#f0957f" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 210 135" aria-hidden="true" className={sizeClass}>
      <circle cx="78" cy="68" r="42" fill="#fdbb2e" />
      <circle cx="132" cy="62" r="34" fill="#8fb6ea" opacity="0.94" />
      <circle cx="108" cy="92" r="24" fill="#f3b8c6" />
      <circle cx="68" cy="62" r="2.6" fill="#23211d" />
      <circle cx="84" cy="62" r="2.6" fill="#23211d" />
      <path d="M68 73c4 4 12 4 16 0" fill="none" stroke="#23211d" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="164" cy="30" r="7" fill="#7fae45" />
      <circle cx="38" cy="36" r="5" fill="#f0957f" />
    </svg>
  )
}

// Thẻ Báo vườn Mẫu 2C đặt dưới bông hoa ở trang Câu hỏi mỗi ngày:
// Chậu gốm 2 màu đất nung–kem bo cong mềm đặt trên tấm lót đan mây + tờ báo mở hé có dấu mộc.
export function GazetteScrollButton({ today, onOpen }) {
  const clipId = useId()
  const featured = getFeaturedArticle(today)
  const stampLabel = today ? `SỐ ${formatShortDay(today)}` : 'SỐ HÔM NAY'

  return (
    <div className="group relative">
      {/* Chậu gốm bo tròn mềm mại đặt trên tấm lót đan mây (chỉ hiện từ lg nơi có bông hoa phía trên). */}
      <div className="pointer-events-none relative z-10 -mb-5.5 hidden justify-center lg:flex" aria-hidden="true">
        <svg width="150" height="68" viewBox="0 0 150 68">
          <ellipse cx="75" cy="58" rx="60" ry="9" fill="var(--gazette-mat)" />
          <ellipse
            cx="75"
            cy="58"
            rx="48"
            ry="6"
            fill="none"
            stroke="var(--gazette-mat-line)"
            strokeWidth="1.6"
            strokeDasharray="5 4"
          />
          <ellipse cx="75" cy="14" rx="34" ry="6.5" fill="var(--gazette-soil)" />
          <path d="M54 13 Q49 4 43 8 Q49 13 53 15 Z" fill="#7fae45" />
          <defs>
            <clipPath id={clipId}>
              <path d="M39 18 C36 37 44 57 75 57 C106 57 114 37 111 18 Z" />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clipId})`}>
            <rect x="34" y="16" width="82" height="44" fill="var(--gazette-pot)" />
            <path
              d="M34 37 Q54 32 75 37 Q96 42 116 37 L116 62 L34 62 Z"
              fill="var(--gazette-pot-glaze)"
            />
            <circle cx="56" cy="46" r="2" fill="var(--gazette-pot)" opacity="0.6" />
            <circle cx="75" cy="48" r="2" fill="var(--gazette-pot)" opacity="0.6" />
            <circle cx="94" cy="46" r="2" fill="var(--gazette-pot)" opacity="0.6" />
          </g>
          <rect x="32" y="10" width="86" height="11" rx="5.5" fill="var(--gazette-pot-rim)" />
        </svg>
      </div>

      <section className="relative z-0 flex flex-col gap-3 rounded-[28px] bg-card p-5 lg:pt-7.5">
        <div className="flex flex-col gap-2 rounded-[20px] bg-field px-4 py-3.5 text-left">
          <div className="flex items-center justify-between gap-2 border-b-2 border-double border-line pb-1.5">
            <strong className="text-[15px] tracking-tight">Vườn tâm trí</strong>
            <span className="-rotate-4 rounded-full border-[1.5px] border-(--gazette-badge) px-2 py-0.5 text-[10.5px] font-bold text-(--gazette-badge)">
              {stampLabel}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <svg
              width="72"
              height="58"
              viewBox="0 0 148 106"
              aria-hidden="true"
              className="shrink-0 transition-transform duration-200 group-hover:rotate-3"
            >
              <g transform="rotate(-10 74 52)">
                <rect x="20" y="26" width="106" height="52" rx="15" fill="#fffdf6" stroke="#cfc5ae" strokeWidth="2" />
                <ellipse cx="28" cy="52" rx="11" ry="26" fill="#efe7d3" />
                <ellipse cx="28" cy="52" rx="5.5" ry="16" fill="#cfc5ae" />
                <path
                  d="M46 40h18M86 40h24M46 52h16M86 52h22M46 64h14M86 64h16"
                  stroke="#cfc5ae"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <rect x="68" y="25" width="13" height="54" fill="#f0957f" />
                <path
                  d="M74.5 46 C59 33 55 48 69.5 51 C55 54 59 69 74.5 56 C90 69 94 54 79.5 51 C94 48 90 33 74.5 46 Z"
                  fill="#d9745d"
                />
                <circle cx="74.5" cy="51" r="5.2" fill="#f0957f" />
              </g>
            </svg>
            <div className="min-w-0">
              <p className="line-clamp-2 text-[13.5px] leading-[1.4] font-semibold">{featured.title}</p>
              <span className="mt-0.5 block text-xs text-ink-soft">
                {featured.catLabel} · {featured.time}
              </span>
            </div>
          </div>
        </div>
        <Button kind="main" onClick={onOpen} className="w-full">
          Mở cuộn báo vườn
        </Button>
      </section>
    </div>
  )
}
