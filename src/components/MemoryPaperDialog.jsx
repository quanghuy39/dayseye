// Hộp thoại tờ giấy kẻ dòng khi rút hoặc mở một tờ kỷ niệm (mục 2.24).
// Thông báo ghim/lỗi đặt ngay bên trong hộp để nổi rõ phía trên lớp nền tối.
import { Link } from 'react-router'
import { formatShortDay } from '../lib/dates.js'
import { formatMemoryAge } from '../lib/memoryMath.js'
import Button from './Button.jsx'
import EntryTitle from './EntryTitle.jsx'
import { MemoryFlower } from './MemoriesJar.jsx'

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M8 3h8l-1 7 3 3H6l3-3zM12 13v8" />
    </svg>
  )
}

export default function MemoryPaperDialog({
  dialogRef,
  today,
  openNote,
  noteLoading,
  noteError,
  pinNotice,
  pinnedKeys,
  pinBusy,
  onPull,
  onTogglePin,
}) {
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="memory-paper-title"
      onClick={(e) => {
        if (e.target === dialogRef.current) dialogRef.current.close()
      }}
      className="m-auto w-[min(560px,calc(100vw-28px))] max-w-none overflow-visible border-0 bg-transparent p-0 text-[#23211d] backdrop:bg-[#0c1f2499]"
    >
      <div className="memo-paper relative max-h-[86vh] overflow-auto rounded-[8px] px-6 pt-7 pb-6 shadow-[0_18px_50px_rgb(0_0_0/0.32)] sm:px-8.5">
        <button
          type="button"
          aria-label="Đóng"
          onClick={() => dialogRef.current?.close()}
          className="absolute top-2.5 right-2.5 flex size-11 items-center justify-center rounded-full text-2xl hover:bg-[#f1eddd]"
        >
          ×
        </button>

        {noteLoading ? (
          <p className="py-8 text-center text-[#6b675f]">Đang mở tờ giấy…</p>
        ) : noteError ? (
          <div className="py-4">
            <p className="font-semibold text-[#a5301f]">{noteError}</p>
            <div className="mt-4 flex gap-2.5 bg-[#fffdf6] pt-2">
              <Button onClick={onPull}>Rút tờ khác</Button>
              <Button onClick={() => dialogRef.current?.close()}>Đóng</Button>
            </div>
          </div>
        ) : openNote ? (
          <>
            <div className="flex items-center gap-4 bg-[#fffdf6] pb-1.5">
              <MemoryFlower mood={openNote.mood} size={64} />
              <div className="min-w-0 pr-8">
                <small className="block text-[14px] text-[#6b675f]">
                  {openNote.kind === 'answer' ? 'Câu hỏi ngày' : 'Nhật ký ngày'}{' '}
                  {formatShortDay(openNote.date)}/{openNote.date.slice(0, 4)}, {formatMemoryAge(openNote.date, today)}
                </small>
                <h2 id="memory-paper-title" className="text-[22px] leading-[1.3] font-bold">
                  {openNote.kind === 'entry' ? (
                    <EntryTitle title={openNote.title} publishedAt={openNote.publishedAt} />
                  ) : (
                    openNote.title
                  )}
                </h2>
              </div>
            </div>

            {openNote.kind === 'entry' ? (
              <p
                className="mt-2 max-h-[170px] overflow-hidden text-[17px] leading-[34px] whitespace-pre-wrap"
                style={{
                  maskImage: 'linear-gradient(#000 62%, transparent)',
                  WebkitMaskImage: 'linear-gradient(#000 62%, transparent)',
                }}
              >
                {openNote.text || 'Bài viết chưa có chữ.'}
              </p>
            ) : (
              <p className="mt-2 max-h-[260px] overflow-y-auto text-[17px] leading-[34px] whitespace-pre-wrap">
                {openNote.text}
              </p>
            )}

            {pinNotice && (
              <p
                role="alert"
                className="mt-3 rounded-xl bg-[#23211d] px-4 py-2 text-sm font-semibold text-[#fffdf6]"
              >
                {pinNotice}
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-2.5 bg-[#fffdf6] pt-2.5">
              {openNote.kind === 'entry' && (
                <Link
                  to={`/nhat-ky/${openNote.id}`}
                  className="press-main inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-5 font-semibold text-[#23211d]"
                >
                  Đọc cả bài
                </Link>
              )}
              <button
                type="button"
                onClick={onPull}
                className="press-plain inline-flex min-h-11 items-center justify-center rounded-full border-[1.5px] border-[#dad7cd] bg-[#fffdf6] px-5 font-semibold hover:bg-[#f1eddd]"
              >
                Rút tờ khác
              </button>
              <button
                type="button"
                disabled={pinBusy}
                aria-pressed={pinnedKeys.includes(openNote.key)}
                onClick={() => onTogglePin(openNote)}
                className="press-plain inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border-[1.5px] border-[#dad7cd] bg-[#fffdf6] px-4.5 font-semibold hover:bg-[#f1eddd] disabled:opacity-50"
              >
                <PinIcon />
                {pinnedKeys.includes(openNote.key) ? 'Bỏ ghim' : 'Ghim lại'}
              </button>
            </div>
          </>
        ) : null}
      </div>
    </dialog>
  )
}
