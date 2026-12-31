// Màn hình đọc bài chuyên sâu 15 phút của "Vườn tâm trí" (Mẫu 1 đã duyệt):
// Mục lục xếp dọc từ trên xuống dưới ở đầu bài, ảnh gốc bài báo (nếu có) có phóng to,
// và khung Điểm chính rút ra ở cuối bài ngay trước phần Thử áp dụng thực hành.
import { useEffect, useState } from 'react'
import Button from './Button.jsx'

export default function GazetteReader({
  article,
  totalCount,
  fontSize = 17,
  isSaved,
  prevArticle,
  nextArticle,
  onBack,
  onToggleSave,
  onOpenArticle,
  onWriteFromArticle,
  onScrollToSection,
}) {
  const [copied, setCopied] = useState(false)
  const [zoomedFigure, setZoomedFigure] = useState(null)

  useEffect(() => {
    if (!zoomedFigure) return
    function onKeyDown(e) {
      if (e.key === 'Escape') setZoomedFigure(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [zoomedFigure])

  function handleCopyOriginal() {
    const text = `${article.original.title} - ${article.original.authors} (${article.original.year})`
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {})
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <article className="mx-auto mt-2 flex max-w-170 flex-col gap-5.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <Button onClick={onBack} className="min-h-10 px-4 text-sm">
          ← Về trang nhất
        </Button>
        <span
          className="rounded-full px-3 py-1 text-xs font-bold text-on-brand tabular-nums"
          style={{ background: article.bg }}
        >
          Số {String(article.issue).padStart(2, '0')}/{totalCount} · {article.catLabel} · {article.time}
        </span>
      </div>

      <div>
        <h3 className="text-[26px] leading-[1.26] font-extrabold tracking-tight md:text-[29px]">{article.title}</h3>
        <p className="mt-2.5 text-[16.5px] leading-[1.72] text-ink-soft">{article.excerpt}</p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-soft">
          <span>
            Nghiên cứu gốc: <strong className="text-ink">{article.original.authors} ({article.original.year})</strong>
          </span>
          <span>
            Thời lượng: <strong className="text-ink">{article.time}</strong>
          </span>
        </div>
      </div>

      {/* Mục lục bài viết (Mẫu 1 — trình bày theo thứ tự từ trên xuống dưới) */}
      <nav
        aria-label="Mục lục bài báo"
        className="flex flex-col gap-2.5 rounded-[20px] border-[1.5px] border-line bg-(--gazette-card) px-5 py-4.5"
      >
        <span className="text-xs font-bold text-ink-soft">Mục lục bài viết</span>
        <ol className="m-0 flex list-none flex-col gap-2 p-0">
          {article.sections.map((sec, idx) => (
            <li key={sec.id}>
              <button
                type="button"
                onClick={() => onScrollToSection(sec.id)}
                className="group flex w-full cursor-pointer items-start gap-2.5 text-left text-[14px] leading-snug font-semibold text-ink"
              >
                <span
                  className="mt-0.5 inline-flex size-5.5 shrink-0 items-center justify-center rounded-full text-[11.5px] font-extrabold text-on-brand tabular-nums"
                  style={{ background: article.bg }}
                >
                  {idx + 1}
                </span>
                <span className="group-hover:underline">{sec.heading}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <blockquote className="rounded-r-[18px] border-l-4 border-brand bg-soft-highlight px-5 py-4 text-[16px] leading-[1.68] font-semibold text-ink">
        “{article.quote}”
      </blockquote>

      {article.sections.map((sec, idx) => (
        <section key={sec.id} id={`gazette-${sec.id}`} className="flex scroll-mt-20 flex-col gap-3.5">
          <h4 className="mt-1.5 flex items-center gap-2.5 text-[19px] leading-[1.36] font-bold">
            <span
              className="inline-flex size-7.5 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold text-on-brand tabular-nums"
              style={{ background: article.bg }}
            >
              {idx + 1}
            </span>
            <span>{sec.heading}</span>
          </h4>

          {sec.paragraphs.map((para, pIdx) => (
            <p key={pIdx} style={{ fontSize: `${fontSize}px` }} className="leading-[1.86]">
              {para}
            </p>
          ))}

          {sec.figure && (
            <figure className="my-1 overflow-hidden rounded-[20px] border-[1.5px] border-line bg-(--gazette-card)">
              <button
                type="button"
                onClick={() => setZoomedFigure(sec.figure)}
                aria-label={`Phóng to hình ảnh: ${sec.figure.alt}`}
                className="group relative flex w-full cursor-zoom-in items-center justify-center bg-white p-3.5 sm:p-4.5"
              >
                <img
                  src={sec.figure.src}
                  alt={sec.figure.alt}
                  loading="lazy"
                  className="max-h-105 w-auto max-w-full rounded-lg object-contain"
                />
                <span className="pointer-events-none absolute top-2.5 right-2.5 rounded-full border border-[#dad7cd] bg-[#fffdf6]/95 px-2.5 py-1 text-[11px] font-bold text-[#6b675f] transition-colors group-hover:text-[#23211d]">
                  Phóng to
                </span>
              </button>
              <figcaption className="border-t-[1.5px] border-line px-4.5 py-3 text-[13px] leading-[1.58] text-ink-soft">
                <span className="text-ink">{sec.figure.caption}</span>
                {sec.figure.source && (
                  <span className="mt-1 block text-xs italic text-ink-soft">{sec.figure.source}</span>
                )}
              </figcaption>
            </figure>
          )}

          {sec.callout && (
            <aside className="flex flex-col gap-2 rounded-[20px] border-[1.5px] border-(--gazette-lab-border) bg-(--gazette-lab-bg) px-5 py-4">
              <span className="text-xs font-bold text-(--gazette-lab-accent)">{sec.callout.label}</span>
              <h5 className="text-[16px] font-bold text-ink">{sec.callout.title}</h5>
              <p className="text-[15px] leading-[1.72] text-ink">{sec.callout.text}</p>
            </aside>
          )}

          {sec.scenarios && sec.scenarios.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {sec.scenarios.map((sc, sIdx) => (
                <div
                  key={sIdx}
                  className="flex flex-col gap-1.5 rounded-[18px] border-[1.5px] border-line bg-(--gazette-card) p-4"
                >
                  <strong className="text-[14.5px] text-ink">{sc.title}</strong>
                  <p className="text-[14px] leading-[1.65] text-ink-soft">{sc.text}</p>
                </div>
              ))}
            </div>
          )}

          {sec.paragraphsAfter &&
            sec.paragraphsAfter.map((para, aIdx) => (
              <p key={`after-${aIdx}`} style={{ fontSize: `${fontSize}px` }} className="leading-[1.86]">
                {para}
              </p>
            ))}
        </section>
      ))}

      {/* Điểm chính rút ra (Mẫu 1 — đặt cuối bài đọc, ngay trước Thử áp dụng thực hành) */}
      <section
        aria-label="Điểm chính rút ra"
        className="flex flex-col gap-3.5 rounded-[22px] border-[1.5px] border-line bg-(--gazette-card) px-5 py-5 md:px-6 md:py-5.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-[17px] font-extrabold text-ink">Điểm chính rút ra</h4>
          <span className="text-xs font-bold text-ink-soft tabular-nums">
            {article.takeaways.length} ý cốt lõi của bài đọc
          </span>
        </div>
        <ol className="m-0 flex list-none flex-col p-0">
          {article.takeaways.map((point, idx) => (
            <li
              key={idx}
              className={`flex items-start gap-3.5 ${
                idx === 0 ? 'pt-0.5 pb-3' : idx === article.takeaways.length - 1 ? 'border-t-[1.5px] border-dashed border-line pt-3 pb-0' : 'border-t-[1.5px] border-dashed border-line py-3'
              }`}
            >
              <span
                className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold text-on-brand tabular-nums"
                style={{ background: article.bg }}
              >
                {idx + 1}
              </span>
              <p className="m-0 text-[15.5px] leading-[1.68] text-ink">{point}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Khung Thực hành */}
      <div className="flex flex-col gap-2.5 rounded-[22px] border-[1.5px] border-(--gazette-practice-border) bg-(--gazette-practice-bg) p-5">
        <span className="text-xs font-bold text-(--gazette-practice-accent)">Thử áp dụng thực hành</span>
        <h4 className="text-[17px] font-bold text-ink">{article.practice.title}</h4>
        <ol className="m-0 grid list-decimal gap-2 pl-5 text-[15.5px] leading-[1.68] text-ink">
          {article.practice.steps.map((step, idx) => (
            <li key={idx}>{step}</li>
          ))}
        </ol>
      </div>

      {/* Gợi ý viết nhật ký */}
      <div className="flex flex-col gap-3 rounded-[22px] border-[1.5px] border-line bg-(--gazette-card) p-5">
        <span className="text-xs font-bold text-ink-soft">Gợi ý viết nhật ký hôm nay</span>
        <p className="text-[16px] leading-[1.65] font-semibold text-ink">{article.journalPrompt}</p>
        <div>
          <Button kind="main" onClick={() => onWriteFromArticle(article)}>
            Viết nhật ký từ điều này
          </Button>
        </div>
      </div>

      {/* Thẻ Bài báo gốc tham khảo */}
      <div className="overflow-hidden rounded-[20px] border-[1.5px] border-line bg-(--gazette-card)">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] border-line bg-(--gazette-hero) px-4 py-2.5">
          <span className="text-xs font-bold text-ink-soft">Bài báo gốc tham khảo</span>
          <Button onClick={handleCopyOriginal} className="min-h-9 px-3.5 text-xs">
            {copied ? '✓ Đã sao chép tên bài gốc' : 'Sao chép tên bài gốc'}
          </Button>
        </div>
        <div className="flex flex-col gap-2 px-4.5 py-4">
          <p className="text-[15px] leading-snug font-bold text-ink">{article.original.title}</p>
          <p className="text-[13.5px] leading-relaxed text-ink-soft">
            <strong className="text-ink">Tác giả:</strong> {article.original.authors}
            <br />
            <strong className="text-ink">Năm phát hành:</strong> {article.original.year} ·{' '}
            <strong className="text-ink">Xuất bản:</strong> {article.original.journal}
          </p>
          {article.original.related && (
            <p className="mt-1 border-t border-dashed border-line pt-2.5 text-[13px] leading-relaxed text-ink-soft">
              {article.original.related}
            </p>
          )}
        </div>
      </div>

      {/* Điều hướng cuối bài */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t-[1.5px] border-line pt-3.5">
        <Button onClick={() => onOpenArticle(prevArticle.id)} className="min-h-10 px-4 text-sm tabular-nums">
          ← Số {String(prevArticle.issue).padStart(2, '0')}
        </Button>
        <Button onClick={() => onToggleSave(article.id)} className="min-h-10 px-4 text-sm">
          {isSaved ? '★ Đã lưu đọc sau' : '☆ Lưu đọc sau'}
        </Button>
        <Button onClick={() => onOpenArticle(nextArticle.id)} className="min-h-10 px-4 text-sm tabular-nums">
          Số {String(nextArticle.issue).padStart(2, '0')} →
        </Button>
      </div>

      {/* Hộp phóng to ảnh gốc bài báo */}
      {zoomedFigure && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Xem hình ảnh gốc phóng to"
          onClick={() => setZoomedFigure(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92dvh] w-full max-w-220 flex-col gap-3 overflow-auto rounded-3xl border-[1.5px] border-line bg-(--gazette-sheet) p-4 md:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <strong className="text-sm text-ink">{zoomedFigure.alt}</strong>
              <Button onClick={() => setZoomedFigure(null)} className="min-h-9 shrink-0 px-3.5 text-xs">
                Đóng ✕
              </Button>
            </div>
            <div className="flex justify-center rounded-2xl bg-white p-3">
              <img
                src={zoomedFigure.src}
                alt={zoomedFigure.alt}
                className="max-h-[70dvh] w-auto max-w-full object-contain"
              />
            </div>
            <p className="m-0 text-[13px] leading-relaxed text-ink-soft">
              <span className="text-ink">{zoomedFigure.caption}</span>
              {zoomedFigure.source && <span className="mt-1 block text-xs italic">{zoomedFigure.source}</span>}
            </p>
          </div>
        </div>
      )}
    </article>
  )
}
