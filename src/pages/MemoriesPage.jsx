// Trang Kỷ niệm (/ky-niem, mục 2.24):
//   - Dưới 30 ngày viết: hũ đóng nắp kèm tiến độ.
//   - Từ 30 ngày viết: hũ giấy rút ngẫu nhiên, lọc theo cảm xúc, "Ngày này" (năm trước / tháng trước), "Đã ghim" (tối đa 12).
// Không có chữ "Bốc một tờ" và không có nút riêng để rút.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import Button from '../components/Button.jsx'
import { FlowerIcon } from '../components/Flower.jsx'
import LoadError from '../components/LoadError.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { formatShortDay, toDay } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { getLookbackEntries, getWrittenDays } from '../lib/entries.js'
import {
  formatMemoryAge,
  getAllMoods,
  getMemoryDetail,
  getMemoryIndex,
  getPinnedCards,
  makeMemoryKey,
  MAX_PINNED_NOTES,
  MEMORIES_OPEN_DAYS,
  pickNextMemory,
} from '../lib/memories.js'
import { useMemoriesBadge } from '../lib/MemoriesBadgeContext.jsx'
import { isMotionReduced } from '../lib/scenePlay.js'
import { useNow } from '../lib/useNow.js'

const PAPER_COLORS = ['#fdbb2e', '#c6b5f5', '#f6ebcf', '#8fb6ea', '#f0957f', '#c9db6a', '#f3b8c6', '#7cc4b4']

function seededRandom(seed) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Vẽ cố định tối đa 52 tờ giấy gấp trong hũ (không đổi mỗi lần vẽ lại).
function buildJarPapers(count) {
  const rand = seededRandom(11)
  const per = 7
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / per)
    return {
      i,
      x: Math.round(-96 + (i % per) * 32 + rand() * 12 + (row % 2 ? 9 : -4)),
      y: Math.round(-20 - row * 25 - rand() * 7),
      rot: Math.round(rand() * 70 - 35),
      color: PAPER_COLORS[Math.floor(rand() * PAPER_COLORS.length)],
      type: i % 4,
    }
  })
}

const FULL_JAR_PAPERS = buildJarPapers(52)

function MemoryFlower({ mood, size = 44 }) {
  if (!mood) {
    return (
      <svg viewBox="-28 -58 56 60" width={size} height={size} aria-hidden="true" className="shrink-0">
        <path d="M0 0V-50" stroke="#6e9a3a" strokeWidth="4" strokeLinecap="round" />
        <path
          d="M0 -6C-18 -6 -22 -18 -23 -25C-10 -24 -2 -18 0 -6zM0 -20C16 -20 21 -31 22 -38C9 -36 2 -32 0 -20zM0 -34C-12 -35 -15 -44 -15 -50C-6 -49 0 -44 0 -34z"
          fill="#9dbf4e"
        />
      </svg>
    )
  }
  return <FlowerIcon flower={mood.flower} color={mood.color} face={mood.face} size={size} />
}

function JarPaperBits({ count }) {
  const items = FULL_JAR_PAPERS.slice(0, Math.min(52, Math.max(0, count)))
  return items.map((p) => (
    <g key={p.i} transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}>
      {p.type === 0 && (
        <>
          <rect x="-17" y="-11" width="34" height="22" rx="2" fill={p.color} />
          <path d="M-17 -11L0 3L17 -11z" fill="#fff" opacity="0.45" />
          <circle cy="2" r="3.4" fill="#74443a" />
        </>
      )}
      {p.type === 1 && (
        <>
          <path d="M0 -17L5 -6L17 -5L8 3L11 15L0 8L-11 15L-8 3L-17 -5L-5 -6z" fill={p.color} />
          <path d="M0 -17L0 8L-11 15L-8 3L-17 -5L-5 -6z" fill="#fff" opacity="0.28" />
        </>
      )}
      {p.type === 2 && (
        <>
          <rect x="-19" y="-7" width="38" height="14" rx="7" fill={p.color} />
          <ellipse cx="17" rx="3" ry="6" fill="#fff" opacity="0.6" />
          <path d="M-3 -8V8M2 -8V8" stroke="#a5301f" strokeWidth="3" />
        </>
      )}
      {p.type === 3 && (
        <>
          <path d="M-15 -13H9L16 -5V13H-15z" fill={p.color} />
          <path d="M9 -13V-5H16z" fill="#fff" opacity="0.6" />
          <path d="M-9 -4H4M-9 2H9M-9 8H6" stroke="#23211d" strokeWidth="1.6" opacity="0.35" />
        </>
      )}
    </g>
  ))
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M8 3h8l-1 7 3 3H6l3-3zM12 13v8" />
    </svg>
  )
}

function formatFullDay(dateStr) {
  const [y, m, d] = String(dateStr).split('-')
  return `${d}/${m}/${y}`
}

export default function MemoriesPage() {
  const { profile, saveProfile } = useAuth()
  const { markSeen } = useMemoriesBadge()
  const today = toDay(useNow())

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loadCount, setLoadCount] = useState(0)
  const [writtenDays, setWrittenDays] = useState(0)
  const [indexItems, setIndexItems] = useState([])
  const [moods, setMoods] = useState([])
  const [lookbackList, setLookbackList] = useState([])
  const [pinnedCards, setPinnedCards] = useState([])

  const [selectedMood, setSelectedMood] = useState('')
  const [isJigging, setIsJigging] = useState(false)
  const [openNote, setOpenNote] = useState(null)
  const [noteLoading, setNoteLoading] = useState(false)
  const [noteError, setNoteError] = useState('')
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

  // Mở trang Kỷ niệm thì tắt chấm đỏ của hôm nay.
  useEffect(() => {
    markSeen()
  }, [markSeen])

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
    getPinnedCards(pinnedKeys)
      .then((cards) => {
        if (!ignore) setPinnedCards(cards)
      })
      .catch(() => {
        if (!ignore) setPinnedCards([])
      })
    return () => {
      ignore = true
    }
  }, [pinnedKeys, writtenDays])

  // Chỉ hiện cảm xúc có ít nhất 1 bài trong hũ (kể cả cảm xúc đã ẩn).
  const availableMoods = useMemo(() => {
    const moodIdsInJar = new Set(
      indexItems.filter((it) => it.kind === 'entry' && it.mood_id).map((it) => it.mood_id),
    )
    return moods.filter((m) => moodIdsInJar.has(m.id))
  }, [indexItems, moods])

  const openSlipByKey = useCallback(async (key) => {
    setNoteError('')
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
    const key = note.key
    const isPinned = pinnedKeys.includes(key)
    let nextPins
    if (isPinned) {
      nextPins = pinnedKeys.filter((k) => k !== key)
    } else {
      if (pinnedKeys.length >= MAX_PINNED_NOTES) {
        showToast(`Đã ghim đủ ${MAX_PINNED_NOTES} tờ. Bỏ ghim bớt rồi ghim thêm nhé.`)
        return
      }
      nextPins = [key, ...pinnedKeys]
    }
    setPinBusy(true)
    const err = await saveProfile({ pinned_notes: nextPins })
    setPinBusy(false)
    if (err) showToast(err)
  }

  const isOpen = writtenDays >= MEMORIES_OPEN_DAYS
  const jarPaperCount = isOpen ? Math.min(52, Math.max(8, indexItems.length)) : 12
  const remaining = Math.max(0, MEMORIES_OPEN_DAYS - writtenDays)
  const percent = Math.min(100, Math.round((writtenDays / MEMORIES_OPEN_DAYS) * 100))

  return (
    <main className="relative isolate min-h-dvh overflow-x-clip bg-(--memo-bg) px-4 pt-[calc(20px+env(safe-area-inset-top))] pb-32 md:px-7 md:pt-6 md:pb-12 md:pl-[calc(268px+var(--safe-left))]">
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
            {/* Cột trái: lọc theo cảm xúc */}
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

            {/* Giữa: hũ thủy tinh trên mặt bàn gỗ */}
            <div className="grid justify-items-center">
              <div className="relative w-full">
                {/* Mặt bàn gỗ kéo rộng hết màn hình */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[calc(100%-20px)] -left-[100vw] -z-10 h-[520px] w-[300vw] lg:h-[420px]"
                  style={{ background: 'linear-gradient(var(--memo-table) 0 14px, var(--memo-table2) 14px)' }}
                />
                <button
                  type="button"
                  onClick={handlePull}
                  aria-label={isOpen ? 'Chạm vào hũ để rút một tờ kỷ niệm' : `Hũ chưa mở, viết thêm ${remaining} ngày nữa`}
                  className={`memo-jar block w-full cursor-pointer ${isJigging ? 'is-jig' : ''} ${!isOpen ? 'is-locked' : ''}`}
                >
                  <svg viewBox="-150 -330 300 340" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className="mx-auto h-[330px] w-full overflow-visible lg:h-[min(56vh,430px)]">
                    <ellipse cy="0" rx="128" ry="11" fill="rgb(0 0 0 / 0.14)" />
                    <g className="memo-jar-body">
                      <path
                        d="M-122 -14Q-128 -200 -116 -232Q-106 -258 -84 -268H84Q106 -258 116 -232Q128 -200 122 -14Q120 0 100 0H-100Q-120 0 -122 -14z"
                        fill="var(--memo-glass)"
                      />
                      <clipPath id="memo-jar-clip">
                        <path d="M-117 -14Q-122 -200 -111 -232H111Q122 -200 117 -14Q115 -4 100 -4H-100Q-115 -4 -117 -14z" />
                      </clipPath>
                      <g clipPath="url(#memo-jar-clip)">
                        <JarPaperBits count={jarPaperCount} />
                      </g>
                      <path
                        d="M-122 -14Q-128 -200 -116 -232Q-106 -258 -84 -268H84Q106 -258 116 -232Q128 -200 122 -14Q120 0 100 0H-100Q-120 0 -122 -14z"
                        fill="none"
                        stroke="var(--memo-gl)"
                        strokeWidth="6"
                      />
                      <path d="M-103 -214Q-110 -130 -105 -60" stroke="#fff" strokeWidth="9" strokeLinecap="round" fill="none" opacity="0.6" />
                      <path d="M-92 -272H92" stroke="#c98a3c" strokeWidth="7" strokeLinecap="round" />
                      <path d="M-4 -270C-34 -292 -44 -262 -4 -266C36 -262 34 -292 -4 -270zM-6 -266L-22 -238M0 -266L14 -238" fill="#e5836c" stroke="#e5836c" strokeWidth="4" strokeLinejoin="round" />
                      <g className="memo-lid">
                        <path d="M-84 -278V-306Q-84 -316 -72 -316H72Q84 -316 84 -306V-278z" fill="#c4915d" />
                        <path d="M-84 -290H84" stroke="#a8743f" strokeWidth="3" />
                        <g fill="#a8743f">
                          <circle cx="-50" cy="-302" r="3" />
                          <circle cx="-12" cy="-300" r="2.4" />
                          <circle cx="34" cy="-304" r="3" />
                          <circle cx="62" cy="-299" r="2.4" />
                        </g>
                      </g>
                    </g>
                  </svg>
                </button>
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

            {/* Cột phải: Ngày này (năm trước / tháng trước) */}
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
                      <b className="line-clamp-2 text-[15px] leading-[1.3] font-bold text-ink">
                        {item.entry.title || 'Không tiêu đề'}
                      </b>
                    </span>
                  </button>
                ))}
              </section>
            ) : (
              <div className="hidden lg:block" />
            )}
          </div>

          {/* Trên mặt bàn: các tờ đã ghim */}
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
                        <span className="line-clamp-1">{card.title}</span>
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

      {/* Hộp tờ giấy kẻ dòng */}
      <dialog
        ref={dialogRef}
        aria-labelledby="memory-paper-title"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current.close()
        }}
        className="m-auto w-[min(560px,calc(100vw-28px))] max-w-none overflow-visible border-0 bg-transparent p-0 text-[#23211d] backdrop:bg-[#0c1f2499]"
      >
        <div className="memo-paper relative max-h-[86vh] overflow-auto rounded-[8px] px-6 pt-7 pb-6 shadow-[0_18px_50px_rgb(0_0_0/0.32)] sm:px-8.5">
          <button
            type="button"
            aria-label="Đóng"
            onClick={() => dialogRef.current?.close()}
            className="absolute top-2.5 right-2.5 flex size-11 items-center justify-center rounded-full text-2xl hover:bg-[#f1eddd]"
          >
            ×
          </button>

          {noteLoading ? (
            <p className="py-8 text-center text-[#6b675f]">Đang mở tờ giấy…</p>
          ) : noteError ? (
            <div className="py-4">
              <p className="font-semibold text-[#a5301f]">{noteError}</p>
              <div className="mt-4 flex gap-2.5 bg-[#fffdf6] pt-2">
                <Button onClick={handlePull}>Rút tờ khác</Button>
                <Button onClick={() => dialogRef.current?.close()}>Đóng</Button>
              </div>
            </div>
          ) : openNote ? (
            <>
              <div className="flex items-center gap-4 bg-[#fffdf6] pb-1.5">
                <MemoryFlower mood={openNote.mood} size={64} />
                <div className="min-w-0 pr-8">
                  <small className="block text-[14px] text-[#6b675f]">
                    {openNote.kind === 'answer' ? 'Câu hỏi ngày' : 'Nhật ký ngày'}{' '}
                    {formatShortDay(openNote.date)}/{openNote.date.slice(0, 4)}, {formatMemoryAge(openNote.date, today)}
                  </small>
                  <h2 id="memory-paper-title" className="text-[22px] leading-[1.3] font-bold">
                    {openNote.title}
                  </h2>
                </div>
              </div>

              {openNote.kind === 'entry' ? (
                <p
                  className="mt-2 max-h-[170px] overflow-hidden text-[17px] leading-[34px] whitespace-pre-wrap"
                  style={{
                    maskImage: 'linear-gradient(#000 62%, transparent)',
                    WebkitMaskImage: 'linear-gradient(#000 62%, transparent)',
                  }}
                >
                  {openNote.text || 'Bài viết chưa có chữ.'}
                </p>
              ) : (
                <p className="mt-2 max-h-[260px] overflow-y-auto text-[17px] leading-[34px] whitespace-pre-wrap">
                  {openNote.text}
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-2.5 bg-[#fffdf6] pt-2.5">
                {openNote.kind === 'entry' && (
                  <Link
                    to={`/nhat-ky/${openNote.id}`}
                    className="press-main inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-5 font-semibold text-[#23211d]"
                  >
                    Đọc cả bài
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handlePull}
                  className="press-plain inline-flex min-h-11 items-center justify-center rounded-full border-[1.5px] border-[#dad7cd] bg-[#fffdf6] px-5 font-semibold hover:bg-[#f1eddd]"
                >
                  Rút tờ khác
                </button>
                <button
                  type="button"
                  disabled={pinBusy}
                  aria-pressed={pinnedKeys.includes(openNote.key)}
                  onClick={() => handleTogglePin(openNote)}
                  className="press-plain inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border-[1.5px] border-[#dad7cd] bg-[#fffdf6] px-4.5 font-semibold hover:bg-[#f1eddd] disabled:opacity-50"
                >
                  <PinIcon />
                  {pinnedKeys.includes(openNote.key) ? 'Bỏ ghim' : 'Ghim lại'}
                </button>
              </div>
            </>
          ) : null}
        </div>
      </dialog>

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
