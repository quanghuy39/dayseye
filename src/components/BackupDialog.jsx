// Hộp "Tải về máy": gom dữ liệu, hiện số lượng để đối chiếu, rồi cho tải từng file.
// Chỉ khi gom đủ mới có nút tải file.
import { useEffect, useState } from 'react'
import { useAuth } from '../lib/AuthContext.jsx'
import { contentToHtml } from '../lib/contentToHtml.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { gatherData } from '../lib/exportData.js'
import { buildHtml, buildJson, countItems, getFileName } from '../lib/exportFiles.js'
import { listUnsaved } from '../lib/unsaved.js'
import { saveAllDrafts } from '../lib/useDraftSaver.js'
import Button from './Button.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import ErrorText from './ErrorText.jsx'
import Icon from './Icon.jsx'
import UnsavedList from './UnsavedList.jsx'

const TITLES = { gathering: 'Đang gom dữ liệu', error: 'Chưa gom được dữ liệu', ready: 'Đã gom xong' }

// Đưa một chuỗi cho trình duyệt tải về thành file.
function downloadFile(fileName, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60 * 1000) // chờ trình duyệt lấy xong rồi mới bỏ
}

export default function BackupDialog({ onClose }) {
  const { user, profile } = useAuth()
  const [state, setState] = useState({ kind: 'gathering', done: 0, total: 0 })
  const [tryCount, setTryCount] = useState(0)
  const [message, setMessage] = useState('')

  // Đóng hộp hoặc bấm Hủy thì hộp không còn được vẽ, hàm dọn ở cuối chạy và kết quả đến muộn bị bỏ.
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function gather() {
      setState({ kind: 'gathering', done: 0, total: 0 })
      try {
        const allSaved = await saveAllDrafts() // chữ vừa gõ xong thì đưa lên Supabase trước
        const unsaved = listUnsaved(user.id)
        const data = await gatherData({
          signal,
          onProgress: (progress) => setState({ kind: 'gathering', ...progress }),
        })
        if (!signal.aborted) {
          setState({ kind: 'ready', data, date: new Date(), unsaved, hasUnsaved: !allSaved || unsaved.length > 0 })
        }
      } catch (error) {
        if (!signal.aborted) setState({ kind: 'error', message: getDbErrorMessage(error) })
      }
    }
    gather()
    return () => controller.abort()
  }, [tryCount, user.id])

  function handleDownload(extension) {
    const { data, date } = state
    const options = { name: profile.display_name ?? '', date, toHtml: contentToHtml }
    const fileName = getFileName(date, extension)
    if (extension === 'html') downloadFile(fileName, buildHtml(data, options), 'text/html')
    else downloadFile(fileName, buildJson(data, options), 'application/json')
    setMessage(`Đã đưa ${fileName} cho trình duyệt tải về. Hãy mở thử file trong thư mục tải về của máy.`)
  }

  return (
    <Dialog title={TITLES[state.kind]} onClose={onClose}>
      {state.kind === 'gathering' && (
        <>
          <div
            role="progressbar"
            aria-label="Tiến độ"
            aria-valuemin={0}
            aria-valuemax={state.total}
            aria-valuenow={state.done}
            className="h-3 overflow-hidden rounded-full bg-line"
          >
            <div className="h-full bg-brand" style={{ width: `${(state.done / (state.total || 1)) * 100}%` }} />
          </div>
          <p className="text-ink-soft">
            {state.total > 0 ? `Đã lấy ${state.done} trên ${state.total} mục.` : 'Đang đếm…'} Đừng đóng trang này.
          </p>
          <DialogButtons>
            <Button onClick={onClose}>Hủy</Button>
          </DialogButtons>
        </>
      )}

      {state.kind === 'error' && (
        <>
          <ErrorText>{state.message}</ErrorText>
          <p className="text-ink-soft">Chưa có file nào được tạo, vì dữ liệu còn thiếu.</p>
          <DialogButtons>
            <Button onClick={onClose}>Đóng</Button>
            <Button kind="main" autoFocus onClick={() => setTryCount(tryCount + 1)}>
              Thử lại
            </Button>
          </DialogButtons>
        </>
      )}

      {state.kind === 'ready' && (
        <>
          <Summary data={state.data} />
          {state.hasUnsaved && (
            <div role="alert" className="rounded-2xl border-[1.5px] border-error px-4 py-3">
              <p className="font-semibold">Còn chữ chưa có trong file</p>
              <p className="text-sm text-ink-soft">
                Những chữ này mới chỉ giữ tạm trên máy này. Mở ra, chờ tự lưu xong rồi tải lại.
              </p>
              <UnsavedList items={state.unsaved} onOpen={onClose} />
            </div>
          )}
          <p className="text-sm text-ink-soft">
            {state.data.unopenedCount > 0 && `${state.data.unopenedCount} thư chưa mở không có nội dung trong file. `}
            {((state.data.lockedCounts?.entries ?? 0) > 0 || (state.data.lockedCounts?.letters ?? 0) > 0) &&
              `${state.data.lockedCounts.entries} bài và ${state.data.lockedCounts.letters} thư không có trong file vì đang khóa bằng chìa cũ. `}
            Ai có file đều đọc được, hãy cất ở chỗ riêng tư.
          </p>
          <Button kind="main" autoFocus onClick={() => handleDownload('html')}>
            <Icon name="download" />
            File để đọc (.html)
          </Button>
          <Button onClick={() => handleDownload('json')}>
            <Icon name="download" />
            File lưu trữ (.json)
          </Button>
          <Button onClick={onClose}>Đóng</Button>
          <p role="status" className="text-sm text-ink-soft empty:hidden wrap-anywhere">
            {message}
          </p>
        </>
      )}
    </Dialog>
  )
}

function Summary({ data }) {
  const counts = countItems(data)
  const items = [
    [counts.entries, 'bài nhật ký'],
    [counts.answers, 'câu trả lời'],
    [counts.letters, 'thư đã mở'],
    [counts.drafts, 'bản nháp'],
    [counts.notes, 'lời nhắc'],
    [counts.achievements, 'thành tựu'],
  ]
  return (
    <ul className="grid grid-cols-2 gap-2">
      {items.map(([count, label]) => (
        <li key={label} className="rounded-2xl bg-(--answer-field) px-3.5 py-2.5 text-sm">
          <strong className="block text-[22px] leading-[1.2]">{count}</strong>
          {label}
        </li>
      ))}
    </ul>
  )
}
