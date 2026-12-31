// Trang viết và sửa bài. File này lo việc mở đúng bài: bài mới, bài trên Supabase, hoặc bản tạm trên máy.
// Dùng chung cho /nhat-ky/viet và /nhat-ky/:id/sua, nên lúc địa chỉ đổi trang không bị tạo lại.
import { useEffect, useRef, useState } from 'react'
import { useLocation, useMatch, useNavigate, useSearchParams } from 'react-router'
import GardenLoader from '../components/GardenLoader.jsx'
import LoadError from '../components/LoadError.jsx'
import NotFoundEntry, { DeletedEntry } from '../components/NotFoundEntry.jsx'
import WriteForm from '../components/WriteForm.jsx'
import { DraftDialog } from '../components/WriteDialogs.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { isAllowedDay, toDay } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { getLatestDraft } from '../lib/drafts.js'
import { entryDb } from '../lib/entries.js'
import { compareWithRow, EMPTY_CONTENT, fromRow, isBlank } from '../lib/entryFields.js'
import { startFromCopy, startFromRow, startNew } from '../lib/entrySaver.js'
import { findCopy, listCopies, removeCopy, writeCopy } from '../lib/localCopies.js'
import { moveToTrash } from '../lib/trash.js'
import { useLists } from '../lib/useLists.js'

export default function WritePage() {
  const { user } = useAuth()
  const { lists, error: listsError, reload: reloadLists } = useLists()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const id = useMatch('/nhat-ky/:id/sua')?.params.id
  const tempKey = params.get('tam') // mở một bản tạm chưa có trên Supabase

  const wantedDay = params.get('ngay') ?? '' // ngày chọn sẵn cho bài mới, khi bấm "Viết bù" hoặc "Viết thêm"

  const [page, setPage] = useState({ kind: 'loading' })
  const [draft, setDraft] = useState(null) // bản nháp đang được hỏi
  const [loadCount, setLoadCount] = useState(0) // tăng lên thì mở lại bài từ đầu
  const createdId = useRef(null) // bài vừa được tạo ở chính trang này, không cần mở lại

  const savedFields = location.state?.fields // ngày, loại, cảm xúc đã chọn trước khi sang trang Cảm xúc
  const listSearch = location.state?.listSearch
  const defaultCategoryId = lists?.categories.find((category) => category.is_default)?.id

  useEffect(() => {
    if (!defaultCategoryId) return // chưa có danh sách loại
    if (id && createdId.current === id) {
      createdId.current = null
      return
    }

    let ignore = false // địa chỉ đã đổi thì bỏ kết quả đến muộn
    const open = (start) => setPage({ kind: 'ready', start, key: crypto.randomUUID() })

    async function openEntry() {
      setPage({ kind: 'loading' })
      try {
        const row = await entryDb.get(id)
        if (ignore) return
        if (row?._locked) {
          setPage({ kind: 'locked' })
          return
        }
        if (row?._corrupted) {
          setPage({ kind: 'corrupted' })
          return
        }
        const copy = findCopy(user.id, id, row && fromRow(row).draftKey)
        const hasUnsaved = copy && !isBlank(copy.fields) && !(row && compareWithRow(copy, row) === 'same')
        if (row?.deleted_at && !hasUnsaved) {
          if (copy) removeCopy(user.id, copy)
          setPage({ kind: 'deleted' })
        } else if (copy) open(startWithCopy(user.id, { ...copy, id }, row, copy))
        else if (row) open(startFromRow(row))
        else setPage({ kind: 'missing' })
      } catch (error) {
        if (!ignore) setPage({ kind: 'error', message: getDbErrorMessage(error) })
      }
    }

    async function openNew() {
      const copy = tempKey && listCopies(user.id).find((item) => !item.id && item.draftKey === tempKey)
      if (copy) {
        open(startFromCopy(copy, null))
        return
      }
      const blank = { title: '', content: EMPTY_CONTENT, content_text: '', mood_id: null, secondary_mood_ids: [] }
      const today = toDay(new Date())
      const day = isAllowedDay(wantedDay, today) ? wantedDay : today
      // Ngày chọn sẵn chỉ dùng cho bài mới. Bên dưới vẫn hỏi về bản nháp, chọn "Viết tiếp" thì nháp giữ ngày của nó.
      open(startNew({ ...blank, entry_date: day, category_id: defaultCategoryId, ...savedFields }))
      if (savedFields) return // vừa từ trang Cảm xúc quay lại, đã hỏi về bản nháp rồi

      const latest = await getLatestDraft(user.id)
      if (!ignore) setDraft(latest)
    }

    setDraft(null)
    if (id) openEntry()
    else openNew()
    return () => {
      ignore = true
    }
    // savedFields và wantedDay chỉ cần đọc lúc mở trang, nên không nằm trong danh sách này.
    // Nếu có, địa chỉ đổi giữa chừng sẽ mở lại trang và xóa chữ đang gõ.
  }, [id, tempKey, loadCount, defaultCategoryId, user.id])

  function handleCreated(newId) {
    createdId.current = newId
    navigate(`/nhat-ky/${newId}/sua`, { replace: true, state: { listSearch } })
  }

  function handleReload(entryId) {
    createdId.current = null
    setLoadCount(loadCount + 1)
    navigate(`/nhat-ky/${entryId}/sua`, { replace: true, state: { listSearch } })
  }

  function handleContinue() {
    const address = draft.id ? `/nhat-ky/${draft.id}/sua` : `/nhat-ky/viet?tam=${draft.draftKey}`
    setDraft(null)
    navigate(address, { replace: true })
  }

  async function handleDiscard() {
    const message = await moveToTrash(user.id, draft)
    if (message) return message
    setDraft(null)
  }

  if (listsError && !lists) return <Message><LoadError message={listsError} onRetry={reloadLists} /></Message>
  if (page.kind === 'error') {
    return <Message><LoadError message={page.message} onRetry={() => setLoadCount(loadCount + 1)} /></Message>
  }
  if (page.kind === 'missing') return <Message><NotFoundEntry /></Message>
  if (page.kind === 'deleted') return <Message><DeletedEntry /></Message>
  if (page.kind === 'locked') {
    return (
      <Message>
        <div className="max-w-md rounded-3xl bg-card p-6">
          <h1 className="text-[22px] font-semibold">Bài này đang khóa bằng chìa cũ</h1>
          <p className="mt-2 text-ink-soft">
            Không thể sửa bài đang khóa bằng chìa cũ. Tìm thấy mã khôi phục cũ thì vào Nhật ký bấm “Nhập mã cũ” để mở
            lại.
          </p>
        </div>
      </Message>
    )
  }
  if (page.kind === 'corrupted') {
    return (
      <Message>
        <div className="max-w-md rounded-3xl bg-card p-6">
          <h1 className="text-[22px] font-semibold">Không mở khóa được bài này</h1>
          <p className="mt-2 text-ink-soft">
            Bài vẫn được giữ nguyên và đã chặn tự lưu để tránh ghi đè. Hãy báo người quản lý web.
          </p>
        </div>
      </Message>
    )
  }
  if (page.kind === 'loading' || !lists) {
    return <GardenLoader variant="fullscreen" message="Đang mở trang viết…" />
  }

  return (
    <>
      <WriteForm
        key={page.key}
        start={page.start}
        lists={lists}
        listSearch={listSearch}
        onReloadLists={reloadLists}
        onCreated={handleCreated}
        onReload={handleReload}
      />
      {draft && (
        <DraftDialog
          draft={draft}
          onContinue={handleContinue}
          onStartNew={() => setDraft(null)}
          onDiscard={handleDiscard}
        />
      )}
    </>
  )
}

// Mở bài bằng bản tạm, đồng thời dọn bản tạm đã thừa.
function startWithCopy(userId, copy, row, oldCopy) {
  const start = startFromCopy(copy, row)
  if (!oldCopy.id) {
    // Bài đã có id mà bản tạm còn mang mã nháp: cất lại theo id rồi mới xóa bản cũ.
    writeCopy(userId, copy)
    removeCopy(userId, oldCopy)
  }
  if (!start.unsaved) removeCopy(userId, copy) // Supabase đã có đúng nội dung này
  return start
}

function Message({ children }) {
  return (
    <main className="min-h-dvh bg-write-page px-5.5 pt-[calc(24px+env(safe-area-inset-top))] pb-8 md:px-8">{children}</main>
  )
}
