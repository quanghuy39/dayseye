// Trang một lá thư, không có sidebar và menu dưới. Tùy thư mà hiện: chưa đến ngày, cảnh bóc dấu, hoặc thư đã mở.
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import ActionTag from '../components/ActionTag.jsx'
import Button, { LinkButton } from '../components/Button.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import CopyButton from '../components/CopyButton.jsx'
import GardenLoader from '../components/GardenLoader.jsx'
import Icon from '../components/Icon.jsx'
import { DeleteLetterDialog } from '../components/LetterDialogs.jsx'
import LetterScene from '../components/LetterScene.jsx'
import LoadError from '../components/LoadError.jsx'
import OpenedLetter from '../components/OpenedLetter.jsx'
import SealedLetter, { getTitleSize } from '../components/SealedLetter.jsx'
import { SealIcon } from '../components/Seal.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { countDays, formatFullDay, toDay } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { listDraftCopies, removeDraftCopy } from '../lib/draftCopies.js'
import { useDueLetters } from '../lib/DueLettersContext.jsx'
import { useScenery } from '../lib/SceneryContext.jsx'
import { goBack } from '../lib/goBack.js'
import { getLetter, getLetterContent, openLetter } from '../lib/letters.js'
import { useNow } from '../lib/useNow.js'

export default function LetterPage() {
  const { id } = useParams()
  return <Letter key={id} id={id} />
}

function Letter({ id }) {
  const navigate = useNavigate()
  const today = toDay(useNow())
  const { reloadDueLetters } = useDueLetters()
  const { checkSceneryUnlock } = useScenery() ?? {}
  // kind: 'loading', 'error', 'missing', 'deleted', 'sealed' (chưa mở) hoặc 'opened' (có thêm content)
  const [page, setPage] = useState({ kind: 'loading' })
  const [loadCount, setLoadCount] = useState(0)
  const [deleting, setDeleting] = useState(false)
  const { kind, letter } = page

  useEffect(() => {
    let ignore = false
    async function load() {
      setPage({ kind: 'loading' })
      try {
        const found = await getLetter(id)
        let next = { kind: 'sealed', letter: found }
        if (!found) next = { kind: 'missing' }
        else if (found.deleted_at) next = { kind: 'deleted' }
        else if (found._locked) next = { kind: 'locked_old', letter: found }
        else if (found._corrupted) next = { kind: 'corrupted', letter: found }
        else if (found.opened_at) next = { kind: 'opened', letter: found, content: await getLetterContent(id) }
        if (!ignore) setPage(next)
      } catch (error) {
        if (ignore) return
        if (error?.code === 'LOCKED_OLD') setPage({ kind: 'locked_old' })
        else if (error?.code === 'CORRUPTED') setPage({ kind: 'corrupted' })
        else setPage({ kind: 'error', message: getDbErrorMessage(error) })
      }
    }
    load()
    return () => {
      ignore = true
    }
  }, [id, loadCount])

  // Lấy nội dung trước rồi mới mở, để không có lúc thư đã mở mà không hiện được chữ.
  async function handleOpen() {
    try {
      const content = await getLetterContent(id)
      await openLetter(id)
      reloadDueLetters()
      checkSceneryUnlock?.()
      return { content }
    } catch (error) {
      if (error?.code === 'LOCKED_OLD') {
        setPage({ kind: 'locked_old' })
        return { error: error.message }
      }
      if (error?.code === 'CORRUPTED') {
        setPage({ kind: 'corrupted' })
        return { error: error.message }
      }
      return { error: getDbErrorMessage(error) }
    }
  }

  const cardClass = 'flex max-w-180 flex-col items-start rounded-3xl bg-card p-5.5 md:p-8'
  const isLocked = kind === 'sealed' && letter.open_date > today

  return (
    <main className="min-h-dvh pr-[env(safe-area-inset-right)] pl-(--safe-left)">
      {/* Chỉ cảnh bóc dấu mới có vầng sáng và hoa. */}
      <LetterScene opening={kind === 'sealed' && !isLocked} />

      <div className="absolute inset-x-4.5 top-[calc(22px+env(safe-area-inset-top))] z-10 flex justify-between md:inset-x-7 md:top-6.5">
        <ActionTag variant="back" label="Quay lại" onClick={() => goBack(navigate, '/thu')} />
        {(kind === 'opened' || isLocked) && (
          <ActionTag variant="delete" label="Xóa thư" onClick={() => setDeleting(true)}>
            Xóa thư
          </ActionTag>
        )}
      </div>

      {kind !== 'sealed' && kind !== 'opened' && (
        <div className="px-4.5 pt-[calc(88px+env(safe-area-inset-top))] pb-8 md:px-7">
          {kind === 'loading' && (
            <div className="py-10">
              <GardenLoader variant="card" message="Đang mở lá thư…" />
            </div>
          )}
          {kind === 'error' && <LoadError message={page.message} onRetry={() => setLoadCount(loadCount + 1)} inCard />}
          {kind === 'missing' && (
            <div className={cardClass}>
              <h1 className="text-[28px] leading-[1.3] font-semibold">Không tìm thấy thư này</h1>
              <p className="mt-1 mb-5 text-ink-soft">Thư đã bị xóa hẳn hoặc đường dẫn không đúng.</p>
              <LeftoverReplies letterId={id} />
              <LinkButton to="/thu" kind="main">
                Về danh sách thư
              </LinkButton>
            </div>
          )}
          {kind === 'deleted' && (
            <div className={cardClass}>
              <h1 className="text-[28px] leading-[1.3] font-semibold">Thư này đang ở “Đã xóa gần đây”</h1>
              <p className="mt-1 mb-5 text-ink-soft">Khôi phục thư rồi mới xem được.</p>
              <LinkButton to="/da-xoa?phan=thu" kind="main">
                Mở “Đã xóa gần đây”
              </LinkButton>
            </div>
          )}
          {kind === 'locked_old' && (
            <div className={cardClass}>
              <h1 className="text-[28px] leading-[1.3] font-semibold">Thư này đang khóa bằng chìa cũ</h1>
              <p className="mt-1 mb-5 text-ink-soft">
                Thư được giữ nguyên ở dạng đã khóa và không thể sửa. Tìm thấy mã khôi phục cũ thì vào Nhật ký bấm “Nhập
                mã cũ” để mở lại.
              </p>
              <LinkButton to="/thu" kind="main">
                Về danh sách thư
              </LinkButton>
            </div>
          )}
          {kind === 'corrupted' && (
            <div className={cardClass}>
              <h1 className="text-[28px] leading-[1.3] font-semibold">Không mở khóa được thư này</h1>
              <p className="mt-1 mb-5 text-ink-soft">Thư vẫn được giữ nguyên. Hãy báo người quản lý web.</p>
              <LinkButton to="/thu" kind="main">
                Về danh sách thư
              </LinkButton>
            </div>
          )}
        </div>
      )}

      {isLocked && (
        <div className="flex min-h-dvh items-center justify-center px-4.5 pt-22 pb-[20dvh]">
          <section className="flex w-full max-w-160 flex-col items-center gap-3 rounded-[32px] bg-card px-6 py-9 text-center md:px-12">
            <SealIcon className="size-23" />
            <h1 className={`mt-3 leading-[1.2] font-bold text-balance wrap-anywhere ${getTitleSize(letter.title)}`}>
              {letter.title}
            </h1>
            <p className="font-medium">
              Viết {formatFullDay(toDay(new Date(letter.created_at)))}, mở {formatFullDay(letter.open_date)}
            </p>
            <p className="text-lg font-semibold">Còn {countDays(today, letter.open_date)} ngày nữa mới mở được</p>
          </section>
        </div>
      )}
      {kind === 'sealed' && !isLocked && (
        <SealedLetter
          letter={letter}
          today={today}
          onOpen={handleOpen}
          onRead={(content) => {
            setPage({ kind: 'opened', letter: { ...letter, opened_at: new Date().toISOString() }, content })
            window.scrollTo(0, 0)
          }}
        />
      )}
      {kind === 'opened' && (
        <OpenedLetter
          letter={letter}
          content={page.content}
          onReplySaved={(reply, _result, moodId) =>
            setPage((old) => ({
              ...old,
              letter: {
                ...old.letter,
                reply,
                ...(moodId !== undefined ? { reply_mood_id: moodId } : {}),
                replied_at: new Date().toISOString(),
              },
            }))
          }
        />
      )}

      {deleting && (
        <DeleteLetterDialog
          letter={letter}
          onDeleted={() => {
            reloadDueLetters()
            navigate('/thu', { replace: true, state: { message: 'Đã chuyển thư vào “Đã xóa gần đây”.' } })
          }}
          onClose={() => setDeleting(false)}
        />
      )}
    </main>
  )
}

// Thư đã bị xóa hẳn ở máy khác mà máy này còn phản hồi chưa lưu: vẫn cho xem và chép lại.
function LeftoverReplies({ letterId }) {
  const { user } = useAuth()
  const slot = { kind: 'reply', letter_id: letterId }
  const [copies, setCopies] = useState(() => listDraftCopies(user.id, slot))
  const [removing, setRemoving] = useState(null) // bản đang được hỏi bỏ

  return (
    <>
      {copies.map(({ key, fields }) => (
        <div key={key} className="mb-5 w-full max-w-160 rounded-[20px] border border-line px-5 py-4">
          <p className="font-semibold">Phản hồi chưa lưu, chỉ còn trên máy này</p>
          <p className="mt-2 max-h-80 overflow-y-auto whitespace-pre-wrap wrap-anywhere">{fields.content}</p>
          <div className="mt-3 flex gap-2.5">
            <CopyButton text={fields.content} />
            <Button onClick={() => setRemoving(key)} className="text-error">
              Bỏ
            </Button>
          </div>
        </div>
      ))}
      {removing && (
        <ConfirmDialog
          title="Bỏ phản hồi này?"
          confirmLabel="Bỏ"
          onConfirm={async () => {
            removeDraftCopy(user.id, slot, removing)
            setCopies(copies.filter((copy) => copy.key !== removing))
            setRemoving(null)
          }}
          onClose={() => setRemoving(null)}
        >
          Phần chữ này sẽ mất hẳn, không khôi phục được.
        </ConfirmDialog>
      )}
    </>
  )
}
