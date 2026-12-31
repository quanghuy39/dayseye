// Trang danh sách thư: đã đến ngày mở, đang niêm phong, đã mở.
import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import ActionTag from '../components/ActionTag.jsx'
import { LinkButton } from '../components/Button.jsx'
import DueLetters from '../components/DueLetters.jsx'
import GardenLoader from '../components/GardenLoader.jsx'
import Icon from '../components/Icon.jsx'
import { DeleteLetterDialog, LockedDialog } from '../components/LetterDialogs.jsx'
import LetterScene from '../components/LetterScene.jsx'
import LoadError from '../components/LoadError.jsx'
import Mailbox from '../components/Mailbox.jsx'
import { OldEnvelopeIcon } from '../components/Seal.jsx'
import SealedLetters, { EmptyClothesLine } from '../components/SealedLetters.jsx'
import SimplePage from '../components/SimplePage.jsx'
import Stamp from '../components/Stamp.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { formatFullDay, toDay } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { useGuide } from '../lib/GuideContext.jsx'
import { useDueLetters } from '../lib/DueLettersContext.jsx'
import { getMoods } from '../lib/categoriesMoods.js'
import { getLetters } from '../lib/letters.js'
import { hasLetterDraft } from '../lib/textDrafts.js'
import { useNow } from '../lib/useNow.js'

const formatTimeDay = (time) => formatFullDay(toDay(new Date(time)))

export default function LettersPage() {
  const { user } = useAuth()
  const today = toDay(useNow())
  const { reloadDueLetters } = useDueLetters()
  const guide = useGuide()
  const message = useLocation().state?.message // câu báo từ trang vừa niêm phong hoặc xóa thư
  const [letters, setLetters] = useState(null) // null khi chưa tải xong
  const [moods, setMoods] = useState([])
  const [error, setError] = useState('')
  const [hasDraft, setHasDraft] = useState(false)
  const [locked, setLocked] = useState(null) // thư chưa đến ngày vừa được bấm
  const [deleting, setDeleting] = useState(null)

  const load = useCallback(() => {
    setError('')
    getLetters().then(setLetters, (loadError) => setError(getDbErrorMessage(loadError)))
    getMoods().then(setMoods, () => {})
    hasLetterDraft(user.id).then(setHasDraft, () => {}) // phần phụ, lỗi thì chỉ thiếu dòng báo
    reloadDueLetters()
  }, [user.id, reloadDueLetters])
  useEffect(load, [load])

  const visibleLetters =
    letters
      ?.filter((letter) => !letter._locked)
      .map((letter) => (letter._corrupted ? { ...letter, title: 'Không mở khóa được thư này' } : letter)) ?? null
  const due = visibleLetters?.filter((letter) => !letter.opened_at && letter.open_date <= today) ?? []
  const sealed = visibleLetters?.filter((letter) => !letter.opened_at && letter.open_date > today) ?? []
  const opened = visibleLetters?.filter((letter) => letter.opened_at) ?? []
  opened.sort((a, b) => new Date(b.opened_at) - new Date(a.opened_at))

  const guideLetters = guide?.evaluateLettersGuide
  useEffect(() => {
    if (!guideLetters || !letters) return
    guideLetters({ hasSentAnyLetter: letters.length > 0 })
  }, [guideLetters, letters])

  const hasDue = due.length > 0

  return (
    <SimplePage
      title="Thư tương lai"
      message="Thư được niêm phong cho đến đúng ngày bạn hẹn."
      aside={
        <LinkButton to="/thu/viet" kind="main" data-guide="write-letter" className="shrink-0 whitespace-nowrap">
          <Icon name="plus" size={18} strokeWidth={2.2} />
          Viết thư
        </LinkButton>
      }
      scene={<LetterScene />}
      className="flex min-h-dvh flex-col"
    >
      <div className="relative flex-1">
        {/* Hòm thư đứng bên phải, cột gỗ chạy sau các phong bì xuống hết trang. */}
        <Mailbox
          count={letters && !error ? sealed.length : null}
          className={`absolute top-8 right-1 -bottom-32 w-26 md:-bottom-7 ${hasDue ? 'md:top-6 md:w-40 lg:w-50' : 'md:w-32'}`}
        />

        {/* Chừa bên phải cho hòm thư. */}
        <div className={`relative flex min-h-24 flex-col pr-30 md:pr-40 ${hasDue ? 'md:min-h-0' : 'md:min-h-27'}`}>
          {message && (
            <p role="status" className="mt-3 font-medium wrap-anywhere">
              {message}
            </p>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <ActionTag to="/da-xoa?phan=thu" state={{ from: 'thu' }} variant="trash" label="Đã xóa gần đây">
              Đã xóa gần đây
            </ActionTag>
            {hasDraft && (
              <Link to="/thu/viet" className="inline-flex min-h-11 items-center underline">
                Còn một thư viết dở
              </Link>
            )}
          </div>
          {!letters && !error && (
            <div className="mt-4">
              <GardenLoader variant="card" compact message="Đang kiểm tra hòm thư…" />
            </div>
          )}
          {letters?.length === 0 && (
            <p className="mt-2">Bạn chưa có thư nào. Viết vài dòng cho mình của sau này nhé.</p>
          )}
        </div>

        {error && <LoadError message={error} onRetry={load} inCard />}
        {hasDue && <DueLetters letters={due} today={today} className="mt-2 md:mr-48 lg:mr-64" />}
        {letters?.length === 0 && <EmptyClothesLine />}
        {sealed.length > 0 && (
          <Group title="Đang niêm phong" className={hasDue ? 'mt-5' : 'mt-1 md:-mt-7'}>
            <SealedLetters letters={sealed} moods={moods} today={today} onChoose={setLocked} />
          </Group>
        )}
        {opened.length > 0 && (
          <Group title="Đã mở" className="mt-4">
            <ul className="flex flex-col gap-3">
              {opened.map((letter) => (
                <li key={letter.id}>
                    <Link
                      to={`/thu/${letter.id}`}
                      className="press-soft flex flex-col gap-2.5 rounded-3xl bg-card px-5 py-4 sm:flex-row sm:items-center sm:gap-3.5"
                    >
                      <span className="flex min-w-0 items-center gap-3.5 sm:flex-1">
                        <OldEnvelopeIcon />
                        <span className="min-w-0 flex-1">
                          <strong className="line-clamp-2 font-semibold wrap-anywhere">{letter.title}</strong>
                          <span className="block text-[13px] text-ink-soft">
                            Viết {formatTimeDay(letter.created_at)}, mở {formatTimeDay(letter.opened_at)}
                          </span>
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2.5 pl-12.5 sm:pl-0">
                        <span className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                          <Stamp mood={letter.mood} bordered className="h-12 w-10" />
                          {letter.replied_at && <Stamp mood={letter.reply_mood} bordered className="h-12 w-10" />}
                        </span>
                        {letter.replied_at && (
                          <span className="shrink-0 rounded-full bg-(--reply-tag) px-3 py-1 text-[13px] text-on-brand">
                            Đã phản hồi
                          </span>
                        )}
                      </span>
                    </Link>
                </li>
              ))}
            </ul>
          </Group>
        )}
      </div>

      {locked && !deleting && (
        <LockedDialog
          letter={locked}
          today={today}
          onDelete={() => setDeleting(locked)}
          onClose={() => setLocked(null)}
        />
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

function Group({ title, className, children }) {
  return (
    <section className={`relative ${className}`}>
      <h2 className="mb-3 text-[17px] font-semibold">{title}</h2>
      {children}
    </section>
  )
}
