// Trang "Đã xóa gần đây": khôi phục hoặc xóa hẳn các bài đã xóa trong 30 ngày qua.
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import Button from '../components/Button.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import ErrorText from '../components/ErrorText.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import SimplePage from '../components/SimplePage.jsx'
import { formatLongDate, fromDay, getDaysLeft } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { getTrash, purgeEntry, restoreEntry } from '../lib/entries.js'
import { useNow } from '../lib/useNow.js'

const getTitle = (entry) => entry.title.trim() || 'Không có tiêu đề'

export default function TrashPage() {
  const now = useNow()
  const [entries, setEntries] = useState(null) // null khi chưa tải xong
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('') // lỗi khi khôi phục
  const [message, setMessage] = useState('')
  const [workingId, setWorkingId] = useState(null) // bài đang được khôi phục
  const [purging, setPurging] = useState(null) // bài đang được hỏi xóa hẳn

  const load = useCallback(() => {
    setLoadError('')
    getTrash().then(setEntries, (loadingError) => setLoadError(getDbErrorMessage(loadingError)))
  }, [])
  useEffect(load, [load])

  const removeFromList = (id) => setEntries((old) => old.filter((entry) => entry.id !== id))

  async function handleRestore(entry) {
    setError('')
    setMessage('')
    setWorkingId(entry.id)
    try {
      await restoreEntry(entry.id)
      removeFromList(entry.id)
      setMessage(`Đã khôi phục “${getTitle(entry)}”${entry.status === 'draft' ? ' vào danh sách bản nháp' : ''}.`)
    } catch (restoreError) {
      setError(getDbErrorMessage(restoreError))
    }
    setWorkingId(null)
  }

  async function handlePurge() {
    setMessage('')
    try {
      await purgeEntry(purging.id)
    } catch (purgeError) {
      return getDbErrorMessage(purgeError)
    }
    removeFromList(purging.id)
    setPurging(null)
  }

  return (
    <SimplePage title="Đã xóa gần đây" message="Bài đã xóa được giữ 30 ngày, sau đó mất hẳn.">
      <Link to="/nhat-ky" className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium">
        <Icon name="back" size={18} />
        Về danh sách nhật ký
      </Link>
      <p role="status" className="font-medium wrap-anywhere">
        {message}
      </p>
      <ErrorText>{error}</ErrorText>

      {loadError && <LoadError message={loadError} onRetry={load} />}
      {!entries && !loadError && <p className="mt-4 text-ink-soft">Đang tải…</p>}
      {entries?.length === 0 && <p className="mt-4">Không có bài nào.</p>}
      <ul className="mt-5 flex flex-col gap-2.5">
        {entries?.map((entry) => {
          const daysLeft = getDaysLeft(entry.deleted_at, now)
          return (
            <li
              key={entry.id}
              className="flex flex-col gap-3 rounded-[20px] bg-card px-4 py-3.5 md:flex-row md:items-center md:gap-5 md:px-5"
            >
              <div className="min-w-0 flex-1">
                <strong className="block truncate font-semibold md:text-base">{getTitle(entry)}</strong>
                <span className="block truncate text-sm text-ink-soft">{entry.content_text}</span>
                <span className="block text-[13px] text-ink-soft">
                  {entry.status === 'draft' && 'Bản nháp, '}
                  {formatLongDate(fromDay(entry.entry_date))}
                </span>
                <span className="block text-[13px] font-medium">
                  {daysLeft > 0 ? `Còn ${daysLeft} ngày` : 'Sắp bị xóa hẳn'}
                </span>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button onClick={() => handleRestore(entry)} disabled={workingId === entry.id} className="flex-1 whitespace-nowrap">
                  Khôi phục
                </Button>
                <Button onClick={() => setPurging(entry)} className="flex-1 whitespace-nowrap text-error">
                  Xóa hẳn
                </Button>
              </div>
            </li>
          )
        })}
      </ul>

      {purging && (
        <ConfirmDialog
          title={`Xóa hẳn “${getTitle(purging)}”?`}
          confirmLabel="Xóa hẳn"
          onConfirm={handlePurge}
          onClose={() => setPurging(null)}
        >
          Bài và các bản cũ của bài sẽ mất hẳn, không khôi phục được.
        </ConfirmDialog>
      )}
    </SimplePage>
  )
}
