// Hộp của ngày, mở khi chạm vào một ngày ở khu vườn trang chủ hoặc ở Lịch viết.
// Hỗ trợ tưới cây miễn phí (mục 2.13) và Bình tưới hòa hôi (mục 2.26).
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { CHARACTER_BY_KIND } from '../lib/characters.js'
import { formatDayMonth, formatShortDay, formatTime, formatWeekdayName, isOnTime, toDay } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { syncStreakAfterChange } from '../lib/dayUnlocks.js'
import { getFirstOnTimeDay, getRescueInfo, getWaterInfo } from '../lib/garden.js'
import { useAuth } from '../lib/AuthContext.jsx'
import { useMemoriesBadge } from '../lib/MemoriesBadgeContext.jsx'
import { queueNewGuests } from '../lib/newGuestNotice.js'
import { RARE_COLORS } from '../lib/rareColors.js'
import { useScenery } from '../lib/SceneryContext.jsx'
import { useSeeds } from '../lib/SeedsContext.jsx'
import { getUnusedStreakCans, rescueDay, STREAK_CAN_PRICE } from '../lib/streakCan.js'
import Button, { LinkButton } from './Button.jsx'
import DayCluster from './DayCluster.jsx'
import { WateringCan } from './DayPlant.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import EntryTitle from './EntryTitle.jsx'
import { GUEST_NAMES } from './Guest.jsx'
import Icon from './Icon.jsx'
import SeedIcon from './SeedIcon.jsx'
import { SavedPot, StreakCanArt, StreakCanSvg, WaterDrop } from './StreakCan.jsx'

function getMessage({ day, state, mood, entries }, today) {
  if (state === 'flower') return `Cảm xúc: ${mood.name}.`
  if (state === 'bud') return `Cảm xúc: ${mood.name}.`
  if (entries.length > 0) return 'Chưa có bài nào chọn cảm xúc nên mọc cây lá.'
  const plant = day === today ? 'cây sẽ nở hoa' : 'cây sẽ thành nụ hoa'
  return `Chỉ trả lời câu hỏi nên mọc cây lá. Viết nhật ký và chọn cảm xúc, ${plant}.`
}

function getTimeText(time, day) {
  const date = new Date(time)
  return isOnTime(time, day) ? `lúc ${formatTime(date)}` : `bù ngày ${formatShortDay(toDay(date))} lúc ${formatTime(date)}`
}

function joinGuestNames(kinds) {
  const names = kinds.map((kind) => GUEST_NAMES[kind])
  if (names.length === 1) return `một ${names[0]}`
  if (names.length === 2) return `${names[0]} và ${names[1]}`
  return `${names.slice(0, -1).join(', ')} và ${names.at(-1)}`
}

function ItemLink({ to, title, detail }) {
  return (
    <li>
      <Link to={to} className="press-strong press-soft flex min-h-14 items-center gap-3 rounded-2xl bg-(--answer-field) px-4 py-2.5">
        <span className="min-w-0 flex-1">
          <strong className={typeof title === 'string' ? 'line-clamp-2 font-semibold wrap-anywhere' : 'flex items-center font-semibold'}>
            {title}
          </strong>
          <span className="text-[13px]">{detail}</span>
        </span>
        <Icon name="next" size={18} />
      </Link>
    </li>
  )
}

export default function DayDialog({ item, today, stats, onClose, onRescued }) {
  const { user } = useAuth()
  const { day, state, entries, answer } = item
  const year = day.slice(0, 4) === today.slice(0, 4) ? '' : `, ${day.slice(0, 4)}`
  const isEmpty = state === 'empty'
  const isSaved = state === 'saved'
  const isWritten = !isEmpty && !isSaved
  const waterInfo = isEmpty && stats ? getWaterInfo(day, today, stats) : null
  const rescueInfo = !isSaved && stats ? getRescueInfo(day, today, stats) : null
  const firstOnTimeDay = stats ? getFirstOnTimeDay(stats.onTimeDays) : null
  const isBeforeFirst = Boolean(isEmpty && firstOnTimeDay && day < firstOnTimeDay)
  const firstDayText = firstOnTimeDay
    ? firstOnTimeDay.slice(0, 4) === today.slice(0, 4)
      ? formatShortDay(firstOnTimeDay)
      : `${formatShortDay(firstOnTimeDay)}/${firstOnTimeDay.slice(0, 4)}`
    : ''
  const monthNumber = Number(day.slice(5, 7))

  const { seeds, setSeeds } = useSeeds() ?? {}
  const { checkSceneryUnlock } = useScenery() ?? {}
  const { refresh: refreshMemories } = useMemoriesBadge()

  const [cansCount, setCansCount] = useState(null) // null = chưa tải xong hoặc lỗi
  const [cansError, setCansError] = useState('')
  const [busy, setBusy] = useState(false)
  const [rescueError, setRescueError] = useState('')
  const [savedResult, setSavedResult] = useState(null) // dữ liệu màn kết quả (không mất khi reload dữ liệu nền)

  useEffect(() => {
    if (!rescueInfo?.canRescue || savedResult) return undefined
    let ignore = false
    getUnusedStreakCans()
      .then((list) => {
        if (!ignore) {
          setCansCount(list.length)
          setCansError('')
        }
      })
      .catch(() => {
        if (!ignore) setCansError('Chưa kiểm tra được số bình tưới.')
      })
    return () => {
      ignore = true
    }
  }, [day, rescueInfo?.canRescue, savedResult])

  const hasCan = cansCount !== null && cansCount > 0
  const seedKnown = typeof seeds === 'number'
  const missingSeeds = seedKnown ? Math.max(0, STREAK_CAN_PRICE - seeds) : 0
  const canUse = !busy && cansCount !== null && (hasCan || (seedKnown && missingSeeds === 0))

  async function handleRescue() {
    if (!canUse) return
    setRescueError('')
    setBusy(true)
    try {
      const res = await rescueDay(day, !hasCan)
      if (typeof res.total === 'number') setSeeds?.(res.total)
      if (typeof res.cansLeft === 'number') setCansCount(res.cansLeft)

      // Mở khóa con vật và màu hiếm TRƯỚC khi tải lại khu vườn, để useCharacters không cướp mất thông báo.
      let synced = null
      try {
        synced = await syncStreakAfterChange({
          day,
          today,
          cacheKey: `rescue:${day}`,
          onTime: false,
          seedReason: null,
          setSeeds,
          checkSceneryUnlock,
          refreshMemories,
        })
      } catch {
        synced = null
      }

      if (synced?.newGuests?.length > 0) queueNewGuests(user?.id, synced.newGuests)
      setSavedResult({
        wasWritten: isWritten,
        missingDays: rescueInfo?.missingDays ?? 0,
        streak: synced?.streak ?? null,
        newGuests: synced?.newGuests ?? [],
        newRares: synced?.newRares ?? [],
        seedReward: synced?.seedReward ?? null,
        syncFailed: synced === null,
      })
      onRescued?.(synced?.newGuests ?? [])
    } catch (err) {
      setRescueError(getDbErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const title = `${formatWeekdayName(day)}, ${formatDayMonth(day)}${year}`

  if (savedResult) {
    return (
      <Dialog title={title} onClose={onClose}>
        <div className="flex justify-center overflow-hidden rounded-[20px] bg-garden pt-3">
          <svg width="140" height="150" viewBox="-60 -106 130 112" className="overflow-visible" aria-hidden="true">
            <g className={savedResult.wasWritten ? '' : 'rescue-pot-anim'}>
              {savedResult.wasWritten ? <DayCluster {...item} stem="var(--plant-stem)" /> : <SavedPot stem="var(--plant-stem)" />}
            </g>
            <g className="rescue-can-anim">
              <g transform="scale(0.68)">
                <StreakCanArt pouring />
              </g>
            </g>
            <WaterDrop x={-3} y={-54} scale={0.78} className="rescue-drop-1" />
            <WaterDrop x={6} y={-52} scale={0.65} className="rescue-drop-2" />
            <WaterDrop x={-8} y={-50} scale={0.6} className="rescue-drop-3" />
          </svg>
        </div>

        <p className="font-semibold">
          {savedResult.syncFailed
            ? 'Đã cứu ngày này.'
            : savedResult.missingDays === 0 && savedResult.streak !== null
              ? `Chuỗi đã nối lại: ${savedResult.streak} ngày liên tiếp.`
              : `Đã cứu ngày này. Còn ${savedResult.missingDays} ngày lỡ nữa ở phía sau thì chuỗi mới nối tới hôm nay.`}
        </p>

        {savedResult.newGuests.length > 0 && (
          <p className="rounded-2xl bg-highlight px-4 py-3 font-semibold text-on-brand">
            Có {joinGuestNames(savedResult.newGuests)} vừa ghé vườn bạn.
          </p>
        )}
        {savedResult.newRares.length > 0 && (
          <div className="space-y-1 rounded-2xl bg-(--answer-field) px-4 py-2.5 text-sm font-semibold">
            {savedResult.newRares.map((kind) => (
              <p key={kind}>
                {CHARACTER_BY_KIND[kind]?.label ?? kind} có thêm màu {RARE_COLORS[kind]?.label ?? 'hiếm'}.
              </p>
            ))}
          </div>
        )}
        {savedResult.seedReward && savedResult.seedReward.amount > 0 && (
          <div className="flex items-center gap-3.5 rounded-[18px] bg-highlight px-4 py-3 text-on-brand">
            <span className="flex shrink-0 items-center gap-1.5 text-[25px] leading-none font-bold">
              <SeedIcon size={22} />+{savedResult.seedReward.amount}
            </span>
            <div className="min-w-0 flex-1 text-sm leading-snug font-semibold">
              {savedResult.seedReward.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
        )}

        <DialogButtons>
          {!savedResult.wasWritten && <LinkButton to={`/nhat-ky/viet?ngay=${day}`}>Viết bù</LinkButton>}
          <Button kind="main" autoFocus onClick={onClose}>
            Đóng
          </Button>
        </DialogButtons>
      </Dialog>
    )
  }

  const rescueCard = rescueInfo?.canRescue && (
    <section className="rounded-2xl bg-(--answer-field) px-4 py-3.5 text-sm leading-relaxed">
      <div className="flex items-center gap-3.5">
        <StreakCanSvg className="h-15 w-16 shrink-0 overflow-visible" />
        <div className="min-w-0">
          <p className="font-bold">Bình tưới hòa hôi</p>
          <p className="mt-0.5">
            {rescueInfo.missingDays === 0
              ? `Không cần viết bù. Chuỗi của bạn thành ${rescueInfo.nextStreak} ngày ngay.`
              : `Ngày này được cứu, nhưng còn ${rescueInfo.missingDays} ngày lỡ nữa ở phía sau. Cứu đủ thì chuỗi mới nối tới hôm nay.`}
          </p>
        </div>
      </div>
      <div className="mt-2.5 space-y-0.5 text-[13.5px] text-ink-soft">
        <p>
          {cansError
            ? cansError
            : cansCount === null
              ? 'Đang kiểm tra số bình tưới…'
              : hasCan
                ? `Bạn đang có ${cansCount} bình.`
                : !seedKnown
                  ? 'Bạn chưa có bình nào.'
                  : missingSeeds > 0
                    ? `Bạn chưa có bình nào. Một bình giá ${STREAK_CAN_PRICE} hạt, bạn còn thiếu ${missingSeeds} hạt.`
                    : `Bạn chưa có bình nào, có ${seeds} hạt.`}
        </p>
        <p>Cứu được các ngày trong 30 ngày gần đây.</p>
      </div>
      {rescueError && (
        <p role="alert" className="mt-2 font-semibold text-danger">
          {rescueError}
        </p>
      )}
      <div className="mt-3">
        <Button kind="main" disabled={!canUse} onClick={handleRescue} className="w-full sm:w-auto">
          {busy
            ? 'Đang tưới…'
            : hasCan
              ? 'Dùng 1 bình'
              : `Mua và dùng, ${STREAK_CAN_PRICE} hạt`}
        </Button>
      </div>
    </section>
  )

  return (
    <Dialog title={title} onClose={onClose}>
      {isSaved ? (
        <>
          <div className="flex justify-center overflow-hidden rounded-[20px] bg-garden pt-3">
            <svg width="110" height="130" viewBox="-39 -88 78 93" className="overflow-visible" aria-hidden="true">
              <SavedPot stem="var(--plant-stem)" />
            </svg>
          </div>
          <p>Đã cứu bằng Bình tưới hòa hôi. Ngày này được cộng vào chuỗi.</p>
        </>
      ) : isEmpty && waterInfo?.canWater ? (
        <>
          <div className="flex items-center gap-3.5 rounded-2xl bg-(--answer-field) px-4 py-3.5">
            <svg viewBox="-32 -40 82 48" className="h-14 w-20 shrink-0 overflow-visible" aria-hidden="true">
              <WateringCan transform="translate(-2 -2) scale(0.95)" />
            </svg>
            <div className="min-w-0 text-sm leading-relaxed">
              <p className="font-bold">Tưới cây để nối lại chuỗi</p>
              <p className="mt-0.5">
                Viết bài hoặc trả lời câu hỏi của ngày này trước hết ngày {formatShortDay(waterInfo.deadline)}.
                {waterInfo.connectsStreak ? ` Chuỗi của bạn sẽ thành ${waterInfo.nextStreak} ngày.` : ''}
              </p>
            </div>
          </div>
          <p className="text-sm text-ink-soft">
            Tháng {monthNumber} còn {waterInfo.remaining} lượt tưới.
          </p>
          {rescueCard}
        </>
      ) : isEmpty && waterInfo?.isOutOfWaters ? (
        <>
          <p>Tháng {monthNumber} đã dùng hết 2 lượt tưới, viết bù ngày này không nối lại chuỗi.</p>
          {rescueCard}
        </>
      ) : isEmpty ? (
        <>
          <p>Ngày này chưa viết gì. Viết bù thì mọc nụ hoa, nhưng không nối lại chuỗi ngày.</p>
          {isBeforeFirst && (
            <p className="text-sm text-ink-soft">
              Bạn bắt đầu viết từ ngày {firstDayText} nên ngày này không phải ngày bị lỡ. Bình tưới chỉ cứu được các ngày sau đó.
            </p>
          )}
          {rescueCard}
        </>
      ) : (
        <>
          <div className="flex justify-center overflow-hidden rounded-[20px] bg-garden pt-3">
            <svg width="130" height="145" viewBox="-52 -98 104 103" className="overflow-visible" aria-hidden="true">
              <g data-play="flower">
                <g className="sway">
                  <DayCluster {...item} stem="var(--plant-stem)" />
                </g>
              </g>
            </svg>
          </div>
          <p>{getMessage(item, today)}</p>
          <ul className="flex flex-col gap-2">
            {entries.map((entry) => (
              <ItemLink
                key={entry.id}
                to={`/nhat-ky/${entry.id}`}
                title={<EntryTitle title={entry.title} publishedAt={entry.published_at} />}
                detail={
                  isOnTime(entry.published_at, day)
                    ? 'Nhật ký'
                    : `Nhật ký, viết bù ngày ${formatShortDay(toDay(new Date(entry.published_at)))}`
                }
              />
            ))}
            {answer && (
              <ItemLink
                to={`/cau-hoi?ngay=${day}`}
                title="Câu hỏi của ngày"
                detail={`Đã trả lời ${getTimeText(answer.answered_at, day)}`}
              />
            )}
          </ul>
          {rescueCard}
        </>
      )}
      <DialogButtons>
        {isEmpty && waterInfo?.canWater ? (
          <>
            <LinkButton to={`/cau-hoi?ngay=${day}`}>Trả lời câu hỏi</LinkButton>
            <Button onClick={onClose}>Đóng</Button>
            <LinkButton to={`/nhat-ky/viet?ngay=${day}`} kind="main">
              Viết bù
            </LinkButton>
          </>
        ) : (
          <>
            <LinkButton to={`/nhat-ky/viet?ngay=${day}`}>{isEmpty || isSaved ? 'Viết bù' : 'Viết thêm'}</LinkButton>
            <Button kind="main" autoFocus onClick={onClose}>
              Đóng
            </Button>
          </>
        )}
      </DialogButtons>
    </Dialog>
  )
}
