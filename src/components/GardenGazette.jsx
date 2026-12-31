// Hộp thoại Tạp chí ép hoa "Vườn tâm trí" (Mẫu B đã duyệt) với 50 số báo chuyên sâu (~15 phút đọc).
// Tải động nội dung chi tiết khi mở từng bài để giữ trang chủ và gói web nhẹ.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../lib/AuthContext.jsx'
import { formatFullDay } from '../lib/dates.js'
import {
  GAZETTE_CATS,
  GAZETTE_INDEX,
  getFeaturedArticle,
  loadGazetteArticle,
} from '../lib/gazetteData.js'
import Button from './Button.jsx'
import { FlowerIcon } from './Flower.jsx'
import { ArticleArt, GazetteScrollButton } from './GazetteArt.jsx'
import GazetteReader from './GazetteReader.jsx'

export { GazetteScrollButton }

export default function GardenGazetteDialog({ today, onClose }) {
  const { profile, saveProfile } = useAuth()
  const navigate = useNavigate()
  const dialogRef = useRef(null)

  const [cat, setCat] = useState('all')
  const [query, setQuery] = useState('')
  const [visibleCount, setVisibleCount] = useState(6)
  const [readingId, setReadingId] = useState(null)
  const [readingArticle, setReadingArticle] = useState(null)
  const [loadingArticle, setLoadingArticle] = useState(false)
  const [readProgress, setReadProgress] = useState(0)
  const [localSaved, setLocalSaved] = useState(() => new Set(profile?.saved_gazette_ids ?? []))

  useEffect(() => {
    const el = dialogRef.current
    if (!el || el.open) return
    el.showModal()
  }, [])

  // Tải động toàn văn 15 phút khi người dùng bấm vào một số báo.
  useEffect(() => {
    if (!readingId) {
      setReadingArticle(null)
      setLoadingArticle(false)
      setReadProgress(0)
      return
    }
    let ignore = false
    setLoadingArticle(true)
    loadGazetteArticle(readingId)
      .then((full) => {
        if (ignore) return
        setReadingArticle(full)
        setLoadingArticle(false)
        if (dialogRef.current) dialogRef.current.scrollTop = 0
        setReadProgress(0)
      })
      .catch(() => {
        if (!ignore) setLoadingArticle(false)
      })
    return () => {
      ignore = true
    }
  }, [readingId])

  function handleDialogScroll() {
    if (!readingId || !dialogRef.current) return
    const el = dialogRef.current
    const max = Math.max(1, el.scrollHeight - el.clientHeight)
    setReadProgress(Math.min(100, Math.round((el.scrollTop / max) * 100)))
  }

  function handleScrollToSection(sectionId) {
    const target = dialogRef.current?.querySelector(`#gazette-${sectionId}`)
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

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

  // Ở tab Trang nhất khi chưa tìm kiếm, đưa bài nổi bật theo ngày trong năm lên đầu.
  const featured = useMemo(() => getFeaturedArticle(today), [today])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = GAZETTE_INDEX.filter((item) => {
      if (cat === 'saved' && !localSaved.has(item.id)) return false
      if (cat !== 'all' && cat !== 'saved' && item.cat !== cat) return false
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.excerpt.toLowerCase().includes(q) &&
        !item.original.title.toLowerCase().includes(q) &&
        !item.original.authors.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
    if (cat === 'all' && !q) {
      const rest = base.filter((item) => item.id !== featured.id)
      return [featured, ...rest]
    }
    return base
  }, [cat, query, localSaved, featured])

  const lead = filtered[0] ?? null
  const rest = filtered.slice(1)
  const shown = rest.slice(0, visibleCount)
  const remaining = rest.length - shown.length

  const currentIndex = readingId ? GAZETTE_INDEX.findIndex((item) => item.id === readingId) : -1
  const prevArticle =
    currentIndex >= 0 ? GAZETTE_INDEX[(currentIndex - 1 + GAZETTE_INDEX.length) % GAZETTE_INDEX.length] : null
  const nextArticle =
    currentIndex >= 0 ? GAZETTE_INDEX[(currentIndex + 1) % GAZETTE_INDEX.length] : null

  const minsLeft = Math.max(1, Math.round((15 * (100 - readProgress)) / 100))

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onScroll={handleDialogScroll}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
      aria-label="Vườn tâm trí"
      className="m-auto max-h-[90dvh] w-[min(920px,calc(100%-24px))] overflow-y-auto rounded-[28px] border-2 border-line bg-(--gazette-sheet) p-0 text-ink backdrop:bg-[#182234]/58"
    >
      <div className="grid min-h-full grid-cols-1 md:grid-cols-[28px_1fr]">
        {/* Gáy tạp chí vải nâu khâu chỉ (chỉ hiện từ md trở lên) */}
        <div
          aria-hidden="true"
          className="hidden flex-col items-center justify-around border-r-2 border-dashed border-(--gazette-stitch) bg-(--gazette-spine) py-8 md:flex"
        >
          {[0, 1, 2, 3, 4].map((dot) => (
            <span key={dot} className="h-4.5 w-2 rounded-full bg-(--gazette-stitch) opacity-70" />
          ))}
        </div>

        <div className="min-w-0">
          {/* Đầu tạp chí có đồi cỏ mờ */}
          <header className="relative overflow-hidden border-b-[1.5px] border-line bg-(--gazette-hero) px-5 py-5 md:px-7.5 md:py-6">
            <svg
              className="pointer-events-none absolute inset-x-0 bottom-0 h-13.5 w-full"
              viewBox="0 0 900 54"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M0 36 Q180 8 410 30 T900 22 L900 54 L0 54 Z" fill="var(--gazette-hill-1)" />
              <path d="M0 44 Q260 20 540 40 T900 34 L900 54 L0 54 Z" fill="var(--gazette-hill-2)" opacity="0.55" />
            </svg>
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3.5">
              <div className="flex items-center gap-3.5">
                <FlowerIcon flower="cuc" color="#FDBB2E" face="cuoi" size={40} />
                <div>
                  <div className="text-xs font-bold text-ink-soft">Số {formatFullDay(today)}</div>
                  <h2 className="text-[26px] leading-tight font-extrabold tracking-tight">Vườn tâm trí</h2>
                  <p className="text-[13px] text-ink-soft">Chuyên đề tâm lý học, cảm xúc và đời sống nội tâm</p>
                </div>
              </div>
              <Button onClick={onClose} className="min-h-10 px-4 text-sm">
                Cuộn báo lại ✕
              </Button>
            </div>
          </header>

          {/* Thanh tiến độ đọc dính trên cùng khi đang đọc bài 15 phút */}
          {readingId && (
            <div className="sticky top-0 z-20 border-b border-line bg-(--gazette-hero)">
              <div className="flex items-center justify-between px-5 py-1.5 text-xs font-semibold text-ink-soft md:px-7.5">
                <span className="truncate">
                  {readingArticle
                    ? `Số ${String(readingArticle.issue).padStart(2, '0')} · ${readingArticle.catLabel}`
                    : 'Đang mở bài báo...'}
                </span>
                <span className="shrink-0 tabular-nums">
                  {readProgress >= 98 ? 'Đã đọc xong' : `${readProgress}% · Còn khoảng ${minsLeft} phút`}
                </span>
              </div>
              <div className="h-1 bg-line">
                <div className="h-full bg-brand transition-[width] duration-75" style={{ width: `${readProgress}%` }} />
              </div>
            </div>
          )}

          <div className="p-5 md:p-7.5">
            {readingId ? (
              loadingArticle || !readingArticle ? (
                <p className="py-12 text-center text-sm text-ink-soft">Đang mở số báo...</p>
              ) : (
                <GazetteReader
                  article={readingArticle}
                  totalCount={GAZETTE_INDEX.length}
                  isSaved={localSaved.has(readingArticle.id)}
                  prevArticle={prevArticle}
                  nextArticle={nextArticle}
                  onBack={() => setReadingId(null)}
                  onToggleSave={toggleSave}
                  onOpenArticle={(id) => setReadingId(id)}
                  onWriteFromArticle={handleWriteFromArticle}
                  onScrollToSection={handleScrollToSection}
                />
              )
            ) : (
              <>
                <div className="mb-4.5 flex flex-wrap items-center justify-between gap-2.5 border-b-[1.5px] border-line pb-3.5">
                  <div role="group" aria-label="Phân loại báo" className="flex flex-wrap gap-1.5">
                    {[
                      ...GAZETTE_CATS.map((c) => {
                        const count =
                          c.id === 'all'
                            ? GAZETTE_INDEX.length
                            : GAZETTE_INDEX.filter((a) => a.cat === c.id).length
                        return { ...c, label: `${c.label} (${count})` }
                      }),
                      { id: 'saved', label: `Đã lưu (${localSaved.size})`, color: null },
                    ].map((item) => {
                      const active = item.id === cat
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setCat(item.id)
                            setVisibleCount(6)
                          }}
                          style={active && item.color ? { background: item.color } : undefined}
                          className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] px-3 text-[13px] font-semibold transition-colors ${
                            active
                              ? item.color
                                ? 'border-[#23211d]/15 text-on-brand'
                                : 'border-transparent bg-brand text-on-brand'
                              : 'border-transparent text-ink-soft hover:bg-selected hover:text-ink'
                          }`}
                        >
                          {item.color && (
                            <span
                              className="size-2.5 shrink-0 rounded-full border border-[#23211d]/20"
                              style={{ background: item.color }}
                              aria-hidden="true"
                            />
                          )}
                          <span>{item.label}</span>
                        </button>
                      )
                    })}
                  </div>

                  <div className="relative min-w-48 flex-[0_1_235px]">
                    <svg
                      className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-soft"
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      aria-hidden="true"
                    >
                      <circle cx="11" cy="11" r="7" />
                      <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                    </svg>
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value)
                        setVisibleCount(6)
                      }}
                      placeholder="Tìm chủ đề, tác giả..."
                      aria-label="Tìm bài báo trong Vườn tâm trí"
                      className="min-h-10 w-full rounded-full border-[1.5px] border-line bg-(--gazette-card) pr-3.5 pl-9 text-base text-ink outline-none focus:border-brand md:text-[13.5px]"
                    />
                  </div>
                </div>

                {lead ? (
                  <article className="mb-5 grid grid-cols-1 overflow-hidden rounded-3xl border-[1.5px] border-line bg-(--gazette-card) md:grid-cols-[1.2fr_0.8fr]">
                    <div className="flex flex-col justify-center p-5.5 md:p-6">
                      <span
                        className="self-start rounded-full px-3 py-1 text-xs font-bold text-on-brand"
                        style={{ background: lead.bg }}
                      >
                        Bài trang nhất · {lead.catLabel} · {lead.time}
                      </span>
                      <h3 className="mt-2.5 text-[21px] leading-snug font-bold">{lead.title}</h3>
                      <p className="mt-2 text-[14.5px] leading-relaxed text-ink-soft">{lead.excerpt}</p>
                      <p className="mt-2.5 text-xs text-ink-soft">
                        Gốc: <em>{lead.original.title}</em> — {lead.original.authors} ({lead.original.year})
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button kind="main" onClick={() => setReadingId(lead.id)}>
                          Đọc bài này
                        </Button>
                        <Button onClick={() => toggleSave(lead.id)} className="min-h-11 px-4 text-sm">
                          {localSaved.has(lead.id) ? '★ Đã lưu' : '☆ Lưu đọc sau'}
                        </Button>
                      </div>
                    </div>
                    <div
                      className="relative flex min-h-48 items-center justify-center p-4.5"
                      style={{ background: lead.bg }}
                    >
                      <span className="absolute top-3 right-3 rounded-xl bg-[#fffdf6] px-2.5 py-1 text-xs font-extrabold text-[#23211d] tabular-nums">
                        Số {String(lead.issue).padStart(2, '0')}
                      </span>
                      <ArticleArt kind={lead.art} large />
                    </div>
                  </article>
                ) : (
                  <p className="mb-4 rounded-3xl border-[1.5px] border-line bg-(--gazette-card) p-5 text-sm text-ink-soft">
                    {cat === 'saved'
                      ? 'Chưa có bài nào được lưu. Bấm ☆ ở bất kỳ bài nào để giữ lại đọc sau nhé.'
                      : 'Không tìm thấy số báo phù hợp. Thử đổi từ khóa hoặc chọn phân loại khác nhé.'}
                  </p>
                )}

                {shown.length > 0 && (
                  <>
                    <div className="mb-3 text-[13px] text-ink-soft tabular-nums">
                      Đang hiện {shown.length + 1} / {filtered.length} bài
                    </div>
                    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-4">
                      {shown.map((article) => (
                        <button
                          key={article.id}
                          type="button"
                          onClick={() => setReadingId(article.id)}
                          className="flex cursor-pointer items-stretch gap-3.5 rounded-[22px] border-[1.5px] border-line bg-(--gazette-card) p-3.5 text-left transition-colors hover:bg-(--gazette-card-hover)"
                        >
                          <div
                            className="flex min-h-28 w-22 shrink-0 items-center justify-center rounded-2xl"
                            style={{ background: article.bg }}
                          >
                            <ArticleArt kind={article.art} />
                          </div>
                          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                            <div className="flex items-center justify-between gap-1.5">
                              <span
                                className="rounded-full px-2.5 py-0.5 text-[11.5px] font-bold text-on-brand"
                                style={{ background: article.bg }}
                              >
                                {article.catLabel}
                              </span>
                              <span className="text-[11.5px] font-bold text-ink-soft tabular-nums">
                                Số {String(article.issue).padStart(2, '0')}
                              </span>
                            </div>
                            <h3 className="text-[15px] leading-snug font-bold text-ink">{article.title}</h3>
                            <p className="line-clamp-2 text-[13px] leading-relaxed text-ink-soft">{article.excerpt}</p>
                            <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-2 text-xs text-ink-soft">
                              <span className="truncate">
                                {article.original.authors.split('&')[0].split(',')[0].trim()} ({article.original.year})
                              </span>
                              <strong className="shrink-0 text-ink">15 phút →</strong>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {remaining > 0 && (
                  <div className="mt-4.5 flex justify-center">
                    <Button onClick={() => setVisibleCount((c) => c + 8)}>
                      Xem thêm bài báo (còn {remaining} bài)
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </dialog>
  )
}
