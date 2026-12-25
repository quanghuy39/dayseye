// Trang danh sách thư: đã đến ngày mở, đang niêm phong, đã mở.
import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { LinkButton } from '../components/Button.jsx'
import Icon from '../components/Icon.jsx'
import { DeleteLetterDialog, LockedDialog } from '../components/LetterDialogs.jsx'
import LoadError from '../components/LoadError.jsx'
import { EnvelopeTop, SealIcon } from '../components/Seal.jsx'
import SimplePage from '../components/SimplePage.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { countDays, formatFullDay, toDay } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { useDueLetters } from '../lib/DueLettersContext.jsx'
import { getLetters } from '../lib/letters.js'
import { hasLetterDraft } from '../lib/textDrafts.js'
import { useNow } from '../lib/useNow.js'

const formatTimeDay = (time) => formatFullDay(toDay(new Date(time)))

export default function LettersPage() {
  const { user } = useAuth()
  const today = toDay(useNow())
  const { reloadDueLetters } = useDueLetters()
  const message = useLocation().state?.message // câu báo từ trang vừa niêm phong hoặc xóa thư
  const [letters, setLetters] = useState(null) // null khi chưa tải xong
  const [error, setError] = useState('')
  const [hasDraft, setHasDraft] = useState(false)
  const [locked, setLocked] = useState(null) // thư chưa đến ngày vừa được bấm
  const [deleting, setDeleting] = useState(null)

  const load = useCallback(() => {
    setError('')
    getLetters().then(setLetters, (loadError) => setError(getDbErrorMessage(loadError)))
    hasLetterDraft(user.id).then(setHasDraft, () => {}) // phần phụ, lỗi thì chỉ thiếu dòng báo
    reloadDueLetters()
  }, [user.id, reloadDueLetters])
  useEffect(load, [load])

  const due = letters?.filter((letter) => !letter.opened_at && letter.open_date <= today) ?? []
  const sealed = letters?.filter((letter) => !letter.opened_at && letter.open_date > today) ?? []
  const opened = letters?.filter((letter) => letter.opened_at) ?? []
  opened.sort((a, b) => new Date(b.opened_at) - new Date(a.opened_at))

  return (
    <SimplePage
      title="Thư tương lai"
      message="Thư được niêm phong cho đến đúng ngày bạn hẹn."
      aside={
        <LinkButton to="/thu/viet" kind="main" className="shrink-0 whitespace-nowrap">
          <Icon name="plus" size={18} strokeWidth={2.2} />
          Viết thư
        </LinkButton>
      }
    >
      {message && (
        <p role="status" className="mt-3 font-medium wrap-anywhere">
          {message}
        </p>
      )}
      <p className="mt-1 flex flex-wrap justify-end gap-x-5 text-sm">
        {hasDraft && (
          <Link to="/thu/viet" className="inline-flex min-h-11 items-center underline">
            Còn một thư viết dở
          </Link>
        )}
        <Link to="/da-xoa?phan=thu" className="inline-flex min-h-11 items-center underline">
          Đã xóa gần đây
        </Link>
      </p>

      {error && <LoadError message={error} onRetry={load} />}
      {!letters && !error && <p className="mt-4 text-ink-soft">Đang tải…</p>}
      {letters?.length === 0 && <p className="mt-4">Bạn chưa có thư nào. Viết vài dòng cho mình của sau này nhé.</p>}

      {due.length > 0 && (
        <Group title="Đã đến ngày mở">
          <ul className="flex flex-col gap-3">
            {due.map((letter) => (
              <li
                key={letter.id}
                className="flex flex-col items-start gap-3.5 rounded-3xl bg-highlight px-5 py-5 text-on-brand md:flex-row md:items-center md:gap-6 md:px-7"
              >
                <span className="hidden size-15 shrink-0 items-center justify-center rounded-full bg-[#fffdf6] text-seal md:flex">
                  <Icon name="letter" size={28} />
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block text-[19px] leading-[1.4] font-semibold wrap-anywhere">{letter.title}</strong>
                  <span className="block text-sm">
                    Bạn viết ngày {formatTimeDay(letter.created_at)}, hẹn mở{' '}
                    {letter.open_date === today ? 'hôm nay' : `ngày ${formatFullDay(letter.open_date)}`}
                  </span>
                </span>
                <LinkButton to={`/thu/${letter.id}`} kind="dark" className="whitespace-nowrap" aria-label={`Mở thư ${letter.title}`}>
                  Mở thư
                </LinkButton>
              </li>
            ))}
          </ul>
        </Group>
      )}

      {sealed.length > 0 && (
        <Group title="Đang niêm phong">
          <ul className="grid gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
            {sealed.map((letter) => (
              <li key={letter.id}>
                {/* Điện thoại: một hàng có dấu nhỏ. Từ 768px: thẻ hình phong bì. */}
                <button
                  type="button"
                  onClick={() => setLocked(letter)}
                  className="press-soft flex size-full items-center gap-3.5 overflow-hidden rounded-[22px] bg-card px-4 py-4 text-left md:flex-col md:items-stretch md:gap-0 md:p-0"
                >
                  <span className="shrink-0 rounded-2xl bg-note p-1 md:hidden">
                    <SealIcon className="block size-9.5" />
                  </span>
                  <span className="hidden md:block">
                    <EnvelopeTop />
                  </span>
                  <span className="min-w-0 flex-1 md:px-4.5 md:pt-3.5 md:pb-4.5">
                    <strong className="line-clamp-3 leading-[1.4] font-semibold wrap-anywhere md:text-base">{letter.title}</strong>
                    <span className="mt-1 hidden text-[13px] text-ink-soft md:block">Viết {formatTimeDay(letter.created_at)}</span>
                    <span className="block text-[13px] text-ink-soft">Mở {formatFullDay(letter.open_date)}</span>
                    <span className="mt-1 hidden text-sm font-semibold md:block">Còn {countDays(today, letter.open_date)} ngày</span>
                  </span>
                  <span className="shrink-0 text-[13px] font-semibold md:hidden">{countDays(today, letter.open_date)} ngày</span>
                </button>
              </li>
            ))}
          </ul>
        </Group>
      )}

      {opened.length > 0 && (
        <Group title="Đã mở">
          <ul className="flex flex-col gap-3">
            {opened.map((letter) => (
              <li key={letter.id}>
                <Link to={`/thu/${letter.id}`} className="press-soft flex items-center gap-4 rounded-[20px] bg-card px-5 py-4">
                  <Icon name="letter" size={22} />
                  <span className="min-w-0 flex-1">
                    <strong className="line-clamp-2 font-semibold wrap-anywhere">{letter.title}</strong>
                    <span className="block text-[13px] text-ink-soft">
                      Viết {formatTimeDay(letter.created_at)}, mở {formatTimeDay(letter.opened_at)}
                    </span>
                  </span>
                  {letter.replied_at && (
                    <span className="shrink-0 rounded-full bg-[#dde3b5] px-3 py-1 text-[13px] text-on-brand">Đã phản hồi</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </Group>
      )}

      {locked && !deleting && (
        <LockedDialog letter={locked} today={today} onDelete={() => setDeleting(locked)} onClose={() => setLocked(null)} />
      )}
      {deleting && (
        <DeleteLetterDialog
          letter={deleting}
          onDeleted={() => {
            setDeleting(null)
            setLocked(null)
            load()
          }}
          onClose={() => {
            setDeleting(null)
            setLocked(null)
          }}
        />
      )}
    </SimplePage>
  )
}

function Group({ title, children }) {
  return (
    <section className="mt-4">
      <h2 className="mb-3 text-[17px] font-semibold">{title}</h2>
      {children}
    </section>
  )
}
