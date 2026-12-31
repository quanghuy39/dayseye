// Trang nhất của "Vườn tâm trí" (Mẫu B): thanh lọc phân loại cố định màu, tìm kiếm, bài nổi bật và lưới 2 cột.
import Button from './Button.jsx'
import { ArticleArt } from './GazetteArt.jsx'

export default function GazetteFront({
  cats,
  cat,
  onSelectCat,
  query,
  onQueryChange,
  lead,
  shown,
  filteredTotal,
  remaining,
  localSaved,
  onOpenArticle,
  onPrefetchCat,
  onToggleSave,
  onLoadMore,
}) {
  return (
    <>
      <div className="mb-4.5 flex flex-wrap items-center justify-between gap-2.5 border-b-[1.5px] border-line pb-3.5">
        <div role="group" aria-label="Phân loại báo" className="flex flex-wrap gap-1.5">
          {cats.map((item) => {
            const active = item.id === cat
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectCat(item.id)}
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
            onChange={(e) => onQueryChange(e.target.value)}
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
              <Button
                kind="main"
                onClick={() => onOpenArticle(lead.id)}
                onMouseEnter={() => onPrefetchCat?.(lead.cat)}
                onFocus={() => onPrefetchCat?.(lead.cat)}
              >
                Đọc bài này
              </Button>
              <Button onClick={() => onToggleSave(lead.id)} className="min-h-11 px-4 text-sm">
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
            Đang hiện {shown.length + 1} / {filteredTotal} bài
          </div>
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-4">
            {shown.map((article) => (
              <button
                key={article.id}
                type="button"
                onClick={() => onOpenArticle(article.id)}
                onMouseEnter={() => onPrefetchCat?.(article.cat)}
                onFocus={() => onPrefetchCat?.(article.cat)}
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
          <Button onClick={onLoadMore}>Xem thêm bài báo (còn {remaining} bài)</Button>
        </div>
      )}
    </>
  )
}
