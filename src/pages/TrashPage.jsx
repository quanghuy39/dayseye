// Trang "Đã xóa gần đây" kiểu góc vườn mùa thu (mục 2.28):
// tải cả Nhật ký và Thư ngay khi mở, trượt ngang mượt khi đổi mục, mỗi trang 2 hàng, mở to bằng dialog.
import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import ErrorText from '../components/ErrorText.jsx'
import GardenLoader from '../components/GardenLoader.jsx'
import Icon from '../components/Icon.jsx'
import { TrashDetailDialog } from '../components/TrashCard.jsx'
import TrashList from '../components/TrashList.jsx'
import TrashScene from '../components/TrashScene.jsx'
import { getMoods } from '../lib/categoriesMoods.js'
import { formatFullDay, toDay } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { useDueLetters } from '../lib/DueLettersContext.jsx'
import { getTrash, purgeEntry, restoreEntry } from '../lib/entries.js'
import { useGuide } from '../lib/GuideContext.jsx'
import { getTrashedLetters, purgeLetter, restoreLetter } from '../lib/letters.js'
import { useMemoriesBadge } from '../lib/MemoriesBadgeContext.jsx'
import { isMotionReduced } from '../lib/scenePlay.js'
import { useNow } from '../lib/useNow.js'

const PARTS = [
  { value: 'nhat-ky', label: 'Nhật ký' },
  { value: 'thu', label: 'Thư' },
]

export default function TrashPage() {
  const now = useNow()
  const today = toDay(now)
  const guide = useGuide()
  const { reloadDueLetters } = useDueLetters()
  const { refresh: refreshMemories } = useMemoriesBadge()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const part = params.get('phan') === 'thu' ? 'thu' : 'nhat-ky'
  // Ghi nhớ trang đã mở "Đã xóa gần đây" để nút quay lại luôn trỏ đúng dù có đổi tab bên trong.
  const [origin] = useState(() => location.state?.from ?? (params.get('phan') === 'thu' ? 'thu' : 'nhat-ky'))
  const backTo = origin === 'thu' ? '/thu' : '/nhat-ky'
  const backLabel = origin === 'thu' ? 'Về thư tương lai' : 'Về nhật ký'

  const [entries, setEntries] = useState(null)
  const [letters, setLetters] = useState(null)
  const [moods, setMoods] = useState([])
  const [entryError, setEntryError] = useState('')
  const [letterError, setLetterError] = useState('')
  const [actionError, setActionError] = useState('')
  const [srMessage, setSrMessage] = useState('')
  const [paging, setPaging] = useState({ up: 0, down: 0, page: 0, word: 'tờ', goTo: () => {}, flip: () => {} })

  const [opened, setOpened] = useState(null) // { item, kind, title, fromEl }
  const [purging, setPurging] = useState(null) // { item, kind, title }
  const [restoring, setRestoring] = useState(false)

  const formatTrashRow = (row, isLetter) => {
    if (row._locked) {
      return {
        ...row,
        title: isLetter ? 'Thư đang khóa bằng chìa cũ' : 'Bài đang khóa bằng chìa cũ',
        content_text: 'Mở lại bằng mã khôi phục cũ để đọc nội dung.',
      }
    }
    if (row._corrupted) {
      return {
        ...row,
        title: isLetter ? 'Không mở khóa được thư này' : 'Không mở khóa được bài này',
        content_text: 'Dữ liệu vẫn được giữ nguyên. Hãy báo người quản lý web.',
      }
    }
    return row
  }

  const loadEntries = useCallback(() => {
    setEntryError('')
    getTrash().then(
      (rows) => setEntries((rows ?? []).map((r) => formatTrashRow(r, false))),
      (err) => setEntryError(getDbErrorMessage(err)),
    )
  }, [])
  const loadLetters = useCallback(() => {
    setLetterError('')
    getTrashedLetters().then(
      (rows) => setLetters((rows ?? []).map((r) => formatTrashRow(r, true))),
      (err) => setLetterError(getDbErrorMessage(err)),
    )
  }, [])

  useEffect(() => {
    loadEntries()
    loadLetters()
    getMoods().then(setMoods, () => {})
  }, [loadEntries, loadLetters])

  const guideTrash = guide?.evaluateTrashGuide
  useEffect(() => {
    if (!guideTrash) return
    const activeItems = part === 'thu' ? letters : entries
    if (!activeItems) return
    guideTrash({ hasItems: activeItems.length > 0, hasMore: paging.down > 0 })
  }, [guideTrash, part, entries, letters, paging.down])

  function removeItem(kind, id) {
    if (kind === 'thu') {
      setLetters((old) => (old ? old.filter((item) => item.id !== id) : old))
      reloadDueLetters()
    } else {
      setEntries((old) => (old ? old.filter((item) => item.id !== id) : old))
      refreshMemories()
    }
  }

  function describeRestored(kind, item) {
    if (kind === 'nhat-ky') return item.status === 'draft' ? ' Bài nằm trong danh sách bản nháp.' : ''
    if (item.opened_at) return ''
    if (item.open_date <= today) return ' Thư đã đến ngày mở.'
    return ` Thư vẫn niêm phong đến ngày ${formatFullDay(item.open_date)}.`
  }

  async function handleRestore(item, cardEl) {
    if (!opened || restoring) return
    const { kind, title } = opened
    setActionError('')
    setRestoring(true)
    try {
      if (kind === 'thu') await restoreLetter(item.id)
      else await restoreEntry(item.id)
      setSrMessage(`Đã khôi phục “${title}”.${describeRestored(kind, item)}`)
      const done = () => {
        setOpened(null)
        removeItem(kind, item.id)
        setRestoring(false)
      }
      if (cardEl && !isMotionReduced()) {
        cardEl.animate(
          [{}, { transform: 'translateY(-420px) rotate(6deg)', opacity: 0 }],
          { duration: 420, easing: 'ease-in', fill: 'forwards' },
        ).onfinish = done
      } else {
        done()
      }
    } catch (err) {
      setActionError(getDbErrorMessage(err))
      setRestoring(false)
    }
  }

  async function handlePurgeConfirm() {
    if (!purging) return undefined
    const { item, kind } = purging
    try {
      if (kind === 'thu') await purgeLetter(item.id)
      else await purgeEntry(item.id)
    } catch (err) {
      return getDbErrorMessage(err)
    }
    setPurging(null)
    setOpened(null)
    removeItem(kind, item.id)
    return undefined
  }

  const handlePagingChange = useCallback((info) => {
    setPaging(info)
  }, [])

  const isMailTab = part === 'thu'
  const activeError = isMailTab ? letterError : entryError
  const activeItems = isMailTab ? letters : entries

  return (
    <main className="trash-page relative isolate h-dvh overflow-hidden bg-(--trash-back) text-(--trash-text)">
      <TrashScene
        kind={part}
        entryCount={entries?.length ?? 0}
        letterCount={letters?.length ?? 0}
      />

      <div className="pointer-events-none relative z-1 flex h-full flex-col pt-[calc(16px+env(safe-area-inset-top))] md:pt-6">
        <div className="px-4.5 md:pr-8 md:pl-[calc(272px+var(--safe-left))]">
          <h1 className="text-[26px] leading-[1.2] font-bold md:text-[32px]">Đã xóa gần đây</h1>
          <p className="mt-1 hidden max-w-[66ch] text-[14.5px] leading-relaxed text-(--trash-text-soft) md:block">
            Bài và thư đã xóa được giữ 30 ngày, sau đó mất hẳn.
          </p>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 md:mt-3.5">
            <div
              role="group"
              aria-label="Chọn phần"
              className="pointer-events-auto inline-flex gap-1 rounded-[28px] bg-card p-1"
            >
              {PARTS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={part === value}
                  onClick={() => setParams(value === 'thu' ? { phan: 'thu' } : {}, { replace: true })}
                  className={`min-h-11 rounded-[23px] px-5 font-semibold ${
                    part === value ? 'bg-brand text-on-brand' : 'press-soft text-ink'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <Link
              to={backTo}
              className="pointer-events-auto press-soft inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-card px-4 text-sm font-semibold text-ink"
            >
              <Icon name="back" size={17} />
              {backLabel}
            </Link>
          </div>

          <p role="status" className="sr-only">
            {srMessage}
          </p>
          {actionError && !opened && (
            <div className="pointer-events-auto mt-2 max-w-md">
              <ErrorText inCard>{actionError}</ErrorText>
            </div>
          )}
          {!activeItems && !activeError && (
            <div className="mt-4">
              <GardenLoader variant="card" compact message="Đang mở giỏ đã xóa gần đây…" />
            </div>
          )}
        </div>

        {/* Hàng trượt ngang 200%: Nhật ký bên trái, Thư bên phải */}
        <div className="trash-lw mt-1 w-full overflow-hidden">
          <div className={`trash-track ${isMailTab ? 'is-mail' : ''}`}>
            <div className="trash-pan px-4.5 md:pr-8 md:pl-[calc(272px+var(--safe-left))]" inert={isMailTab ? true : undefined}>
              <TrashList
                kind="nhat-ky"
                active={!isMailTab}
                items={entries}
                error={entryError}
                onRetry={loadEntries}
                now={now}
                word="tờ"
                ariaLabel="Nhật ký đã xóa"
                onOpen={(item, kind, title, fromEl) => {
                  setActionError('')
                  setOpened({ item, kind, title, fromEl })
                }}
                onPagingChange={handlePagingChange}
              />
            </div>
            <div className="trash-pan px-4.5 md:pr-8 md:pl-[calc(272px+var(--safe-left))]" inert={!isMailTab ? true : undefined}>
              <TrashList
                kind="thu"
                active={isMailTab}
                items={letters}
                error={letterError}
                onRetry={loadLetters}
                now={now}
                word="thư"
                ariaLabel="Thư đã xóa"
                onOpen={(item, kind, title, fromEl) => {
                  setActionError('')
                  setOpened({ item, kind, title, fromEl })
                }}
                onPagingChange={handlePagingChange}
              />
            </div>
          </div>
        </div>

        <div className="trash-more flex min-h-11 flex-wrap items-center gap-2.5 px-4.5 pt-1 md:pr-8 md:pl-[calc(272px+var(--safe-left))]">
          {paging.up > 0 && (
            <button type="button" onClick={() => paging.flip(-1)} className="pointer-events-auto trash-more-btn">
              Còn {paging.up} {paging.word} bên trên
            </button>
          )}
          {paging.down > 0 && (
            <button
              type="button"
              data-guide="trash-more"
              onClick={() => paging.flip(1)}
              className="pointer-events-auto trash-more-btn"
            >
              Còn {paging.down} {paging.word} bên dưới
            </button>
          )}
          {paging.page >= 2 && (
            <button type="button" onClick={() => paging.goTo(0)} className="pointer-events-auto trash-more-btn">
              Lên đầu
            </button>
          )}
        </div>
      </div>

      {opened && !purging && (
        <TrashDetailDialog
          item={opened.item}
          kind={opened.kind}
          title={opened.title}
          moods={moods}
          now={now}
          fromEl={opened.fromEl}
          restoring={restoring}
          error={actionError}
          onRestore={handleRestore}
          onPurge={(it) => setPurging({ item: it, kind: opened.kind, title: opened.title })}
          onClose={() => {
            setActionError('')
            setOpened(null)
          }}
        />
      )}

      {purging && (
        <ConfirmDialog
          title={`Xóa hẳn “${purging.title}”?`}
          confirmLabel="Xóa hẳn"
          onConfirm={handlePurgeConfirm}
          onClose={() => setPurging(null)}
        >
          {purging.kind === 'thu'
            ? 'Thư và phản hồi đi kèm sẽ mất hẳn, không khôi phục được. Nếu thư chưa mở, bạn sẽ không bao giờ đọc được nội dung bên trong.'
            : 'Bài và các bản cũ của bài sẽ mất hẳn, không khôi phục được.'}
        </ConfirmDialog>
      )}
    </main>
  )
}
