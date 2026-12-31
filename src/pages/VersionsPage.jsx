// Trang "Bản cũ" của một bài: xem các bản trước khi sửa trong 30 ngày qua và khôi phục.
import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import Button from '../components/Button.jsx'
import Dialog, { DialogButtons } from '../components/Dialog.jsx'
import EntryContent from '../components/EntryContent.jsx'
import ErrorText from '../components/ErrorText.jsx'
import GardenLoader from '../components/GardenLoader.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import NotFoundEntry, { DeletedEntry } from '../components/NotFoundEntry.jsx'
import SimplePage from '../components/SimplePage.jsx'
import { formatDayLabel, formatTime, toDay } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { getEntryToRead, getVersions, restoreVersion } from '../lib/entries.js'
import { fromRow } from '../lib/entryFields.js'
import { goBack } from '../lib/goBack.js'
import { useNow } from '../lib/useNow.js'

const getTitle = (item) => {
  if (item._locked) return 'Đang khóa bằng chìa cũ'
  if (item._corrupted) return 'Không mở khóa được bản này'
  return item.title.trim() || 'Không có tiêu đề'
}

export default function VersionsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const listSearch = useLocation().state?.listSearch
  const today = toDay(useNow())
  const [page, setPage] = useState({ kind: 'loading' })
  const [selected, setSelected] = useState(null) // bản đang xem trước
  const [loadCount, setLoadCount] = useState(0)

  useEffect(() => {
    let ignore = false
    async function load() {
      setPage({ kind: 'loading' })
      try {
        const entry = await getEntryToRead(id)
        const versions = entry ? await getVersions(id) : []
        if (ignore) return
        if (!entry) setPage({ kind: 'missing' })
        else setPage({ kind: entry.deleted_at ? 'deleted' : 'ready', entry, versions })
      } catch (error) {
        if (!ignore) setPage({ kind: 'error', message: getDbErrorMessage(error) })
      }
    }
    load()
    return () => {
      ignore = true
    }
  }, [id, loadCount])

  // Hiện giờ viết của từng bản, ví dụ "Hôm nay, 25/12 lúc 08:42".
  function getTimeLabel(version) {
    const savedAt = new Date(version.saved_at)
    return `${formatDayLabel(toDay(savedAt), today)} lúc ${formatTime(savedAt)}`
  }

  async function handleRestore() {
    try {
      await restoreVersion(selected.id)
    } catch (error) {
      return getDbErrorMessage(error)
    }
    // Trang đọc tự chuyển sang trang viết nếu bài là bản nháp.
    navigate(`/nhat-ky/${id}`, { replace: true, state: { listSearch } })
  }

  const { kind, entry, versions } = page
  if (kind === 'missing') return <SimplePage title="Bản cũ" message=""><div className="mt-5"><NotFoundEntry /></div></SimplePage>
  if (kind === 'deleted') return <SimplePage title="Bản cũ" message=""><div className="mt-5"><DeletedEntry /></div></SimplePage>

  return (
    <SimplePage
      title="Bản cũ"
      message={entry ? `Của bài “${getTitle(entry)}”. Mỗi bản được giữ 30 ngày.` : '\u00a0'}
    >
      <button
        type="button"
        onClick={() => goBack(navigate, `/nhat-ky/${id}`)}
        className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium"
      >
        <Icon name="back" size={18} />
        Quay lại bài
      </button>
      {kind === 'loading' && (
        <div className="mt-6">
          <GardenLoader variant="card" compact message="Đang tải các bản cũ…" />
        </div>
      )}
      {kind === 'error' && <LoadError message={page.message} onRetry={() => setLoadCount(loadCount + 1)} />}
      {versions?.length === 0 && (
        <p className="mt-5">Bài này chưa có bản cũ. Khi bạn sửa bài, bản trước lúc sửa sẽ nằm ở đây.</p>
      )}
      <ul className="mt-5 flex flex-col gap-2.5">
        {versions?.map((version) => (
          <li key={version.id}>
            <button
              type="button"
              onClick={() => setSelected(version)}
              className="press-soft block w-full rounded-[20px] bg-card px-4 py-3.5 text-left md:px-5"
            >
              <span className="block font-semibold">{getTimeLabel(version)}</span>
              <span className="block truncate">{getTitle(version)}</span>
              <span className="block truncate text-sm text-ink-soft">
                {version._locked
                  ? 'Bản cũ này đang khóa bằng chìa cũ.'
                  : version._corrupted
                    ? 'Không mở khóa được bản cũ này.'
                    : version.content_text}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {selected && (
        <PreviewDialog
          version={selected}
          entryLocked={Boolean(entry?._locked || entry?._corrupted)}
          timeLabel={getTimeLabel(selected)}
          onRestore={handleRestore}
          onClose={() => setSelected(null)}
        />
      )}
    </SimplePage>
  )
}

// Xem trước một bản. onRestore trả về câu báo lỗi, hoặc không trả về gì khi thành công.
function PreviewDialog({ version, entryLocked, timeLabel, onRestore, onClose }) {
  const [error, setError] = useState('')
  const [working, setWorking] = useState(false)
  const blocked = Boolean(entryLocked || version._locked || version._corrupted)

  async function handleRestore() {
    if (blocked) return
    setError('')
    setWorking(true)
    setError((await onRestore()) ?? '')
    setWorking(false)
  }

  return (
    <Dialog title={getTitle(version)} onClose={onClose}>
      <p className="text-ink-soft">Bản viết {timeLabel.toLowerCase()}</p>
      {version._locked ? (
        <p className="text-ink-soft">Bản cũ này đang khóa bằng chìa cũ, không thể xem hay khôi phục.</p>
      ) : version._corrupted ? (
        <p className="text-ink-soft">Không mở khóa được bản cũ này. Bản vẫn được giữ nguyên.</p>
      ) : (
        <div className="max-h-[45dvh] overflow-y-auto rounded-[18px] bg-page px-4.5 py-4 text-[17px] leading-[1.7]">
          <EntryContent content={fromRow(version).fields.content} />
        </div>
      )}
      {!blocked && (
        <p className="text-sm text-ink-soft">Khi khôi phục, bản đang có của bài cũng được cất vào “Bản cũ”.</p>
      )}
      <ErrorText>{error}</ErrorText>
      <DialogButtons>
        <Button onClick={onClose}>Đóng</Button>
        {!blocked && (
          <Button kind="main" onClick={handleRestore} disabled={working}>
            Khôi phục bản này
          </Button>
        )}
      </DialogButtons>
    </Dialog>
  )
}
