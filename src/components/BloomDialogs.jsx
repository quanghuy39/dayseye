// Hai hộp thoại báo đã lưu xong: hoa vừa nở (viết bài) và vừa mọc cây lá (trả lời câu hỏi),
// có báo tưới cây (nếu ngày viết/trả lời bù được tưới), chuỗi ngày và các nhân vật vừa mở khóa.
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { CHARACTER_BY_KIND, getEligibleKinds, unlockCharacters, unlockRareColors } from '../lib/characters.js'
import { getEligibleRareKinds, RARE_COLORS } from '../lib/rareColors.js'
import { formatShortDay, isOnTime, toDay } from '../lib/dates.js'
import { getWrittenDays } from '../lib/entries.js'
import { getLongestStreak, getStreak, getStreakDays, getWateredDays } from '../lib/garden.js'
import { PERCHES } from '../lib/guests.js'
import { collectSeeds, formatBackfillNotice, summarizeSeedReward } from '../lib/seeds.js'
import { useGuide } from '../lib/GuideContext.jsx'
import { useMemoriesBadge } from '../lib/MemoriesBadgeContext.jsx'
import { useScenery } from '../lib/SceneryContext.jsx'
import { useSeeds } from '../lib/SeedsContext.jsx'
import Button, { LinkButton } from './Button.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import Flower, { Bud, Leaf } from './Flower.jsx'
import Guest, { GUEST_NAMES } from './Guest.jsx'
import SeedIcon from './SeedIcon.jsx'

const STEM = 'var(--plant-stem)'

function joinNames(kinds) {
  const names = kinds.map((kind) => GUEST_NAMES[kind])
  if (names.length === 1) return `một ${names[0]}`
  if (names.length === 2) return `${names[0]} và ${names[1]}`
  return `${names.slice(0, -1).join(', ')} và ${names.at(-1)}`
}

// Hiện ở lần hoàn thành đầu tiên. mood trống nghĩa là bài không chọn cảm xúc.
export function BloomDialog({ day, publishedAt, mood, onClose }) {
  const date = formatShortDay(day)
  const onTime = isOnTime(publishedAt, day)
  let title, message, plant
  if (!mood) {
    title = `Ngày ${date} có thêm một cây lá xanh`
    message = `Chọn cảm xúc cho bài thì cây sẽ ${onTime ? 'nở hoa' : 'thành nụ hoa'}.`
    plant = <Leaf stem={STEM} />
  } else if (onTime) {
    title = `Bông hoa ngày ${date} đã nở`
    message = `Bạn chọn cảm xúc ${mood.name}.`
    plant = <Flower {...mood} stem={STEM} />
  } else {
    title = `Ngày ${date} có thêm một nụ hoa`
    message = `Bạn chọn cảm xúc ${mood.name}. Bài viết bù thì mọc nụ hoa.`
    plant = <Bud color={mood.color} stem={STEM} />
  }

  return (
    <PlantDialog
      title={title}
      message={message}
      plant={plant}
      day={day}
      eventTime={publishedAt}
      onTime={onTime}
      seedReason="entry"
      onClose={onClose}
      replaceAddress
    />
  )
}

// Hiện khi trả lời câu hỏi lần đầu mà ngày đó chưa có bài nhật ký.
export function LeafDialog({ day, answeredAt, onClose }) {
  const onTime = isOnTime(answeredAt, day)
  return (
    <PlantDialog
      title={`Ngày ${formatShortDay(day)} có thêm một cây lá xanh`}
      message={`Viết nhật ký và chọn cảm xúc, cây sẽ ${onTime ? 'nở hoa' : 'thành nụ hoa'}.`}
      plant={<Leaf stem={STEM} />}
      day={day}
      eventTime={answeredAt}
      onTime={onTime}
      seedReason="answer"
      onClose={onClose}
    />
  )
}

function PlantDialog({ title, message, plant, day, eventTime, onTime, seedReason, onClose, replaceAddress }) {
  const { loading, isWatered, streak, newGuests, newRares = [], seedReward, failed } = useSavedDay(day, eventTime, onTime, seedReason)
  const guide = useGuide()
  const navigate = useNavigate()
  const showStreak = onTime || isWatered
  // Trong lúc đang đi 5 bước người mới thì đóng hộp hoặc bấm "Xem khu vườn" đều về trang chủ, không gọi onClose (tránh mở trang đọc bài).
  const inNewTour = Boolean(guide?.isNewUserTourActive)
  const garden = inNewTour
    ? { to: '/', state: newGuests.length > 0 ? { newGuests } : undefined }
    : newGuests.length > 0
      ? { to: '/', state: { newGuests } }
      : { to: `/lich?thang=${day.slice(0, 7)}` }
  const handleFinish = () => {
    if (inNewTour) {
      guide.advanceNewTour('ask')
      navigate('/', { replace: true })
      return
    }
    onClose()
  }
  const firstNew = newGuests[0] ?? null
  const backfillText = seedReward ? formatBackfillNotice(seedReward.backfillAmount) : ''

  return (
    <Dialog title={title} onClose={handleFinish}>
      <p className="text-ink-soft">{message}</p>
      <div className="flex justify-center overflow-hidden rounded-[20px] bg-garden pt-3">
        <svg
          width="110"
          height="145"
          viewBox="-39 -98 78 103"
          className={firstNew ? 'mt-5 overflow-visible' : ''}
          aria-hidden="true"
        >
          <g className="sway">{plant}</g>
          {firstNew && <ArrivingGuest kind={firstNew} plantState={plant.type === Leaf ? 'leaf' : 'flower'} />}
        </svg>
      </div>
      {isWatered && (
        <p className="font-semibold">Đã tưới cây cho ngày {formatShortDay(day)}.</p>
      )}
      {!loading && !failed && !showStreak && <p>Viết bù hoặc trả lời bù không cộng vào chuỗi ngày.</p>}
      {showStreak && !failed && <StreakLine streak={streak} />}
      {newGuests.length > 0 && (
        <p className="rounded-2xl bg-highlight px-4 py-3 font-semibold text-on-brand">
          Có {joinNames(newGuests)} vừa ghé vườn bạn.
        </p>
      )}
      {newRares.length > 0 && (
        <div className="space-y-1 rounded-2xl bg-(--answer-field) px-4 py-2.5 text-sm font-semibold">
          {newRares.map((kind) => (
            <p key={kind}>
              {CHARACTER_BY_KIND[kind]?.label ?? kind} có thêm màu {RARE_COLORS[kind]?.label ?? 'hiếm'}.
            </p>
          ))}
        </div>
      )}
      {seedReward && seedReward.amount > 0 && (
        <div className="flex items-center gap-3.5 rounded-[18px] bg-highlight px-4 py-3 text-on-brand">
          <span className="flex shrink-0 items-center gap-1.5 text-[27px] leading-none font-bold">
            <SeedIcon size={24} />+{seedReward.amount}
          </span>
          <div className="min-w-0 flex-1 text-sm leading-snug font-semibold">
            {seedReward.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
            {seedReward.total !== null && (
              <p className="font-normal">Bạn có {seedReward.total} hạt giống</p>
            )}
          </div>
        </div>
      )}
      {backfillText && <p className="text-sm text-ink-soft">{backfillText}</p>}
      <DialogButtons>
        <LinkButton {...garden} replace={replaceAddress} onClick={inNewTour ? () => guide.advanceNewTour('ask') : undefined}>
          Xem khu vườn
        </LinkButton>
        <Button kind="main" autoFocus onClick={handleFinish}>
          Xong
        </Button>
      </DialogButtons>
    </Dialog>
  )
}

function ArrivingGuest({ kind, plantState }) {
  const groundSpot = { x: 40, y: -3 }
  const { x, y } = ['bird', 'snail', 'rabbit'].includes(kind) ? groundSpot : PERCHES[plantState]
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={`guest-arrive guest-${kind}`}>
        <Guest kind={kind} />
      </g>
    </g>
  )
}

// Tính tưới cây, chuỗi ngày, mở khóa nhân vật mới rồi mới gọi collectSeeds để hộp báo có cả 10 hạt của nhân vật.
// cacheKey đảm bảo React StrictMode chạy effect 2 lần vẫn nhận lại đúng kết quả lần đầu.
function useSavedDay(day, eventTime, onTime, seedReason) {
  const { setSeeds } = useSeeds() ?? {}
  const { checkSceneryUnlock } = useScenery() ?? {}
  const { refresh: refreshMemories } = useMemoriesBadge()
  const [result, setResult] = useState({
    loading: true,
    isWatered: false,
    streak: null,
    newGuests: [],
    newRares: [],
    seedReward: null,
    failed: false,
  })

  useEffect(() => {
    let ignore = false
    const today = toDay(new Date(eventTime || Date.now()))
    const cacheKey = `${day}:${eventTime ?? ''}`

    getWrittenDays()
      .then(async ({ on_time: onTimeDays, late: lateDays = [] }) => {
        const wateredDays = getWateredDays(onTimeDays, lateDays)
        const streakDays = getStreakDays(onTimeDays, lateDays)
        const isWatered = !onTime && wateredDays.includes(day)
        const streak = getStreak(streakDays, today)
        const longest = getLongestStreak(streakDays)

        let newGuests = []
        let newRares = []
        if (onTime || isWatered) {
          const eligible = getEligibleKinds(longest)
          if (eligible.length > 0) {
            try {
              const added = await unlockCharacters(eligible, cacheKey)
              newGuests = added.map((row) => row.kind)
            } catch {
              newGuests = []
            }
          }
          const rareEligible = getEligibleRareKinds(longest, eligible)
          if (rareEligible.length > 0) {
            try {
              newRares = await unlockRareColors(rareEligible, cacheKey)
            } catch {
              newRares = []
            }
          }
        }

        // Gọi collectSeeds sau unlockCharacters. Lỗi hạt không bao giờ chặn hộp báo hay chuỗi ngày.
        let seedReward = null
        try {
          const seedResult = await collectSeeds(cacheKey)
          if (typeof seedResult?.total === 'number') setSeeds?.(seedResult.total)
          seedReward = summarizeSeedReward(seedResult, { day, reason: seedReason, newGuests })
        } catch {
          seedReward = null
        }

        // Kiểm tra mở khóa cảnh vật (lỗi không chặn hộp báo hay lưu bài).
        checkSceneryUnlock?.()
        refreshMemories?.()

        if (!ignore) {
          setResult({ loading: false, isWatered, streak, newGuests, newRares, seedReward, failed: false })
        }
      })
      .catch(() => {
        if (!ignore) setResult({ loading: false, isWatered: false, streak: null, newGuests: [], newRares: [], seedReward: null, failed: true })
      })

    return () => {
      ignore = true
    }
  }, [day, eventTime, onTime, seedReason])

  return result
}

function StreakLine({ streak }) {
  if (streak === null) return <p className="flex h-12 items-center text-ink-soft">Đang đếm chuỗi ngày…</p>
  return (
    <p className="h-12 font-semibold">
      <strong className="text-[34px] leading-12">{streak}</strong> ngày liên tiếp
    </p>
  )
}
