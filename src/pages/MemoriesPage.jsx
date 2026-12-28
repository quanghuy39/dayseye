// Trang Kỷ niệm (/ky-niem, mục 2.24):
//   - Dưới 30 ngày viết: hũ đóng nắp kèm tiến độ.
//   - Từ 30 ngày viết: hũ giấy rút ngẫu nhiên, lọc theo cảm xúc, "Ngày này", "Đã ghim" (tối đa 12).
// Không có chữ "Bốc một tờ" và không có nút riêng để rút.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import EntryTitle from '../components/EntryTitle.jsx'
import LoadError from '../components/LoadError.jsx'
import MemoriesJar, { MemoryFlower } from '../components/MemoriesJar.jsx'
import MemoryPaperDialog from '../components/MemoryPaperDialog.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { toDay } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { getLookbackEntries, getWrittenDays } from '../lib/entries.js'
import {
  getAllMoods,
  getMemoryDetail,
  getMemoryIndex,
  getPinnedCards,
  makeMemoryKey,
  MAX_PINNED_NOTES,
  MEMORIES_OPEN_DAYS,
  pickNextMemory,
} from '../lib/memories.js'
import { getMemoryJarPaperCount } from '../lib/jarMath.js'
import { useGuide } from '../lib/GuideContext.jsx'
import { useMemoriesBadge } from '../lib/MemoriesBadgeContext.jsx'
import { isMotionReduced } from '../lib/scenePlay.js'
import { useNow } from '../lib/useNow.js'

function formatFullDay(dateStr) {
  const [y, m, d] = String(dateStr).split('-')
  return `${d}/${m}/${y}`
}

export default function MemoriesPage() {
  const { profile, saveProfile } = useAuth()
  const { markSeen, refresh } = useMemoriesBadge()
  const guide = useGuide()
  const today = toDay(useNow())

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loadCount, setLoadCount] = useState(0)
  const [writtenDays, setWrittenDays] = useState(0)
  const [indexItems, setIndexItems] = useState([])
  const [moods, setMoods] = useState([])
  const [lookbackList, setLookbackList] = useState([])
  const [pinnedCards, setPinnedCards] = useState([])
  const [pinsStatus, setPinsStatus] = useState('loading') // 'loading' | 'ready' | 'error'

  const [selectedMood, setSelectedMood] = useState('')
  const [isJigging, setIsJigging] = useState(false)
  const [openNote, setOpenNote] = useState(null)
  const [noteLoading, setNoteLoading] = useState(false)
  const [noteError, setNoteError] = useState('')
  const [pinNotice, setPinNotice] = useState('')
  const [toast, setToast] = useState('')
  const [pinBusy, setPinBusy] = useState(false)

  const lastKeyRef = useRef('')
  const seenKeysRef = useRef({}) // { [moodId || 'all']: string[] }
  const dialogRef = useRef(null)

  const pinnedKeys = useMemo(
    () => (Array.isArray(profile?.pinned_notes) ? profile.pinned_notes : []),
    [profile?.pinned_notes],
  )

  const showToast = useCallback((msg) => {
    setToast(msg)
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2500)
  }, [])

  // Mở trang Kỷ niệm thì tắt chấm đỏ và cập nhật lại số ngày ở menu.
  useEffect(() => {
    markSeen()
    refresh()
  }, [markSeen, refresh])

  useEffect(() => {
    let ignore = false
    setLoading(true)
    setError('')
    getWrittenDays()
      .then(async (daysData) => {
        if (ignore) return
        const count = (daysData?.written ?? []).length
        setWrittenDays(count)
        if (count < MEMORIES_OPEN_DAYS) {
          setLoading(false)
          return
        }
        const [items, allMoods, lookbacks] = await Promise.all([
          getMemoryIndex(today),
          getAllMoods(),
          getLookbackEntries(today).catch(() => []),
        ])
        if (ignore) return
        setIndexItems(items)
        setMoods(allMoods ?? [])
        setLookbackList(lookbacks ?? [])
        setLoading(false)
      })
      .catch((err) => {
        if (ignore) return
        setError(getDbErrorMessage(err))
        setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [today, loadCount])

  useEffect(() => {
    if (writtenDays < MEMORIES_OPEN_DAYS) return undefined
    let ignore = false
    setPinsStatus('loading')
    getPinnedCards(pinnedKeys)
      .then((cards) => {
        if (ignore) return
        setPinnedCards(cards)
        setPinsStatus('ready')
      })
      .catch(() => {
        if (ignore) return
        setPinnedCards([])
        setPinsStatus('error')
      })
    return () => {
      ignore = true
    }
  }, [pinnedKeys, writtenDays])

  const availableMoods = useMemo(() => {
    const moodIdsInJar = new Set(
      indexItems.filter((it) => it.kind === 'entry' && it.mood_id).map((it) => it.mood_id),
    )
    return moods.filter((m) => moodIdsInJar.has(m.id))
  }, [indexItems, moods])

  const openSlipByKey = useCallback(async (key) => {
    setNoteError('')
    setPinNotice('')
    setNoteLoading(true)
    lastKeyRef.current = key
    if (dialogRef.current && !dialogRef.current.open) dialogRef.current.showModal()
    try {
      const detail = await getMemoryDetail(key)
      if (!detail) {
        setOpenNote(null)
        setNoteError('Tờ giấy này không còn nữa (có thể bài đã bị xóa).')
      } else {
        setOpenNote(detail)
      }
    } catch (err) {
      setOpenNote(null)
      setNoteError(getDbErrorMessage(err))
    } finally {
      setNoteLoading(false)
    }
  }, [])

  function handlePull() {
    if (writtenDays < MEMORIES_OPEN_DAYS) {
      showToast(`Hũ mở khi bạn viết đủ ${MEMORIES_OPEN_DAYS} ngày`)
      return
    }
    const bucket = selectedMood || 'all'
    const { item, nextSeenKeys } = pickNextMemory(indexItems, {
      moodId: selectedMood,
      lastKey: lastKeyRef.current,
      seenKeys: seenKeysRef.current[bucket] ?? [],
    })
    if (!item) {
      showToast('Chưa có bài viết nào ở mục này.')
      return
    }
    seenKeysRef.current[bucket] = nextSeenKeys

    if (dialogRef.current?.open) dialogRef.current.close()
    if (isMotionReduced()) {
      openSlipByKey(item.key)
      return
    }
    setIsJigging(false)
    requestAnimationFrame(() => {
      setIsJigging(true)
      setTimeout(() => {
        setIsJigging(false)
        openSlipByKey(item.key)
      }, 540)
    })
  }

  async function handleTogglePin(note) {
    if (!note || pinBusy) return
    setPinNotice('')
    const key = note.key
    const isPinned = pinnedKeys.includes(key)
    let nextPins
    if (isPinned) {
      nextPins = pinnedKeys.filter((k) => k !== key)
    } else if (pinnedKeys.length >= MAX_PINNED_NOTES) {
      // Danh sách ghim tải lỗi thì không được bỏ tờ nào.
      if (pinsStatus !== 'ready') {
        setPinNotice('Chưa kiểm tra được danh sách ghim. Hãy thử lại sau.')
        return
      }
      const visibleKeys = new Set(pinnedCards.map((card) => card.key))
      const dropIndex = [...pinnedKeys].reverse().findIndex((k) => !visibleKeys.has(k))
      if (dropIndex === -1) {
        setPinNotice(`Đã ghim đủ ${MAX_PINNED_NOTES} tờ. Bỏ ghim bớt rồi ghim thêm nhé.`)
        return
      }
      const removeAt = pinnedKeys.length - 1 - dropIndex
      nextPins = [key, ...pinnedKeys.filter((_, idx) => idx !== removeAt)]
    } else {
      nextPins = [key, ...pinnedKeys]
    }
    setPinBusy(true)
    const err = await saveProfile({ pinned_notes: nextPins })
    setPinBusy(false)
    if (err) setPinNotice(err)
  }

  const guideJar = guide?.evaluateMemoriesJarGuide
  useEffect(() => {
    if (!guideJar || loading || error) return
    if (writtenDays >= MEMORIES_OPEN_DAYS) guideJar(true)
  }, [guideJar, loading, error, writtenDays])

  const isOpen = writtenDays >= MEMORIES_OPEN_DAYS
  const jarPaperCount = loading || Boolean(error) ? null : isOpen ? getMemoryJarPaperCount(indexItems.length) : getMemoryJarPaperCount(writtenDays)
  const remaining = Math.max(0, MEMORIES_OPEN_DAYS - writtenDays)
  const percent = Math.min(100, Math.round((writtenDays / MEMORIES_OPEN_DAYS) * 100))

  return (
    <main className="relative isolate min-h-dvh overflow-clip bg-(--memo-bg) px-4 pt-[calc(20px+env(safe-area-inset-top))] pb-32 md:px-7 md:pt-6 md:pb-12 md:pl-[calc(268px+var(--safe-left))]">
      <header className="mx-auto max-w-[1180px]">
        <h1 className="text-[26px] leading-[1.2] font-bold text-(--memo-title) md:text-[34px]">
          Kỷ niệm
        </h1>
        <p className="mt-1 text-[14.5px] text-ink md:text-[15px]">
          {loading
            ? 'Đang mở hũ kỷ niệm…'
            : error
              ? 'Chưa tải được hũ kỷ niệm.'
              : isOpen
                ? `Trong hũ có ${indexItems.length} bài viết và câu trả lời. Chạm vào hũ để rút một tờ.`
                : 'Mỗi ngày viết là một tờ giấy được bỏ vào hũ.'}
        </p>
      </header>

      {error ? (
        <div className="mx-auto mt-6 max-w-md rounded-3xl bg-card p-6 shadow-xs">
          <LoadError message={error} onRetry={() => setLoadCount((n) => n + 1)} compact />
        </div>
      ) : loading ? (
        <p className="mx-auto mt-12 max-w-[1180px] text-center text-ink-soft">Đang tải…</p>
      ) : (
        <>
          <div className="relative mx-auto mt-4 grid max-w-[1180px] grid-cols-1 items-end gap-4 lg:grid-cols-[minmax(210px,1fr)_minmax(300px,390px)_minmax(230px,1fr)] lg:gap-5.5">
            {isOpen ? (
              <section className="self-start lg:mt-4">
                <h2 className="hidden text-[15px] font-bold text-(--memo-title) md:block">
                  Rút theo cảm xúc
                </h2>
                <ul className="-mx-4 mt-2 flex flex-nowrap gap-1 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:flex-wrap md:px-0 lg:grid lg:gap-1">
                  <li className="shrink-0">
                    <button
                      type="button"
                      aria-pressed={!selectedMood}
                      onClick={() => setSelectedMood('')}
                      className={`inline-flex min-h-11.5 items-center gap-2.5 rounded-full pr-4.5 pl-2.5 text-left font-semibold whitespace-nowrap transition-colors ${
                        !selectedMood ? 'bg-card shadow-xs' : 'hover:bg-white/30'
                      }`}
                    >
                      <svg viewBox="-20 -20 40 40" width="32" height="32" aria-hidden="true">
                        <circle r="9" cx="-6" cy="-5" fill="#fdbb2e" />
                        <circle r="9" cx="7" cy="-3" fill="#f0957f" />
                        <circle r="9" cy="8" fill="#8fb6ea" />
                      </svg>
                      Tất cả
                    </button>
                  </li>
                  {availableMoods.map((mood) => (
                    <li key={mood.id} className="shrink-0">
                      <button
                        type="button"
                        aria-pressed={selectedMood === mood.id}
                        onClick={() => setSelectedMood(mood.id)}
                        className={`inline-flex min-h-11.5 items-center gap-2.5 rounded-full pr-4.5 pl-2.5 text-left font-semibold whitespace-nowrap transition-colors ${
                          selectedMood === mood.id ? 'bg-card shadow-xs' : 'hover:bg-white/30'
                        }`}
                      >
                        <MemoryFlower mood={mood} size={32} />
                        {mood.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : (
              <div className="hidden lg:block" />
            )}

            <div className="grid justify-items-center">
              <div data-guide="memories-jar" className="relative w-full">
                {/* Mặt bàn gỗ bị overflow-clip của <main> cắt gọn, không tạo chiều cao cuộn thừa. */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[calc(100%-20px)] -left-[100vw] -z-10 h-[1600px] w-[300vw]"
                  style={{ background: 'linear-gradient(var(--memo-table) 0 14px, var(--memo-table2) 14px)' }}
                />
                <MemoriesJar
                  isOpen={isOpen}
                  isJigging={isJigging}
                  paperCount={jarPaperCount}
                  remaining={remaining}
                  onPull={handlePull}
                />
              </div>
              {!isOpen && (
                <div className="relative z-1 mt-4 text-center text-[#fff8e6]">
                  <b className="text-[16px] font-bold">Viết thêm {remaining} ngày nữa để mở hũ</b>
                  <div className="mx-auto mt-2.5 h-2.25 w-52 overflow-hidden rounded-full bg-black/25">
                    <span className="block h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
                  </div>
                  <p className="mt-1.5 text-sm">{writtenDays}/{MEMORIES_OPEN_DAYS} ngày, không cần liên tiếp</p>
                </div>
              )}
            </div>

            {isOpen && lookbackList.length > 0 ? (
              <section className="relative z-1 mt-3 grid justify-items-center gap-3 self-start lg:mt-11 lg:justify-items-start">
                <h2 className="justify-self-start text-[15px] font-bold text-[#fff8e6] lg:text-(--memo-title)">
                  Ngày này
                </h2>
                {lookbackList.map((item, idx) => (
                  <button
                    key={item.entry.id}
                    type="button"
                    onClick={() => openSlipByKey(makeMemoryKey('entry', item.entry.id))}
                    className={`relative grid w-[270px] max-w-full grid-cols-[74px_1fr] items-center gap-3 rounded-[6px] bg-card p-2.5 pb-3 text-left shadow-[0_6px_16px_rgb(0_0_0/0.16)] transition-transform hover:rotate-0 hover:-translate-y-0.5 ${
                      idx === 0 ? '-rotate-2' : 'rotate-[1.6deg] lg:translate-x-3.5'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2.25 left-1/2 h-4.5 w-15.5 -translate-x-1/2 -rotate-3 bg-[#fdbb2ea8]"
                    />
                    <span
                      className="grid h-[74px] place-items-center rounded-[4px]"
                      style={{ backgroundColor: item.entry.mood ? `${item.entry.mood.color}44` : '#e9efd8' }}
                    >
                      <MemoryFlower mood={item.entry.mood} size={52} />
                    </span>
                    <span className="min-w-0">
                      <small className="block text-[13px] text-ink-soft">
                        {item.kind === 'year' ? 'Năm trước' : 'Tháng trước'}
                      </small>
                      <b className={item.entry.title?.trim() ? 'line-clamp-2 text-[15px] leading-[1.3] font-bold text-ink' : 'flex items-center text-[15px] leading-[1.3] font-bold text-ink'}>
                        <EntryTitle title={item.entry.title} mood={item.entry.mood} size={24} />
                      </b>
                    </span>
                  </button>
                ))}
              </section>
            ) : (
              <div className="hidden lg:block" />
            )}
          </div>

          {isOpen && (
            <section className="relative z-1 mx-auto mt-6 max-w-[1180px] text-[#fff8e6]">
              <h2 className="text-[15px] font-bold text-[#fff8e6]">Đã ghim</h2>
              <div className="mt-2.5 flex flex-wrap gap-3.5">
                {pinnedCards.length > 0 ? (
                  pinnedCards.map((card, idx) => (
                    <button
                      key={card.key}
                      type="button"
                      onClick={() => openSlipByKey(card.key)}
                      className={`flex min-h-12.5 items-center gap-2.5 rounded-[5px] bg-[#fffdf6] px-3.5 py-2.5 pl-2.5 text-left text-[14px] font-semibold text-[#23211d] shadow-[0_4px_10px_rgb(0_0_0/0.14)] transition-transform hover:rotate-0 ${
                        idx % 2 === 0 ? '-rotate-[1.4deg]' : 'rotate-[1.2deg]'
                      }`}
                    >
                      <MemoryFlower mood={card.mood} size={28} />
                      <span>
                        <span className={card.kind === 'entry' && !card.title?.trim() ? 'flex items-center' : 'line-clamp-1'}>
                          {card.kind === 'entry' ? (
                            <EntryTitle title={card.title} mood={card.mood} size={22} />
                          ) : (
                            card.title
                          )}
                        </span>
                        <small className="block text-[12.5px] font-normal text-[#6b675f]">
                          {formatFullDay(card.date)}
                        </small>
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="text-sm text-[#fff8e6]/90">
                    Ghim tờ bạn muốn giữ lại để đọc lại lúc cần.
                  </p>
                )}
              </div>
            </section>
          )}
        </>
      )}

      <MemoryPaperDialog
        dialogRef={dialogRef}
        today={today}
        openNote={openNote}
        noteLoading={noteLoading}
        noteError={noteError}
        pinNotice={pinNotice}
        pinnedKeys={pinnedKeys}
        pinBusy={pinBusy}
        onPull={handlePull}
        onTogglePin={handleTogglePin}
      />

      {toast && (
        <div
          role="status"
          className="fixed top-5 left-1/2 z-40 max-w-[92vw] -translate-x-1/2 rounded-full bg-[#23211d] px-5 py-2.5 text-center text-sm font-semibold text-[#fffdf6] shadow-md"
        >
          {toast}
        </div>
      )}
    </main>
  )
}
