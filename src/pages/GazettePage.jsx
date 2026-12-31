// Phòng đọc toàn trang "Vườn tâm trí" (Mẫu 1 đã duyệt): tách khỏi thanh điều hướng chung để đọc báo 15 phút tập trung.
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import Button from '../components/Button.jsx'
import { FlowerIcon } from '../components/Flower.jsx'
import GardenLoader from '../components/GardenLoader.jsx'
import GazetteFront from '../components/GazetteFront.jsx'
import GazetteReader from '../components/GazetteReader.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { formatFullDay, toDay } from '../lib/dates.js'
import {
  GAZETTE_CATS,
  GAZETTE_INDEX,
  getCachedGazetteArticle,
  getFeaturedArticle,
  loadGazetteArticle,
  prefetchAllGazetteCategories,
  prefetchCategory,
} from '../lib/gazetteData.js'
import { useNow } from '../lib/useNow.js'

const FONT_STORAGE_KEY = 'dayseye:gazette-font-size'

function readSavedFontSize() {
  try {
    const val = Number(window.localStorage.getItem(FONT_STORAGE_KEY))
    if (val >= 15 && val <= 21) return val
  } catch {
    // Trình duyệt chặn storage thì dùng cỡ mặc định
  }
  return 17
}

export default function GazettePage() {
  const { id: articleId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { profile, saveProfile } = useAuth()
  const today = toDay(useNow())

  // Ghi nhớ đường dẫn trang Câu hỏi trước khi mở báo để nút "← Về Câu hỏi" quay lại đúng ngày.
  const backToQuestion = location.state?.from ?? `/cau-hoi?ngay=${today}`

  const [cat, setCat] = useState('all')
  const [query, setQuery] = useState('')
  const [visibleCount, setVisibleCount] = useState(6)
  const [fontSize, setFontSize] = useState(readSavedFontSize)
  const [readingArticle, setReadingArticle] = useState(() => getCachedGazetteArticle(articleId))
  const [loadingArticle, setLoadingArticle] = useState(
    () => Boolean(articleId) && !getCachedGazetteArticle(articleId),
  )
  const [readProgress, setReadProgress] = useState(0)
  const [localSaved, setLocalSaved] = useState(() => new Set(profile?.saved_gazette_ids ?? []))

  const featured = useMemo(() => getFeaturedArticle(today), [today])

  // Tải ngầm sẵn cả 4 phân loại ngay khi vào Vườn tâm trí để bấm bìa nào cũng mở tức thì 0ms.
  useEffect(() => {
    prefetchAllGazetteCategories(featured.cat)
  }, [featured.cat])

  // Tải động toàn văn bài báo 15 phút khi mở /vuon-tam-tri/:id (ưu tiên lấy đồng bộ từ cache nếu đã tải sẵn).
  useEffect(() => {
    if (!articleId) {
      setReadingArticle(null)
      setLoadingArticle(false)
      setReadProgress(0)
      return
    }
    const cached = getCachedGazetteArticle(articleId)
    if (cached) {
      setReadingArticle(cached)
      setLoadingArticle(false)
      window.scrollTo({ top: 0 })
      setReadProgress(0)
      return
    }
    let ignore = false
    setLoadingArticle(true)
    loadGazetteArticle(articleId)
      .then((full) => {
        if (ignore) return
        setReadingArticle(full)
        setLoadingArticle(false)
        window.scrollTo({ top: 0 })
        setReadProgress(0)
      })
      .catch(() => {
        if (!ignore) setLoadingArticle(false)
      })
    return () => {
      ignore = true
    }
  }, [articleId])

  // Cập nhật thanh tiến độ đọc theo vị trí cuộn của cả trang.
  useEffect(() => {
    if (!articleId) return
    function onScroll() {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      setReadProgress(Math.min(100, Math.round((window.scrollY / max) * 100)))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [articleId, readingArticle])

  function changeFontSize(delta) {
    setFontSize((prev) => {
      const next = Math.min(21, Math.max(15, prev + delta))
      try {
        window.localStorage.setItem(FONT_STORAGE_KEY, String(next))
      } catch {
        // Bỏ qua nếu không lưu được
      }
      return next
    })
  }

  function toggleSave(id) {
    const next = new Set(localSaved)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setLocalSaved(next)
    saveProfile?.({ saved_gazette_ids: [...next] })
  }

  function openArticle(id) {
    navigate(`/vuon-tam-tri/${id}`, { state: { from: backToQuestion } })
  }

  function backToFront() {
    navigate('/vuon-tam-tri', { state: { from: backToQuestion } })
    window.scrollTo({ top: 0 })
  }

  function handleWriteFromArticle(article) {
    navigate('/nhat-ky/viet', {
      state: { fields: { title: `Ghi chép sau khi đọc: ${article.title}` } },
    })
  }

  function handleScrollToSection(sectionId) {
    const target = document.getElementById(`gazette-${sectionId}`)
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const catTabs = useMemo(
    () => [
      ...GAZETTE_CATS.map((c) => {
        const count =
          c.id === 'all' ? GAZETTE_INDEX.length : GAZETTE_INDEX.filter((a) => a.cat === c.id).length
        return { ...c, label: `${c.label} (${count})` }
      }),
      { id: 'saved', label: `Đã lưu (${localSaved.size})`, color: null },
    ],
    [localSaved.size],
  )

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
      return [featured, ...base.filter((item) => item.id !== featured.id)]
    }
    return base
  }, [cat, query, localSaved, featured])

  const lead = filtered[0] ?? null
  const rest = filtered.slice(1)
  const shown = rest.slice(0, visibleCount)
  const remaining = rest.length - shown.length

  const currentIndex = articleId ? GAZETTE_INDEX.findIndex((item) => item.id === articleId) : -1
  const prevArticle =
    currentIndex >= 0 ? GAZETTE_INDEX[(currentIndex - 1 + GAZETTE_INDEX.length) % GAZETTE_INDEX.length] : null
  const nextArticle =
    currentIndex >= 0 ? GAZETTE_INDEX[(currentIndex + 1) % GAZETTE_INDEX.length] : null

  const minsLeft = Math.max(1, Math.round((15 * (100 - readProgress)) / 100))

  return (
    <div className="min-h-dvh bg-(--gazette-room-bg) text-ink">
      {/* Thanh đỉnh tối giản của Phòng đọc (che toàn bộ thanh điều hướng web) */}
      <header className="sticky top-0 z-30 border-b-[1.5px] border-line bg-(--gazette-sheet)">
        <div className="mx-auto flex max-w-240 flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 md:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            {articleId ? (
              <Button onClick={backToFront} className="min-h-10 shrink-0 px-3.5 text-sm">
                ← Về Trang nhất
              </Button>
            ) : (
              <Button onClick={() => navigate(backToQuestion)} className="min-h-10 shrink-0 px-3.5 text-sm">
                ← Về Câu hỏi
              </Button>
            )}
            {articleId && readingArticle && (
              <span className="truncate text-sm font-bold text-ink">
                Số {String(readingArticle.issue).padStart(2, '0')} · {readingArticle.title}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {articleId && (
              <>
                <span className="hidden text-xs font-semibold text-ink-soft tabular-nums sm:inline">
                  {readProgress >= 98 ? 'Đã đọc xong' : `${readProgress}% · Còn ~${minsLeft} phút`}
                </span>
                <div
                  role="group"
                  aria-label="Chỉnh cỡ chữ đọc"
                  className="inline-flex overflow-hidden rounded-full border-[1.5px] border-line bg-(--gazette-card)"
                >
                  <button
                    type="button"
                    onClick={() => changeFontSize(-1)}
                    disabled={fontSize <= 15}
                    title="Giảm cỡ chữ"
                    className="min-h-9 cursor-pointer px-3 text-xs font-bold text-ink hover:bg-selected disabled:opacity-40"
                  >
                    A-
                  </button>
                  <button
                    type="button"
                    onClick={() => changeFontSize(1)}
                    disabled={fontSize >= 21}
                    title="Tăng cỡ chữ"
                    className="min-h-9 cursor-pointer border-l border-line px-3 text-xs font-bold text-ink hover:bg-selected disabled:opacity-40"
                  >
                    A+
                  </button>
                </div>
                {readingArticle && (
                  <Button onClick={() => toggleSave(readingArticle.id)} className="min-h-9 px-3.5 text-xs">
                    {localSaved.has(readingArticle.id) ? '★ Đã lưu' : '☆ Lưu bài'}
                  </Button>
                )}
              </>
            )}
            {articleId && (
              <Button onClick={() => navigate(backToQuestion)} className="min-h-9 px-3.5 text-xs">
                Đóng báo ✕
              </Button>
            )}
          </div>
        </div>
        {articleId && (
          <div className="h-1 bg-line">
            <div className="h-full bg-brand transition-[width] duration-75" style={{ width: `${readProgress}%` }} />
          </div>
        )}
      </header>

      {/* Cuốn Tạp chí ép hoa nằm chính giữa trên nền phòng đọc tĩnh */}
      <main className="mx-auto max-w-240 px-3.5 pt-5 pb-16 md:px-6 md:pt-7">
        <div className="grid grid-cols-1 overflow-hidden rounded-[28px] border-2 border-line bg-(--gazette-sheet) md:grid-cols-[28px_1fr]">
          {/* Gáy tạp chí vải nâu khâu chỉ */}
          <div
            aria-hidden="true"
            className="hidden flex-col items-center justify-around border-r-2 border-dashed border-(--gazette-stitch) bg-(--gazette-spine) py-10 md:flex"
          >
            {[0, 1, 2, 3, 4].map((dot) => (
              <span key={dot} className="h-4.5 w-2 rounded-full bg-(--gazette-stitch) opacity-70" />
            ))}
          </div>

          <div className="min-w-0">
            {/* Đầu tạp chí đồi cỏ mờ (chỉ hiện ở Trang nhất để lúc đọc bài tối đa tập trung) */}
            {!articleId && (
              <section className="relative overflow-hidden border-b-[1.5px] border-line bg-(--gazette-hero) px-5 py-5 md:px-8 md:py-6">
                <svg
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-13.5 w-full"
                  viewBox="0 0 900 54"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M0 36 Q180 8 410 30 T900 22 L900 54 L0 54 Z" fill="var(--gazette-hill-1)" />
                  <path d="M0 44 Q260 20 540 40 T900 34 L900 54 L0 54 Z" fill="var(--gazette-hill-2)" opacity="0.55" />
                </svg>
                <div className="relative z-10 flex items-center gap-3.5">
                  <FlowerIcon flower="cuc" color="#FDBB2E" face="cuoi" size={42} />
                  <div>
                    <div className="text-xs font-bold text-ink-soft">Số {formatFullDay(today)}</div>
                    <h1 className="text-[28px] leading-tight font-extrabold tracking-tight">Vườn tâm trí</h1>
                    <p className="text-[13.5px] text-ink-soft">Chuyên đề tâm lý học, cảm xúc và đời sống nội tâm</p>
                  </div>
                </div>
              </section>
            )}

            <div className="p-5 md:p-8">
              {articleId ? (
                loadingArticle ? (
                  <div className="py-12">
                    <GardenLoader compact message="Đang mở số báo…" />
                  </div>
                ) : readingArticle ? (
                  <GazetteReader
                    article={readingArticle}
                    totalCount={GAZETTE_INDEX.length}
                    fontSize={fontSize}
                    isSaved={localSaved.has(readingArticle.id)}
                    prevArticle={prevArticle}
                    nextArticle={nextArticle}
                    onBack={backToFront}
                    onToggleSave={toggleSave}
                    onOpenArticle={openArticle}
                    onWriteFromArticle={handleWriteFromArticle}
                    onScrollToSection={handleScrollToSection}
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 py-16 text-center">
                    <p className="text-sm text-ink-soft">Không tìm thấy số báo này trong Vườn tâm trí.</p>
                    <Button kind="main" onClick={backToFront}>
                      Về Trang nhất
                    </Button>
                  </div>
                )
              ) : (
                <GazetteFront
                  cats={catTabs}
                  cat={cat}
                  onSelectCat={(id) => {
                    setCat(id)
                    setVisibleCount(6)
                  }}
                  query={query}
                  onQueryChange={(val) => {
                    setQuery(val)
                    setVisibleCount(6)
                  }}
                  lead={lead}
                  shown={shown}
                  filteredTotal={filtered.length}
                  remaining={remaining}
                  localSaved={localSaved}
                  onOpenArticle={openArticle}
                  onPrefetchCat={prefetchCategory}
                  onToggleSave={toggleSave}
                  onLoadMore={() => setVisibleCount((c) => c + 8)}
                />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
