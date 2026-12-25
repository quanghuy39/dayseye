// Trang danh sách nhật ký: tìm, lọc, chia nhóm theo tháng, xem bản nháp.
// Từ khóa và bộ lọc nằm trên địa chỉ trang: ?q= &loai= &thang= &cam-xuc= , danh sách nháp là ?nhap=1
import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import Button from '../components/Button.jsx'
import CategoryDialog from '../components/CategoryDialog.jsx'
import DraftList from '../components/DraftList.jsx'
import EntryList from '../components/EntryList.jsx'
import Icon from '../components/Icon.jsx'
import JournalFilters from '../components/JournalFilters.jsx'
import LoadError from '../components/LoadError.jsx'
import SimplePage from '../components/SimplePage.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { isMonth, listMonths, toDay } from '../lib/dates.js'
import { getAllDrafts } from '../lib/drafts.js'
import { getOldestDay, isId } from '../lib/entries.js'
import { useEntrySearch } from '../lib/useEntrySearch.js'
import { useLists } from '../lib/useLists.js'
import { useNow } from '../lib/useNow.js'

export default function JournalPage() {
  const { user } = useAuth()
  const today = toDay(useNow())
  const [params, setParams] = useSearchParams()
  const { lists, error: listsError, reload: reloadLists } = useLists()
  const [drafts, setDrafts] = useState([])
  const [oldestDay, setOldestDay] = useState(null)
  const [addingCategory, setAddingCategory] = useState(false)

  // Địa chỉ do người dùng sửa được, nên giá trị sai dạng thì coi như không lọc.
  const read = (name, isValid) => (isValid(params.get(name) ?? '') ? params.get(name) : '')
  const filters = {
    text: params.get('q') ?? '',
    category: read('loai', isId),
    month: read('thang', isMonth),
    mood: read('cam-xuc', isId),
  }
  const isFiltering = Boolean(filters.text || filters.category || filters.month || filters.mood)
  const showDrafts = params.has('nhap')
  const { entries, count, loading, error, loadMore, reload } = useEntrySearch(filters)

  // Phần phụ: lỗi thì chỉ thiếu dòng nháp và danh sách tháng, danh sách bài vẫn dùng được.
  const loadExtras = useCallback(() => {
    getAllDrafts(user.id).then(setDrafts, () => {})
    getOldestDay().then(setOldestDay, () => {})
  }, [user.id])
  useEffect(loadExtras, [loadExtras])

  function changeFilter(name, value) {
    setParams(
      (old) => {
        const next = new URLSearchParams(old)
        if (value) next.set(name, value)
        else next.delete(name)
        return next
      },
      { replace: true },
    )
  }

  if (showDrafts) {
    return (
      <SimplePage title="Bản nháp" message={`${drafts.length} bản nháp`}>
        <Link to="/nhat-ky" className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium">
          <Icon name="back" size={18} />
          Về danh sách nhật ký
        </Link>
        {drafts.length === 0 ? (
          <p className="mt-4">Bạn không có bản nháp nào.</p>
        ) : (
          <DraftList drafts={drafts} userId={user.id} onChanged={loadExtras} />
        )}
      </SimplePage>
    )
  }

  const writeLink = (className) => (
    <Link
      to="/nhat-ky/viet"
      className={`h-12 shrink-0 items-center gap-2 press-main rounded-full bg-brand px-6 font-semibold text-on-brand ${className}`}
    >
      <Icon name="plus" size={18} strokeWidth={2.2} />
      Viết nhật ký
    </Link>
  )

  return (
    <SimplePage
      title="Nhật ký của tôi"
      message={entries ? (isFiltering ? `Tìm thấy ${count} bài` : `${count} bài viết`) : '\u00a0'}
      aside={writeLink('hidden md:inline-flex')}
    >
      {listsError && !lists && <LoadError message={listsError} onRetry={reloadLists} />}
      {lists && (
        <JournalFilters
          filters={filters}
          months={listMonths(oldestDay ?? today, today)}
          lists={lists}
          onChange={changeFilter}
          onAddCategory={() => setAddingCategory(true)}
        />
      )}
      <p className="mt-2 flex justify-end gap-5 text-sm">
        {drafts.length > 0 && (
          <Link to="/nhat-ky?nhap=1" className="inline-flex min-h-11 items-center underline">
            {drafts.length} bản nháp
          </Link>
        )}
        <Link to="/nhat-ky/da-xoa" className="inline-flex min-h-11 items-center underline">
          Đã xóa gần đây
        </Link>
      </p>

      {/* Đang tìm lại thì làm mờ danh sách cũ, không xóa trắng trang. */}
      <div aria-busy={loading} className={loading && entries ? 'opacity-60' : ''}>
        {entries && <EntryList entries={entries} today={today} listSearch={params.toString()} />}
      </div>
      {loading && !entries && <p className="mt-6 text-ink-soft">Đang tải…</p>}
      {error && <LoadError message={error} onRetry={entries ? loadMore : reload} />}
      {!loading && entries?.length === 0 && isFiltering && (
        <div className="mt-6 flex flex-col items-start gap-3">
          <p>Không tìm thấy bài nào. Khi tìm phải gõ đúng dấu.</p>
          <Button onClick={() => setParams({}, { replace: true })}>Bỏ tìm và lọc</Button>
        </div>
      )}
      {!loading && entries?.length === 0 && !isFiltering && (
        <div className="mt-6 flex flex-col items-start gap-3">
          <p>Bạn chưa có bài nào. Viết bài đầu tiên để bông hoa đầu tiên nở.</p>
          {writeLink('inline-flex md:hidden')}
        </div>
      )}
      {entries && entries.length < count && !error && (
        <div className="mt-5 text-center">
          <Button onClick={loadMore} disabled={loading}>
            {loading ? 'Đang tải…' : 'Xem thêm'}
          </Button>
        </div>
      )}

      {addingCategory && (
        <CategoryDialog
          onSaved={() => {
            setAddingCategory(false)
            reloadLists()
          }}
          onClose={() => setAddingCategory(false)}
        />
      )}
    </SimplePage>
  )
}
