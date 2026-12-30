// Danh sách mọi câu đã trả lời, tải từng phần. Bấm một câu thì mở hộp xem đầy đủ, có nút sửa.
import { useEffect, useState } from 'react'
import { formatDayLabel } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { ANSWER_PAGE_SIZE, listAnswers } from '../lib/questions.js'
import Button from './Button.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import Icon from './Icon.jsx'
import LoadError from './LoadError.jsx'

export default function AnsweredList({ savedCount, today, onEdit }) {
  const [answers, setAnswers] = useState(null) // null khi chưa tải xong
  const [total, setTotal] = useState(0)
  const [size, setSize] = useState(ANSWER_PAGE_SIZE) // số câu cần hiện, bấm "Xem thêm" thì tăng
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [viewing, setViewing] = useState(null)

  // Bấm "Xem thêm" thì chỉ tải phần còn thiếu. Vừa lưu một câu thì tải lại từ đầu.
  const [loadedFor, setLoadedFor] = useState(savedCount)
  const isStale = loadedFor !== savedCount
  const loadedCount = isStale || !answers ? 0 : answers.length

  useEffect(() => {
    if (loadedCount >= size) return
    let ignore = false
    setError('')
    listAnswers(loadedCount, size - loadedCount).then(
      (result) => {
        if (ignore) return
        setAnswers((old) => {
          if (loadedCount === 0) return result.answers
          // Câu vừa được trả lời ở máy khác có thể đẩy một câu sang phần sau, nên bỏ câu đã có.
          return [...old, ...result.answers.filter((answer) => !old.some((item) => item.id === answer.id))]
        })
        setTotal(result.total)
        setLoadedFor(savedCount)
      },
      (loadError) => {
        if (!ignore) setError(getDbErrorMessage(loadError))
      },
    )
    return () => {
      ignore = true
    }
    // loadedCount đổi sau mỗi lần tải nên không nằm trong danh sách này.
  }, [size, savedCount, retryCount])

  const hasMore = answers && answers.length < total

  return (
    <aside className="relative rounded-3xl bg-card px-5.5 pt-5.5 pb-3 md:rounded-[28px]">
      <h2 className="mb-3 text-[17px] font-semibold">Đã trả lời</h2>
      {!answers && !error && <p className="mb-3 text-ink-soft">Đang tải…</p>}
      {answers?.length === 0 && <p className="mb-3 text-ink-soft">Bạn chưa trả lời câu nào.</p>}
      <ul>
        {answers?.map((answer) => (
          <li key={answer.id} className="border-t border-line">
            <button
              type="button"
              onClick={() => setViewing(answer)}
              className="press-soft -mx-2 block w-[calc(100%+16px)] rounded-2xl px-2 py-3.5 text-left"
            >
              <span className="block text-[13px] text-ink-soft">{formatDayLabel(answer.question_date, today)}</span>
              <strong className="block leading-[1.4] font-semibold">{answer.question.text}</strong>
            </button>
          </li>
        ))}
      </ul>
      {error && <LoadError message={error} onRetry={() => setRetryCount(retryCount + 1)} />}
      {hasMore && !error && (
        <Button onClick={() => setSize(answers.length + ANSWER_PAGE_SIZE)} className="mt-1 mb-2 w-full">
          Xem thêm
        </Button>
      )}

      {viewing && (
        <Dialog title={viewing.question.text} onClose={() => setViewing(null)}>
          <p className="-mt-1 text-ink-soft">{formatDayLabel(viewing.question_date, today)}</p>
          <p className="max-h-[50dvh] overflow-y-auto text-base leading-[1.7] whitespace-pre-wrap wrap-anywhere">
            {viewing._locked
              ? 'Câu trả lời này đang khóa bằng chìa cũ.'
              : viewing._corrupted
                ? 'Không mở khóa được câu trả lời này.'
                : viewing.content}
          </p>
          <DialogButtons>
            {!viewing._locked && !viewing._corrupted && (
              <Button
                onClick={() => {
                  setViewing(null)
                  onEdit(viewing.question_date)
                }}
              >
                <Icon name="edit" size={18} />
                Sửa câu trả lời
              </Button>
            )}
            <Button kind="main" autoFocus onClick={() => setViewing(null)}>
              Đóng
            </Button>
          </DialogButtons>
        </Dialog>
      )}
    </aside>
  )
}
