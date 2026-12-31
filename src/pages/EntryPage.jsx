// Trang đọc một bài: nội dung, nút sửa và xóa, bài trước và bài sau.
import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router'
import ActionTag from '../components/ActionTag.jsx'
import CategoryTag, { LateTag } from '../components/CategoryTag.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import EntryContent from '../components/EntryContent.jsx'
import EntryTitle, { formatEntryTime } from '../components/EntryTitle.jsx'
import Flower from '../components/Flower.jsx'
import GardenLoader from '../components/GardenLoader.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import MoodScene, { getMoodTintStyle } from '../components/MoodScene.jsx'
import NotFoundEntry, { DeletedEntry } from '../components/NotFoundEntry.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { formatLongDate, fromDay, isOnTime } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { getEntryToRead, getNeighbors } from '../lib/entries.js'
import { fromRow } from '../lib/entryFields.js'
import { findCopy } from '../lib/localCopies.js'
import { useMemoriesBadge } from '../lib/MemoriesBadgeContext.jsx'
import { moveToTrash } from '../lib/trash.js'
import { useLists } from '../lib/useLists.js'

const getTitle = (entry) => entry.title.trim() || 'Không có tiêu đề'

export default function EntryPage() {
  const { user } = useAuth()
  const { lists } = useLists()
  const { refresh: refreshMemories } = useMemoriesBadge()
  const { id } = useParams()
  const navigate = useNavigate()
  const listSearch = useLocation().state?.listSearch ?? '' // bộ lọc của danh sách đã mở bài này
  const [page, setPage] = useState({ kind: 'loading' })
  const [neighbors, setNeighbors] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [loadCount, setLoadCount] = useState(0)

  useEffect(() => {
    let ignore = false
    setPage({ kind: 'loading' })
    setNeighbors(null)
    async function load() {
      try {
        const entry = await getEntryToRead(id)
        if (ignore) return
        if (!entry) setPage({ kind: 'missing' })
        else if (entry.deleted_at) setPage({ kind: 'deleted', entry })
        else if (entry._locked) setPage({ kind: 'locked', entry })
        else if (entry._corrupted) setPage({ kind: 'corrupted', entry })
        else setPage({ kind: 'ready', entry })
        window.scrollTo(0, 0)
        if (entry?.status !== 'done' || entry.deleted_at || entry._locked || entry._corrupted) return
        const found = await getNeighbors(entry).catch(() => null) // lỗi thì chỉ thiếu hai nút dưới cùng
        if (!ignore) setNeighbors(found)
      } catch (error) {
        if (!ignore) setPage({ kind: 'error', message: getDbErrorMessage(error) })
      }
    }
    load()
    return () => {
      ignore = true
    }
  }, [id, loadCount])

  async function handleDelete() {
    const message = await moveToTrash(user.id, { id, draftKey: fromRow(entry).draftKey })
    if (message) return message
    refreshMemories?.()
    navigate(`/nhat-ky?${listSearch}`, { replace: true })
  }

  const { kind, entry } = page
  if (kind === 'ready' && entry.status === 'draft') return <Navigate to={`/nhat-ky/${id}/sua`} replace />
  const mood = kind === 'ready' ? entry.mood : null
  const moodMap = new Map((lists?.moods ?? []).map((item) => [item.id, item]))
  const secondaryMoods =
    kind === 'ready'
      ? (entry.secondary_mood_ids ?? []).map((mid) => moodMap.get(mid)).filter((m) => m && m.id !== mood?.id)
      : []

  return (
    <main
      data-has-mood={mood ? 'true' : 'false'}
      style={getMoodTintStyle(mood)}
      className="mood-read relative isolate flex min-h-dvh flex-col gap-4 px-4.5 pt-[calc(24px+env(safe-area-inset-top))] pb-[calc(16px+env(safe-area-inset-bottom))] md:gap-5 md:pt-7.5 md:pr-8 md:pb-7 md:pl-[calc(272px+var(--safe-left))]"
    >
      <MoodScene mood={mood} secondaryMoods={secondaryMoods} variant="read" />
      <header className="flex items-center gap-2">
        <ActionTag
          variant="back"
          to={`/nhat-ky?${listSearch}`}
          title="Về danh sách"
          label="Về danh sách"
          className="mr-auto"
        />
        {kind === 'ready' && (
          <>
            <ActionTag
              variant="history"
              to={`/nhat-ky/${id}/ban-cu`}
              state={{ listSearch }}
              title="Bản cũ"
              label="Bản cũ"
            >
              <span className="sm:hidden">Cũ</span>
              <span className="hidden sm:inline">Bản cũ</span>
            </ActionTag>
            <ActionTag
              variant="edit"
              to={`/nhat-ky/${id}/sua`}
              state={{ listSearch }}
              title="Sửa bài"
              label="Sửa bài"
            >
              Sửa
            </ActionTag>
            <ActionTag
              variant="delete"
              label="Xóa bài"
              onClick={() => setDeleting(true)}
            >
              Xóa
            </ActionTag>
          </>
        )}
      </header>

      {kind === 'loading' && (
        <div className="py-10">
          <GardenLoader variant="card" message="Đang mở bài nhật ký…" />
        </div>
      )}
      {kind === 'error' && <LoadError message={page.message} onRetry={() => setLoadCount(loadCount + 1)} />}
      {kind === 'missing' && (
        <div>
          <NotFoundEntry />
        </div>
      )}
      {kind === 'deleted' && (
        <div>
          <DeletedEntry />
        </div>
      )}
      {kind === 'locked' && (
        <div className="max-w-160 rounded-[28px] bg-card p-6 md:p-8">
          <h1 className="text-[24px] leading-[1.3] font-semibold">Bài này đang khóa bằng chìa cũ</h1>
          <p className="mt-2 text-ink-soft">
            Bài vẫn được giữ nguyên ở dạng đã khóa và không thể sửa. Tìm thấy mã khôi phục cũ thì vào Nhật ký bấm “Nhập
            mã cũ” để mở lại.
          </p>
        </div>
      )}
      {kind === 'corrupted' && (
        <div className="max-w-160 rounded-[28px] bg-card p-6 md:p-8">
          <h1 className="text-[24px] leading-[1.3] font-semibold">Không mở khóa được bài này</h1>
          <p className="mt-2 text-ink-soft">Bài vẫn được giữ nguyên. Hãy báo người quản lý web.</p>
        </div>
      )}
      {kind === 'ready' && (
        <>
          {findCopy(user.id, id) && (
            <p className="rounded-2xl bg-highlight px-4 py-2.5 text-sm font-medium text-on-brand">
              Bài này có phần vừa sửa chưa lưu xong, mới chỉ có trên máy này.{' '}
              <Link to={`/nhat-ky/${id}/sua`} state={{ listSearch }} className="underline">
                Mở để lưu
              </Link>
            </p>
          )}
          <EntryArticle key={id} entry={entry} />
          {neighbors && <EntryNav {...neighbors} listSearch={listSearch} />}
        </>
      )}

      {deleting && (
        <ConfirmDialog
          title={`Xóa bài “${getTitle(entry)}”?`}
          confirmLabel="Xóa bài"
          onConfirm={handleDelete}
          onClose={() => setDeleting(false)}
        >
          Bài sẽ được giữ 30 ngày trong “Đã xóa gần đây”, rồi mới xóa hẳn. Nếu đây là bài duy nhất trong ngày, bông hoa
          của ngày đó cũng mất cho đến khi bạn khôi phục bài.
        </ConfirmDialog>
      )}
    </main>
  )
}

// Trên điện thoại: đầu bài căn giữa, bông hoa nhỏ nằm giữa tiêu đề và tờ giấy nội dung.
// Từ 768px: cả bài nằm trên tờ giấy dài theo nội dung, có băng dính ở cạnh trên. Từ 1024px: hoa lớn đứng trên đồi bên phải.
function EntryArticle({ entry }) {
  const { category, mood } = entry
  const isLate = !isOnTime(entry.published_at, entry.entry_date)
  const tapeColor = mood?.color ?? 'var(--tape)'
  const time = formatEntryTime(entry.published_at)
  const cleanTitle = entry.title.trim()

  return (
    <article className="relative md:max-w-[780px] md:rounded-[28px] md:bg-card md:px-9 md:py-8 lg:mr-64 xl:mr-72">
      {/* Miếng băng dính ở cạnh trên tờ giấy (từ 768px). */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-1/2 hidden h-5 w-24 -translate-x-1/2 -rotate-2 rounded-xs md:block"
        style={{ background: tapeColor }}
      />
      <div className="flex flex-col items-center gap-2 text-center md:items-start md:text-left">
        <div className="min-w-0 w-full">
          <p className="font-medium text-date md:font-semibold">{formatLongDate(fromDay(entry.entry_date))}</p>
          {time && cleanTitle ? (
            <>
              <p className="mt-1.5 text-[22px] leading-tight font-bold tabular-nums text-(--entry-time) md:text-[26px]">
                {time}
              </p>
              <h1 className="mt-1 mb-3 text-[26px] leading-[1.25] font-semibold wrap-anywhere md:text-[34px] md:font-bold">
                {cleanTitle}
              </h1>
            </>
          ) : (
            <h1 className="mt-1.5 mb-3 text-[28px] leading-[1.2] font-bold tabular-nums text-(--entry-time) md:text-[36px]">
              {time || cleanTitle || 'Không có tiêu đề'}
            </h1>
          )}
          <p className="flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
            <CategoryTag {...category} />
            {isLate && <LateTag />}
            {mood && <span className="text-sm font-semibold text-ink wrap-anywhere">{mood.name}</span>}
          </p>
        </div>
        {mood && (
          <svg
            width="100"
            height="134"
            viewBox="-36 -93 72 97"
            aria-hidden="true"
            className="-mb-2 shrink-0 lg:hidden"
          >
            <Flower {...mood} stem="var(--stem)" />
          </svg>
        )}
      </div>
      <div className="mt-2 rounded-3xl bg-card p-5.5 text-[17px] leading-[1.8] md:mt-5.5 md:rounded-none md:bg-transparent md:p-0 md:text-lg md:leading-[1.8]">
        <EntryContent content={fromRow(entry).fields.content} />
      </div>
    </article>
  )
}

function EntryNav({ older, newer, listSearch }) {
  const buttonClass =
    'press-soft inline-flex min-h-11 min-w-0 max-w-[48%] items-center gap-2 rounded-full bg-card px-4.5 text-sm font-semibold text-ink'
  return (
    <nav aria-label="Bài khác" className="mt-auto flex justify-between gap-4 pt-6">
      {older ? (
        <Link to={`/nhat-ky/${older.id}`} state={{ listSearch }} aria-label={`Bài trước: ${getTitle(older)}`} className={buttonClass}>
          <Icon name="back" size={18} />
          <span className="truncate">
            <EntryTitle title={older.title} publishedAt={older.published_at} />
          </span>
        </Link>
      ) : (
        <span className="inline-flex min-h-11 items-center rounded-full bg-card/85 px-4.5 text-sm text-ink">
          Đây là bài cũ nhất
        </span>
      )}
      {newer ? (
        <Link to={`/nhat-ky/${newer.id}`} state={{ listSearch }} aria-label={`Bài sau: ${getTitle(newer)}`} className={buttonClass}>
          <span className="truncate">
            <EntryTitle title={newer.title} publishedAt={newer.published_at} />
          </span>
          <Icon name="next" size={18} />
        </Link>
      ) : (
        <span className="inline-flex min-h-11 items-center rounded-full bg-card/85 px-4.5 text-sm text-ink">
          Đây là bài mới nhất
        </span>
      )}
    </nav>
  )
}
