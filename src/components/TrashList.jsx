// Danh sách bài hoặc thư đã xóa: khôi phục, xóa hẳn. Dùng chung cho hai phần của trang "Đã xóa gần đây".
//   load, restore(id), purge(id)   câu lệnh đọc, khôi phục, xóa hẳn
//   renderDetails(item)            các dòng dưới tiêu đề
//   getRestoredText(item)          câu nói thêm sau khi khôi phục
import { useCallback, useEffect, useState } from 'react'
import { getDaysLeft } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import Button from './Button.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import ErrorText from './ErrorText.jsx'
import LoadError from './LoadError.jsx'

const getTitle = (item) => item.title.trim() || 'Không có tiêu đề'

export default function TrashList({
  now, load, restore, purge, onChanged = () => {}, emptyText, purgeText, getRestoredText, renderDetails,
}) {
  const [items, setItems] = useState(null) // null khi chưa tải xong
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('') // lỗi khi khôi phục
  const [message, setMessage] = useState('')
  const [workingId, setWorkingId] = useState(null) // mục đang được khôi phục
  const [purging, setPurging] = useState(null) // mục đang được hỏi xóa hẳn

  const reload = useCallback(() => {
    setLoadError('')
    load().then(setItems, (loadingError) => setLoadError(getDbErrorMessage(loadingError)))
  }, [load])
  useEffect(reload, [reload])

  function removeFromList(id) {
    setItems((old) => old.filter((item) => item.id !== id))
    onChanged()
  }

  async function handleRestore(item) {
    setError('')
    setMessage('')
    setWorkingId(item.id)
    try {
      await restore(item.id)
      removeFromList(item.id)
      setMessage(`Đã khôi phục “${getTitle(item)}”.${getRestoredText(item)}`)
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
      <p role="status" className="mt-3 font-medium wrap-anywhere">
        {message}
      </p>
      <ErrorText>{error}</ErrorText>

      {loadError && <LoadError message={loadError} onRetry={reload} />}
      {!items && !loadError && <p className="mt-4 text-ink-soft">Đang tải…</p>}
      {items?.length === 0 && <p className="mt-4">{emptyText}</p>}
      <ul className="mt-3 flex flex-col gap-2.5">
        {items?.map((item) => {
          const daysLeft = getDaysLeft(item.deleted_at, now)
          return (
            <li
              key={item.id}
              className="flex flex-col gap-3 rounded-[20px] bg-card px-4 py-3.5 md:flex-row md:items-center md:gap-5 md:px-5"
            >
              <div className="min-w-0 flex-1">
                <strong className="block truncate font-semibold md:text-base">{getTitle(item)}</strong>
                {renderDetails(item)}
                <span className="block text-[13px] font-medium">
                  {daysLeft > 0 ? `Còn ${daysLeft} ngày` : 'Sắp bị xóa hẳn'}
                </span>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button onClick={() => handleRestore(item)} disabled={workingId === item.id} className="flex-1 whitespace-nowrap">
                  Khôi phục
                </Button>
                <Button onClick={() => setPurging(item)} className="flex-1 whitespace-nowrap text-error">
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
          {purgeText}
        </ConfirmDialog>
      )}
    </>
  )
}
