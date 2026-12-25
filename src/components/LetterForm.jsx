// Phần viết thư: tiêu đề, nội dung, ngày mở, bỏ nháp và niêm phong. Việc lưu nháp do draftSaver.js lo.
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { addDays, addMonths, formatFullDay, isAllowedOpenDay, toDay } from '../lib/dates.js'
import { goBack } from '../lib/goBack.js'
import { useDraftSaver } from '../lib/useDraftSaver.js'
import { useNow } from '../lib/useNow.js'
import Button, { IconButton } from './Button.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import { DateButton } from './DayPicker.jsx'
import DraftNotice, { getDraftStatus } from './DraftNotice.jsx'
import ErrorText from './ErrorText.jsx'
import Icon from './Icon.jsx'
import { SealDialog } from './LetterDialogs.jsx'
import { Notice } from './SaveNotice.jsx'

const QUICK_DAYS = [
  { months: 1, label: '1 tháng nữa' },
  { months: 6, label: '6 tháng nữa' },
  { months: 12, label: '1 năm nữa' },
]

export default function LetterForm({ start, onReopen }) {
  const navigate = useNavigate()
  const today = toDay(useNow())
  const { saver, saveState, fields, change, applySaved } = useDraftSaver({ kind: 'letter' }, start)
  const [message, setMessage] = useState('')
  const [dialog, setDialog] = useState(null) // 'seal' hoặc 'discard'
  // Đã gửi lệnh niêm phong mà chưa biết kết quả. Lúc này khóa ô chữ: nếu thư đã niêm phong rồi
  // thì phần sửa thêm sẽ mất mà không ai biết.
  const [unknown, setUnknown] = useState(Boolean(start.sealing))
  const [working, setWorking] = useState(false)

  const openDay = fields.open_date
  const isPast = openDay && !isAllowedOpenDay(openDay, today)

  function edit(newFields) {
    setMessage('')
    change(newFields)
  }

  function handleOtherDay(value) {
    if (isAllowedOpenDay(value, today)) edit({ open_date: value })
    // Đang gõ dở năm bằng bàn phím thì giá trị là năm 0002, 0020... nên chưa báo vội.
    else if (value >= '1900') setMessage('Ngày mở sớm nhất là ngày mai.')
  }

  function handleAskSeal() {
    if (!fields.title.trim()) setMessage('Hãy viết tiêu đề cho thư.')
    else if (!fields.content.trim()) setMessage('Hãy viết nội dung thư.')
    else if (!openDay) setMessage('Hãy chọn ngày mở thư.')
    else if (isPast) setMessage('Ngày mở đã chọn không còn dùng được. Hãy chọn lại, sớm nhất là ngày mai.')
    else setDialog('seal')
  }

  async function handleSeal() {
    setMessage('')
    setWorking(true)
    const result = await saver.seal()
    setWorking(false)
    setDialog(null)
    setUnknown(result.kind === 'unknown')
    if (result.kind === 'error') setMessage(`Thư chưa được niêm phong. ${result.message}`)
    if (result.kind === 'sealed') {
      const text = `Đã niêm phong “${fields.title.trim()}”. Thư sẽ mở được vào ngày ${formatFullDay(openDay)}.`
      navigate('/thu', { replace: true, state: { message: text } })
    }
  }

  function handleBack() {
    if (saver.isSafeToLeave()) goBack(navigate, '/thu')
    else setMessage('Chưa lưu được và cũng chưa giữ tạm được. Hãy đợi có mạng rồi thử lại.')
  }

  const isBlank = !fields.title.trim() && !fields.content.trim()
  let status = getDraftStatus(saveState)
  if (unknown) status = ''
  else if (isBlank && saver.hasDraft()) status = 'Thư đang trống. Nháp cũ vẫn được giữ, muốn bỏ thì bấm “Bỏ nháp”.'

  return (
    <>
      <header className="flex flex-wrap items-center gap-x-3.5 gap-y-3">
        <IconButton label="Quay lại" onClick={handleBack} className="bg-card">
          <Icon name="back" />
        </IconButton>
        <h1 className="min-w-0 flex-1 text-xl leading-[1.3] font-semibold md:text-2xl">Viết thư cho tương lai</h1>
        <p aria-live="polite" className="order-last w-full text-sm text-ink-soft empty:hidden xl:order-none xl:w-auto xl:max-w-90">
          {status}
        </p>
        {!unknown && (
          <Button kind="main" onClick={handleAskSeal} disabled={working} className="px-5 whitespace-nowrap md:px-6">
            <Icon name="lock" size={18} />
            Niêm phong<span className="-ml-1 hidden md:inline">thư</span>
          </Button>
        )}
      </header>

      <div className="mt-3 flex flex-col gap-2.5 empty:hidden">
        {unknown ? (
          <Notice
            className=""
            text="Chưa biết thư đã được niêm phong chưa, vì mất mạng đúng lúc gửi. Chữ vẫn được giữ trên máy này. Bấm thử lại khi có mạng, không lo bị thành hai thư."
          >
            <Button onClick={handleSeal} disabled={working}>
              {working ? 'Đang thử lại…' : 'Thử lại'}
            </Button>
          </Notice>
        ) : (
          <DraftNotice
            state={saveState}
            saver={saver}
            onUseSaved={applySaved}
            onDiscard={() => {
              saver.close()
              onReopen()
            }}
          />
        )}
        <ErrorText>{message}</ErrorText>
      </div>

      <div className="mt-4 flex flex-1 flex-col gap-4 md:gap-5 lg:flex-row">
        <section className="flex min-h-100 min-w-0 flex-1 flex-col rounded-3xl bg-card px-5.5 py-5.5 md:px-9.5 md:py-8.5">
          <label htmlFor="tieu-de-thu" className="text-[13px] text-ink-soft">
            Tiêu đề thư
          </label>
          <input
            id="tieu-de-thu"
            maxLength={200}
            autoComplete="off"
            value={fields.title}
            readOnly={unknown || working}
            onChange={(event) => edit({ title: event.target.value })}
            className="mt-0.5 mb-4 w-full bg-transparent text-[22px] font-semibold md:text-[26px]"
          />
          <textarea
            aria-label="Nội dung thư"
            placeholder="Viết cho mình của sau này…"
            value={fields.content}
            readOnly={unknown || working}
            onChange={(event) => edit({ content: event.target.value })}
            className="w-full flex-1 resize-none bg-transparent text-[17px] leading-[1.8] placeholder:text-ink-soft"
          />
        </section>

        <aside className="flex flex-col gap-3.5 md:grid md:grid-cols-2 md:items-start lg:flex lg:w-72.5 lg:shrink-0 lg:items-stretch">
          <div className="flex flex-col gap-2.5 rounded-[20px] bg-card p-5">
            <h2 className="font-semibold">Ngày mở thư</h2>
            {isPast && !unknown && (
              <p className="text-sm font-medium text-error">Ngày {formatFullDay(openDay)} đã qua, hãy chọn lại.</p>
            )}
            {QUICK_DAYS.map(({ months, label }) => {
              const day = addMonths(today, months)
              return (
                <button
                  key={months}
                  type="button"
                  aria-pressed={day === openDay}
                  disabled={unknown || working}
                  onClick={() => edit({ open_date: day })}
                  className={`press-plain flex h-11.5 items-center justify-between rounded-[14px] border-[1.5px] px-3.5 text-sm font-medium ${
                    day === openDay ? 'border-ink bg-soft-highlight' : 'border-line bg-card'
                  }`}
                >
                  <span>{label}</span>
                  <span>{formatFullDay(day)}</span>
                </button>
              )
            })}
            <p className="mt-1 text-sm font-semibold">Hoặc chọn ngày khác</p>
            <DateButton
              label="Ngày mở thư"
              day={openDay}
              text={openDay ? formatFullDay(openDay) : 'Chọn ngày'}
              min={addDays(today, 1)}
              max="9999-12-31"
              onDay={handleOtherDay}
              disabled={unknown || working}
              className="h-12.5 rounded-2xl border-line px-4"
            />
          </div>
          <div className="flex flex-col gap-3.5">
            <p className="flex gap-3 rounded-[20px] bg-note p-5 text-sm">
              <Icon name="lock" />
              Sau khi niêm phong, bạn không xem hay sửa được thư cho đến ngày mở. Bạn vẫn có thể xóa thư.
            </p>
            {!unknown && saver.hasDraft() && (
              <Button onClick={() => setDialog('discard')} disabled={working} className="text-error">
                <Icon name="trash" size={18} />
                Bỏ nháp
              </Button>
            )}
          </div>
        </aside>
      </div>

      {dialog === 'seal' && <SealDialog openDay={openDay} onSeal={handleSeal} onClose={() => setDialog(null)} />}
      {dialog === 'discard' && (
        <ConfirmDialog
          title="Bỏ bản nháp thư này?"
          confirmLabel="Bỏ nháp"
          onConfirm={async () => {
            const error = await saver.discard()
            if (error) return error
            onReopen()
          }}
          onClose={() => setDialog(null)}
        >
          Nháp thư không vào “Đã xóa gần đây”. Bỏ là mất hẳn, không khôi phục được.
        </ConfirmDialog>
      )}
    </>
  )
}
