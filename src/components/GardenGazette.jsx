// Cuộn báo vườn và hộp thoại nhật báo "Vườn Tâm Trí" (Mục 4 đã duyệt).
// Nằm gọn ở trang Câu hỏi mỗi ngày; bấm vào cuộn báo mới mở tờ báo đọc tin tâm lý, cảm xúc, nội tâm.
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../lib/AuthContext.jsx'
import { formatFullDay } from '../lib/dates.js'
import { GAZETTE_ARTICLES, GAZETTE_CATS, QUICK_FACTS } from '../lib/gazetteData.js'
import Button from './Button.jsx'
import { FlowerIcon } from './Flower.jsx'

function ArticleArt({ kind, large = false }) {
  const sizeClass = large ? 'h-34 w-52' : 'h-17 w-30'
  if (kind === 'notes') {
    return (
      <svg viewBox="0 0 120 68" aria-hidden="true" className={sizeClass}>
        <rect x="20" y="10" width="80" height="48" rx="10" fill="#fffdf6" stroke="#dad7cd" strokeWidth="2" />
        <path d="M32 26h50M32 36h38M32 46h26" stroke="#7fae45" strokeWidth="4" strokeLinecap="round" />
        <circle cx="90" cy="44" r="11" fill="#f59b42" />
      </svg>
    )
  }
  if (kind === 'clock') {
    return (
      <svg viewBox="0 0 120 68" aria-hidden="true" className={sizeClass}>
        <circle cx="60" cy="34" r="24" fill="#c9ddf5" />
        <path d="M60 18v16l11 7" fill="none" stroke="#23211d" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="92" cy="18" r="7" fill="#fdbb2e" />
      </svg>
    )
  }
  if (kind === 'letter') {
    return (
      <svg viewBox="0 0 120 68" aria-hidden="true" className={sizeClass}>
        <rect x="22" y="14" width="76" height="44" rx="9" fill="#fff1cf" />
        <path d="M22 20l38 22 38-22" fill="none" stroke="#f0957f" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="60" cy="38" r="8" fill="#74443a" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 210 135" aria-hidden="true" className={sizeClass}>
      <circle cx="78" cy="68" r="42" fill="#fdbb2e" />
      <circle cx="132" cy="62" r="34" fill="#8fb6ea" opacity="0.92" />
      <circle cx="108" cy="92" r="24" fill="#f3b8c6" />
      <circle cx="68" cy="62" r="2.6" fill="#23211d" />
      <circle cx="84" cy="62" r="2.6" fill="#23211d" />
      <path d="M68 73c4 4 12 4 16 0" fill="none" stroke="#23211d" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="164" cy="30" r="7" fill="#c9db6a" />
      <circle cx="38" cy="36" r="5" fill="#f0957f" />
    </svg>
  )
}

// Vật chủ đề ngoài trang Câu hỏi mỗi ngày: Cuộn báo buộc nơ san hô.
export function GazetteScrollButton({ onOpen }) {
  return (
    <div className="mt-4 flex flex-col items-center rounded-[26px] bg-card/75 px-4 py-4 text-center">
      <button
        type="button"
        onClick={onOpen}
        className="press-soft relative flex flex-col items-center gap-1.5 rounded-3xl px-4 py-2"
      >
        <span className="absolute top-1 right-1 rounded-full bg-[#d9745d] px-2.5 py-0.5 text-[11px] font-bold text-white">
          Số hôm nay
        </span>
        <svg width="118" height="96" viewBox="0 0 140 120" aria-hidden="true">
          <ellipse cx="70" cy="102" rx="48" ry="10" fill="rgba(63,104,38,0.2)" />
          <g transform="rotate(-10 70 60)">
            <rect x="20" y="34" width="100" height="52" rx="14" fill="#fffdf6" />
            <ellipse cx="26" cy="60" rx="10" ry="26" fill="#f1eddd" />
            <ellipse cx="26" cy="60" rx="5" ry="16" fill="#dad7cd" />
            <path d="M46 46h54M46 56h48M46 66h42M46 74h34" stroke="#cfc8b6" strokeWidth="3.5" strokeLinecap="round" />
            <rect x="64" y="33" width="12" height="54" fill="#f0957f" />
            <path d="M70 54C56 42 52 56 66 58C52 60 56 74 70 62C84 74 88 60 74 58C88 56 84 42 70 54z" fill="#d9745d" />
            <circle cx="70" cy="58" r="5" fill="#f0957f" />
          </g>
        </svg>
        <span className="rounded-full bg-card px-4 py-1.5 text-sm font-bold text-ink">Mở cuộn báo vườn</span>
        <span className="max-w-52 text-xs text-ink-soft">Bản tin tâm lý, cảm xúc & đời sống nội tâm</span>
      </button>
    </div>
  )
}

export default function GardenGazetteDialog({ today, onClose }) {
  const { profile, saveProfile } = useAuth()
  const navigate = useNavigate()
  const dialogRef = useRef(null)
  const [cat, setCat] = useState('all')
  const [readingId, setReadingId] = useState(null)
  const [quickIdx, setQuickIdx] = useState(() => Number(today.slice(8)) % QUICK_FACTS.length)
  const [localSaved, setLocalSaved] = useState(() => new Set(profile?.saved_gazette_ids ?? []))

  useEffect(() => {
    const el = dialogRef.current
    if (!el || el.open) return
    el.showModal()
  }, [])

  function toggleSave(id) {
    const next = new Set(localSaved)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setLocalSaved(next)
    saveProfile?.({ saved_gazette_ids: [...next] })
  }

  function handleWriteFromArticle(article) {
    onClose()
    navigate('/nhat-ky/viet', {
      state: {
        fields: {
          title: `Ghi chép sau khi đọc: ${article.title}`,
        },
      },
    })
  }

  const filtered = GAZETTE_ARTICLES.filter((item) => {
    if (cat === 'all') return true
    if (cat === 'saved') return localSaved.has(item.id)
    return item.cat === cat
  })
  const lead = filtered[0] ?? null
  const rest = filtered.slice(1)
  const readingArticle = readingId ? GAZETTE_ARTICLES.find((a) => a.id === readingId) : null

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
      aria-label="Bản tin Vườn Tâm Trí"
      className="m-auto max-h-[90dvh] w-[min(880px,calc(100%-24px))] overflow-y-auto rounded-[28px] border-2 border-line bg-page p-0 text-ink backdrop:bg-[#182234]/58"
    >
      {/* Thanh cuộn gỗ trên cùng */}
      <div className="h-3.5 border-b-[3px] border-[#8f5c24] bg-[#c98a3c] in-data-[scene=toi]:border-[#4a2a23] in-data-[scene=toi]:bg-[#74443a]" />

      <div className="p-5 md:p-7">
        {/* Masthead kiểu nhật báo khu vườn */}
        <header className="grid grid-cols-1 items-center gap-3 border-b-[3px] border-double border-ink pb-3.5 text-center md:grid-cols-[1fr_auto_1fr] md:text-left">
          <div className="text-xs leading-relaxed text-ink-soft">
            <strong className="text-ink">Số {formatFullDay(today)}</strong>
            <br />
            Bản phát hành trong vườn
          </div>
          <div className="flex flex-col items-center gap-0.5 text-center">
            <FlowerIcon flower="cuc" color="#FDBB2E" face="cuoi" size={30} />
            <h2 className="text-[26px] leading-tight font-bold tracking-tight">Vườn Tâm Trí</h2>
            <p className="text-xs text-ink-soft">Những ghi chép nhỏ về cảm xúc & đời sống nội tâm</p>
          </div>
          <div className="flex justify-center md:justify-end">
            <Button onClick={onClose} className="min-h-10 px-4 text-sm">
              Cuộn báo lại ✕
            </Button>
          </div>
        </header>

        {readingArticle ? (
          <article className="mx-auto mt-5 flex max-w-160 flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button onClick={() => setReadingId(null)} className="min-h-10 px-4 text-sm">
                ← Về trang nhất
              </Button>
              <span
                className="rounded-full px-3 py-1 text-xs font-bold text-[#23211d]"
                style={{ background: readingArticle.bg }}
              >
                {readingArticle.catLabel} · {readingArticle.time}
              </span>
            </div>
            <h3 className="text-2xl leading-snug font-bold">{readingArticle.title}</h3>
            <div className="flex justify-center rounded-[22px] bg-field p-5">
              <ArticleArt kind={readingArticle.art} large />
            </div>
            <blockquote className="rounded-r-2xl border-l-4 border-brand bg-soft-highlight px-4.5 py-3.5 text-[15.5px] leading-relaxed font-semibold text-ink">
              “{readingArticle.quote}”
            </blockquote>
            {readingArticle.body.map((para, i) => (
              <p key={i} className="text-[16.5px] leading-[1.75]">
                {para}
              </p>
            ))}
            <p className="rounded-2xl bg-field px-4 py-3 text-[13px] text-ink-soft">{readingArticle.source}</p>
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
              <Button onClick={() => toggleSave(readingArticle.id)}>
                {localSaved.has(readingArticle.id) ? '★ Đã lưu đọc sau' : '☆ Lưu đọc sau'}
              </Button>
              <Button kind="main" onClick={() => handleWriteFromArticle(readingArticle)}>
                Viết nhật ký từ điều này
              </Button>
            </div>
          </article>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line py-3">
              <div role="group" aria-label="Chuyên mục báo" className="flex flex-wrap gap-1.5">
                {[...GAZETTE_CATS, { id: 'saved', label: `Đã lưu (${localSaved.size})` }].map((item) => {
                  const active = item.id === cat
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCat(item.id)}
                      className={`min-h-9 rounded-full px-3.5 text-[13.5px] font-semibold transition-colors ${
                        active ? 'bg-brand text-on-brand' : 'press-soft text-ink-soft'
                      }`}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </div>
              <span className="text-xs text-ink-soft">Đọc 1 phút · Không thông báo làm phiền</span>
            </div>

            {lead ? (
              <article className="mb-4 grid grid-cols-1 items-center gap-5 rounded-3xl border-[1.5px] border-line bg-card p-5 md:grid-cols-[1.15fr_0.85fr]">
                <div>
                  <span
                    className="inline-block rounded-full px-3 py-0.5 text-xs font-bold text-[#23211d]"
                    style={{ background: lead.bg }}
                  >
                    Bài trang nhất · {lead.catLabel} · {lead.time}
                  </span>
                  <h3 className="mt-2 text-[21px] leading-snug font-bold">{lead.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-ink-soft">{lead.excerpt}</p>
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    <Button kind="main" onClick={() => setReadingId(lead.id)}>
                      Đọc bài này
                    </Button>
                    <Button onClick={() => toggleSave(lead.id)} className="min-h-11 px-4 text-sm">
                      {localSaved.has(lead.id) ? '★ Đã lưu' : '☆ Lưu đọc sau'}
                    </Button>
                  </div>
                </div>
                <div className="flex min-h-44 items-center justify-center rounded-[18px] bg-field p-4">
                  <ArticleArt kind={lead.art} large />
                </div>
              </article>
            ) : (
              <p className="mb-4 rounded-3xl bg-card p-5 text-sm text-ink-soft">
                Chưa có bài nào được lưu. Bấm ☆ ở bất kỳ bài nào để giữ lại đọc sau nhé.
              </p>
            )}

            {/* Băng giấy Mẩu nhanh 10 giây */}
            <div className="mb-4 flex flex-wrap items-center gap-3 rounded-[18px] border-[1.5px] border-dashed border-line bg-soft-highlight px-4.5 py-3">
              <span className="shrink-0 rounded-full bg-seal px-2.5 py-0.5 text-[11.5px] font-bold text-[#fffdf6]">
                Mẩu nhanh 10 giây
              </span>
              <p className="min-w-50 flex-1 text-sm leading-snug font-semibold text-ink">
                {QUICK_FACTS[quickIdx % QUICK_FACTS.length]}
              </p>
              <Button onClick={() => setQuickIdx((i) => i + 1)} className="min-h-9 px-3.5 text-[13px]">
                Lật câu khác ↻
              </Button>
            </div>

            {rest.length > 0 && (
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
                {rest.map((article) => (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => setReadingId(article.id)}
                    className="press-soft flex flex-col gap-2 rounded-[22px] border-[1.5px] border-line bg-card p-4 text-left"
                  >
                    <div className="flex h-20 w-full items-center justify-center rounded-[14px] bg-field">
                      <ArticleArt kind={article.art} />
                    </div>
                    <span
                      className="self-start rounded-full px-2.5 py-0.5 text-[11.5px] font-bold text-[#23211d]"
                      style={{ background: article.bg }}
                    >
                      {article.catLabel}
                    </span>
                    <h3 className="text-[15px] leading-snug font-bold text-ink">{article.title}</h3>
                    <p className="text-[13px] leading-relaxed text-ink-soft">{article.excerpt}</p>
                    <div className="mt-auto flex w-full items-center justify-between border-t border-line pt-2 text-xs text-ink-soft">
                      <span>{article.time}</span>
                      <strong className="text-ink">Đọc tiếp →</strong>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </dialog>
  )
}
