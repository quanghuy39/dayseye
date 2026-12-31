// Trang danh sách nhật ký: tìm, lọc, chia nhóm theo tháng, xem bản nháp.
// Từ khóa và bộ lọc nằm trên địa chỉ trang: ?q= &loai= &thang= &cam-xuc= , danh sách nháp là ?nhap=1
import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import Button from '../components/Button.jsx'
import CategoryDialog from '../components/CategoryDialog.jsx'
import ActionTag from '../components/ActionTag.jsx'
import DraftList from '../components/DraftList.jsx'
import EntryList from '../components/EntryList.jsx'
import GardenLoader from '../components/GardenLoader.jsx'
import Icon from '../components/Icon.jsx'
import JournalFilters from '../components/JournalFilters.jsx'
import JournalScene from '../components/JournalScene.jsx'
import { UnlockOldEntriesDialog } from '../components/KeyDialogs.jsx'
import LoadError from '../components/LoadError.jsx'
import Notebook from '../components/Notebook.jsx'
import SimplePage from '../components/SimplePage.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { isMonth, listMonths, toDay } from '../lib/dates.js'
import { getAllDrafts } from '../lib/drafts.js'
import { countLockedEntries, getOldestDay, isId } from '../lib/entries.js'
import { useGuide } from '../lib/GuideContext.jsx'
import { useKeys } from '../lib/KeyContext.jsx'
import { useEntrySearch } from '../lib/useEntrySearch.js'
import { useLists } from '../lib/useLists.js'
import { useNow } from '../lib/useNow.js'

export default function JournalPage() {
  const { user } = useAuth()
  const guide = useGuide()
  const { archivedDataVersion } = useKeys() ?? {}
  const today = toDay(useNow())
  const [params, setParams] = useSearchParams()
  const { lists, error: listsError, reload: reloadLists } = useLists()
  const [drafts, setDrafts] = useState([])
  const [oldestDay, setOldestDay] = useState(null)
  const [addingCategory, setAddingCategory] = useState(false)
  const [lockedCount, setLockedCount] = useState(0)
  const [unlockOpen, setUnlockOpen] = useState(false)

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
  const { entries, count, hasMore, loading, error, searchProgress, loadMore, reload } = useEntrySearch(filters)

  // Phần phụ: lỗi thì chỉ thiếu dòng nháp và danh sách tháng, danh sách bài vẫn dùng được.
  const loadExtras = useCallback(() => {
    getAllDrafts(user.id).then(setDrafts, () => {})
    getOldestDay().then(setOldestDay, () => {})
    countLockedEntries().then(setLockedCount, () => {})
  }, [user.id])
  useEffect(loadExtras, [loadExtras, archivedDataVersion])

  // Chỉ dẫn khối gom bài cùng ngày khi trang Nhật ký có ít nhất 1 ngày từ 2 bài.
  const evaluateJournalGuide = guide?.evaluateJournalGuide
  useEffect(() => {
    if (!evaluateJournalGuide || !entries || showDrafts) return
    const counts = new Map()
    let hasDayGroup = false
    for (const entry of entries) {
      const next = (counts.get(entry.entry_date) ?? 0) + 1
      counts.set(entry.entry_date, next)
      if (next >= 2) {
        hasDayGroup = true
        break
      }
    }
    if (hasDayGroup) evaluateJournalGuide({ hasDayGroup: true })
  }, [evaluateJournalGuide, entries, showDrafts])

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
      <SimplePage
        title="Bản nháp"
        message={`${drafts.length} bản nháp`}
        scene={<JournalScene />}
        sceneText="text-cream"
      >
        <Link to="/nhat-ky" className="mt-2 text-cream inline-flex min-h-11 items-center gap-2 font-medium">
          <Icon name="back" size={18} />
          Về danh sách nhật ký
        </Link>
        {drafts.length === 0 ? (
          <Notebook>
            <p className="pt-6">Bạn không có bản nháp nào.</p>
          </Notebook>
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

  const links = (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
      {drafts.length > 0 && (
        <Link to="/nhat-ky?nhap=1" className="inline-flex min-h-11 items-center underline">
          {drafts.length} bản nháp
        </Link>
      )}
      <ActionTag to="/da-xoa" state={{ from: 'nhat-ky' }} variant="trash" label="Đã xóa gần đây">
        Đã xóa gần đây
      </ActionTag>
    </div>
  )

  const headerMessage =
    loading && searchProgress
      ? `Đang tìm ${searchProgress.loaded}/${searchProgress.total} bài`
      : loading && filters.text
        ? 'Đang tìm…'
        : entries
          ? isFiltering
            ? `Tìm thấy ${count} bài`
            : lockedCount > 0
              ? `${count} bài đọc được`
              : `${count} bài viết`
          : '\u00a0'

  const lockedBanner = lockedCount > 0 && (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[18px] border-[1.5px] border-brand bg-card px-4 py-3.5">
      <div>
        <p className="font-semibold">{lockedCount} bài cũ đang khóa</p>
        <p className="text-sm text-ink-soft">Tìm thấy mã khôi phục cũ thì mở lại được.</p>
      </div>
      <Button onClick={() => setUnlockOpen(true)}>Nhập mã cũ</Button>
    </div>
  )

  return (
    <SimplePage
      title="Nhật ký của tôi"
      message={headerMessage}
      scene={<JournalScene />}
      sceneText="text-cream"
    >
      {listsError && !lists && <LoadError message={listsError} onRetry={reloadLists} inCard />}
      {lists && (
        <JournalFilters
          filters={filters}
          months={listMonths(oldestDay ?? today, today)}
          lists={lists}
          onChange={changeFilter}
          onAddCategory={() => setAddingCategory(true)}
        />
      )}
      {lockedBanner}

      {/* Đang tìm lại thì làm mờ danh sách cũ, không xóa trắng trang. */}
      <div aria-busy={loading} className={loading && entries ? 'opacity-60' : ''}>
        {entries && (
          <EntryList
            entries={entries}
            moods={lists?.moods}
            today={today}
            listSearch={params.toString()}
            links={links}
          />
        )}
      </div>
      {/* Chưa có bài nào để hiện thì vẫn có một trang sổ, câu báo nằm trong đó. */}
      {!entries?.length && (
        <Notebook aside={links}>
          <div className="flex flex-col items-start gap-3 pb-3">
            {loading && (
              <div className="w-full py-4">
                <GardenLoader
                  compact
                  message={filters.text ? 'Đang mở khóa các bài để tìm…' : 'Đang mở sổ nhật ký…'}
                />
              </div>
            )}
            {error && <LoadError message={error} onRetry={entries ? loadMore : reload} />}
            {!loading && entries && isFiltering && (
              <>
                <p>Không tìm thấy bài nào. Khi tìm phải gõ đúng dấu.</p>
                <Button onClick={() => setParams({}, { replace: true })}>Bỏ tìm và lọc</Button>
              </>
            )}
            {!loading && entries && !isFiltering && (
              <>
                <p>
                  {lockedCount > 0
                    ? 'Viết bài đầu tiên với chìa mới nhé.'
                    : 'Bạn chưa có bài nào. Viết bài đầu tiên để bông hoa đầu tiên nở.'}
                </p>
                {writeLink('inline-flex md:hidden')}
              </>
            )}
          </div>
        </Notebook>
      )}
      {error && entries?.length > 0 && <LoadError message={error} onRetry={loadMore} inCard />}
      {entries && hasMore && !error && (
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
      {unlockOpen && (
        <UnlockOldEntriesDialog
          onClose={() => setUnlockOpen(false)}
          onUnlocked={() => {
            reload()
            reloadLists()
            loadExtras()
          }}
        />
      )}
    </SimplePage>
  )
}
