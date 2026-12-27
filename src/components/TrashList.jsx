// Danh sách bài hoặc thư đã xóa: khôi phục (có bay lên khi không giảm chuyển động), xóa hẳn.
// Dùng chung cho hai phần của trang "Đã xóa gần đây".
import { useCallback, useEffect, useState } from 'react'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import ConfirmDialog from './ConfirmDialog.jsx'
import ErrorText from './ErrorText.jsx'
import LoadError from './LoadError.jsx'
import TrashCard from './TrashCard.jsx'

const getTitle = (item) => item.title.trim() || 'Không có tiêu đề'

export default function TrashList({
  kind,
  now,
  load,
  restore,
  purge,
  onChanged = () => {},
  onCountChange,
  emptyTitle,
  emptyText,
  purgeText,
  getRestoredText,
  renderDetails,
}) {
  const [items, setItems] = useState(null) // null khi chưa tải xong
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('') // lỗi khi khôi phục
  const [message, setMessage] = useState('')
  const [workingId, setWorkingId] = useState(null) // mục đang được khôi phục
  const [leavingIds, setLeavingIds] = useState(() => new Set()) // thẻ đang bay lên sau khi khôi phục
  const [purging, setPurging] = useState(null) // mục đang được hỏi xóa hẳn

  const reload = useCallback(() => {
    setLoadError('')
    load().then(setItems, (loadingError) => setLoadError(getDbErrorMessage(loadingError)))
  }, [load])
  useEffect(reload, [reload])

  useEffect(() => {
    if (items && onCountChange) onCountChange(items.length)
  }, [items, onCountChange])

  function removeFromList(id) {
    setItems((old) => (old ? old.filter((item) => item.id !== id) : old))
    onChanged()
  }

  async function handleRestore(item) {
    setError('')
    setMessage('')
    setWorkingId(item.id)
    try {
      await restore(item.id)
      setMessage(`Đã khôi phục “${getTitle(item)}”.${getRestoredText(item)}`)
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      if (reduceMotion) {
        removeFromList(item.id)
      } else {
        setLeavingIds((old) => new Set(old).add(item.id))
        setTimeout(() => {
          setLeavingIds((old) => {
            const next = new Set(old)
            next.delete(item.id)
            return next
          })
          removeFromList(item.id)
        }, 480)
      }
    } catch (restoreError) {
      setError(getDbErrorMessage(restoreError))
    }
    setWorkingId(null)
  }

  async function handlePurge() {
    setMessage('')
    try {
      await purge(purging.id)
    } catch (purgeError) {
      return getDbErrorMessage(purgeError)
    }
    removeFromList(purging.id)
    setPurging(null)
  }

  return (
    <>
      <p role="status" className="mt-3 font-medium wrap-anywhere empty:hidden">
        {message}
      </p>
      <ErrorText inCard>{error}</ErrorText>

      {loadError && <LoadError message={loadError} onRetry={reload} inCard />}
      {!items && !loadError && <p className="mt-4 font-medium">Đang tải…</p>}
      {items?.length === 0 && (
        <div className="mt-4 max-w-[430px] rounded-[28px] bg-card p-6.5">
          <h2 className="text-[17px] font-semibold">{emptyTitle}</h2>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">{emptyText}</p>
        </div>
      )}
      {items && items.length > 0 && (
        <div className="mt-4 grid max-w-[940px] grid-cols-[repeat(auto-fill,minmax(min(100%,270px),1fr))] gap-5.5">
          {items.map((item, index) => (
            <TrashCard
              key={item.id}
              item={item}
              index={index}
              kind={kind}
              title={getTitle(item)}
              details={renderDetails(item)}
              now={now}
              leaving={leavingIds.has(item.id)}
              restoring={workingId === item.id}
              onRestore={() => handleRestore(item)}
              onPurge={() => setPurging(item)}
            />
          ))}
        </div>
      )}

      {purging && (
        <ConfirmDialog
          title={`Xóa hẳn “${getTitle(purging)}”?`}
          confirmLabel="Xóa hẳn"
          onConfirm={handlePurge}
          onClose={() => setPurging(null)}
        >
          {purgeText}
        </ConfirmDialog>
      )}
    </>
  )
}
