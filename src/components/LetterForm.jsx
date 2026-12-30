// Phần viết thư: tiêu đề, nội dung, ngày mở, bỏ nháp và niêm phong. Việc lưu nháp do draftSaver.js lo.
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { addMonths, formatFullDay, getOpenDayRange, isAllowedOpenDay, toDay } from '../lib/dates.js'
import { goBack } from '../lib/goBack.js'
import { useGuide } from '../lib/GuideContext.jsx'
import { useDraftSaver } from '../lib/useDraftSaver.js'
import { useNow } from '../lib/useNow.js'
import Button, { IconButton } from './Button.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import { DateButton } from './DayPicker.jsx'
import DraftNotice, { getDraftStatus } from './DraftNotice.jsx'
import ErrorText from './ErrorText.jsx'
import Icon from './Icon.jsx'
import { SealDialog } from './LetterDialogs.jsx'
import LetterMoodPicker from './LetterMoodPicker.jsx'
import LetterPaper from './LetterPaper.jsx'
import LetterPromptDialog from './LetterPromptDialog.jsx'
import { CountingMailbox } from './Mailbox.jsx'
import { Notice } from './SaveNotice.jsx'

const QUICK_DAYS = [
  { months: 1, label: '1 tháng nữa' },
  { months: 6, label: '6 tháng nữa' },
  { months: 12, label: '1 năm nữa' },
]

export default function LetterForm({ start, onReopen }) {
  const navigate = useNavigate()
  const guide = useGuide()
  const today = toDay(useNow())
  const { saver, saveState, fields, change, applySaved } = useDraftSaver({ kind: 'letter' }, start)
  const [message, setMessage] = useState('')
  const [dialog, setDialog] = useState(null) // 'seal', 'discard' hoặc 'prompts'
  // Đã gửi lệnh niêm phong mà chưa biết kết quả. Lúc này khóa ô chữ: nếu thư đã niêm phong rồi
  // thì phần sửa thêm sẽ mất mà không ai biết.
  const [unknown, setUnknown] = useState(Boolean(start.sealing))
  const [working, setWorking] = useState(false)

  const guideWriteLetter = guide?.evaluateWriteLetterGuide
  useEffect(() => {
    guideWriteLetter?.()
  }, [guideWriteLetter])

  const openDay = fields.open_date
  const isPast = openDay && !isAllowedOpenDay(openDay, today)

  // Ngày đang chọn không trùng với ba ngày chọn nhanh.
  const isOtherDay = openDay && QUICK_DAYS.every(({ months }) => addMonths(today, months) !== openDay)

  function edit(newFields) {
    setMessage('')
    change(newFields)
  }

  function handleOtherDay(value) {
    // Lấy giờ ngay lúc chọn, phòng khi vừa qua 00:00 mà lịch chưa kịp khóa ngày.
    if (isAllowedOpenDay(value, toDay(new Date()))) edit({ open_date: value })
    else setMessage('Ngày mở sớm nhất là ngày mai.')
  }

  function handlePickPrompt(prompt) {
    const nextTitle = fields.title.trim() ? fields.title : prompt.title
    const nextContent = fields.content.trim()
      ? `${fields.content.trimEnd()}\n\n${prompt.text}`
      : prompt.text
    const nextDay = addMonths(today, prompt.months)
    edit({ title: nextTitle, content: nextContent, open_date: nextDay })
    setDialog(null)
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
        <p aria-live="polite" className="order-last w-full text-sm empty:hidden xl:order-none xl:w-auto xl:max-w-90">
          {status}
        </p>
        {!unknown && (
          <div className="flex items-center gap-2">
            <Button onClick={() => setDialog('prompts')} disabled={working} className="whitespace-nowrap">
              Gợi ý viết thư
            </Button>
            <Button kind="main" data-guide="letter-seal" onClick={handleAskSeal} disabled={working} className="px-5 whitespace-nowrap md:px-6">
              <Icon name="lock" size={18} />
              Niêm phong<span className="-ml-1 hidden md:inline">thư</span>
            </Button>
          </div>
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
            showMood
            onUseSaved={applySaved}
            onDiscard={() => {
              saver.close()
              onReopen()
            }}
          />
        )}
        <ErrorText inCard>{message}</ErrorText>
      </div>

      <div className="mt-4 flex flex-1 flex-col gap-4 md:gap-5 lg:flex-row">
        <div data-guide="letter-paper" className="contents">
          <LetterPaper fields={fields} readOnly={unknown || working} onEdit={edit} />
        </div>

        <aside className="flex flex-col gap-3.5 md:grid md:grid-cols-2 lg:flex lg:w-72.5 lg:shrink-0">
          <div data-guide="letter-when" className="flex flex-col gap-2.5 rounded-3xl bg-card p-5">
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
                    day === openDay ? 'border-(--day-border) bg-soft-highlight' : 'border-line bg-card'
                  }`}
                >
                  <span>{label}</span>
                  <span>{formatFullDay(day)}</span>
                </button>
              )
            })}
            <DateButton
              text={isOtherDay ? formatFullDay(openDay) : 'Chọn ngày khác'}
              dialog={{ title: 'Ngày mở thư', day: openDay, today, range: getOpenDayRange(today) }}
              onDay={handleOtherDay}
              disabled={unknown || working}
              className={`h-11.5 rounded-[14px] px-3.5 ${
                isOtherDay ? 'border-(--day-border) bg-soft-highlight' : 'border-dashed border-ink-soft bg-card'
              }`}
            >
              Sớm nhất là ngày mai.
            </DateButton>
            <p className="mt-1 flex gap-2.5 text-[13px] text-ink-soft">
              <Icon name="lock" size={18} />
              Sau khi niêm phong, bạn không xem hay sửa được thư cho đến ngày mở. Bạn vẫn có thể xóa thư.
            </p>
            <div className="mt-1 border-t border-line pt-3">
              <LetterMoodPicker
                value={fields.mood_id ?? null}
                secondaryValue={fields.secondary_mood_ids ?? []}
                onChangeMulti={(next) => edit(next)}
                disabled={unknown || working}
                label="Cảm xúc lúc viết (chọn 1 chính, tùy thêm phụ)"
              />
            </div>
          </div>
          <div className="flex flex-1 flex-col gap-3.5">
            {!unknown && saver.hasDraft() && (
              <Button onClick={() => setDialog('discard')} disabled={working} className="text-error">
                <Icon name="trash" size={18} />
                Bỏ nháp
              </Button>
            )}
            {/* Hòm thư đứng ở cuối cột, cột gỗ kéo dài xuống hết trang. */}
            <div className="relative mt-auto hidden h-46 md:block">
              <CountingMailbox className="absolute top-0 -bottom-7 left-1/2 w-43 -translate-x-1/2" />
            </div>
          </div>
        </aside>
      </div>

      {dialog === 'prompts' && <LetterPromptDialog onPick={handlePickPrompt} onClose={() => setDialog(null)} />}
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
