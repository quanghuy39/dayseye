// Trang chủ: hai cảnh nằm cạnh nhau, trượt mượt theo ngón tay hoặc khi bấm nút/dấu chấm (/?xem=vuon):
//   - "Tháng này" (mặc định, bên trái): cảnh nền, lời chào, câu hỏi hôm nay và khu vườn tháng này.
//   - "Khu vườn" (/?xem=vuon, bên phải): khu vườn lớn dần theo tổng số ngày đã viết.
// Cảnh "Khu vườn" dựng sẵn khi máy rảnh; cảnh không xem sẽ dừng chuyển động, không nhận chạm/Tab.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import AccountMenu from '../components/AccountMenu.jsx'
import Avatar from '../components/Avatar.jsx'
import BigGarden from '../components/BigGarden.jsx'
import BouquetInvite from '../components/BouquetInvite.jsx'
import CharactersDialog from '../components/CharactersDialog.jsx'
import DailyNoteOverlay from '../components/DailyNoteOverlay.jsx'
import DayDialog from '../components/DayDialog.jsx'
import GardenScene from '../components/GardenScene.jsx'
import HomeGarden from '../components/HomeGarden.jsx'
import HomeSky from '../components/HomeSky.jsx'
import { RecoveryReminderDialog } from '../components/KeyDialogs.jsx'
import MonthGreetingDialog from '../components/MonthGreetingDialog.jsx'
import PanoramaHills from '../components/PanoramaHills.jsx'
import HomeQuestion from '../components/HomeQuestion.jsx'
import Icon from '../components/Icon.jsx'
import MilestoneBar from '../components/MilestoneBar.jsx'
import NewGuestToast from '../components/NewGuestToast.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { getInvitedMonth, getStems } from '../lib/bouquet.js'
import { toDay } from '../lib/dates.js'
import { useDueLetters } from '../lib/DueLettersContext.jsx'
import { useGuide } from '../lib/GuideContext.jsx'
import { useKeys } from '../lib/KeyContext.jsx'
import { ANIMAL_SHOP } from '../lib/gardenInventory.js'
import { pickDraggableSceneryKey } from '../lib/guideList.js'
import { consumeNewGuests } from '../lib/newGuestNotice.js'
import { claimDailyNote, claimMonthGreeting, getNoteKinds, getNotes } from '../lib/remindersApi.js'
import { pickDailyNote } from '../lib/remindersMath.js'
import { SCENERY_KINDS } from '../lib/scenery.js'
import { useScenery } from '../lib/SceneryContext.jsx'
import { formatBackfillNotice } from '../lib/seeds.js'
import { useSeeds } from '../lib/SeedsContext.jsx'
import { useCharacters } from '../lib/useCharacters.js'
import { useDayTouch } from '../lib/useDayTouch.js'
import { useGarden } from '../lib/useGarden.js'
import { usePanorama } from '../lib/usePanorama.js'

// Hai dấu chấm cho biết đang xem cảnh nào, bấm được. Điện thoại: phía trên menu dưới. Từ 768px: cạnh chuông.
function ViewDots({ view, onChange, className }) {
  return (
    <div
      role="tablist"
      data-guide="dots"
      aria-label="Chọn cảnh trang chủ"
      className={`h-7 items-center gap-1.5 rounded-full bg-card/90 px-2 shadow-xs md:h-auto ${className}`}
    >
      {[
        { id: 'month', label: 'Tháng này' },
        { id: 'garden', label: 'Khu vườn' },
      ].map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          title={item.label}
          aria-selected={view === item.id}
          aria-label={item.label}
          onClick={() => onChange(item.id)}
          className="-my-2 flex min-h-11 min-w-8 cursor-pointer items-center justify-center rounded-full md:my-0 md:min-h-12"
        >
          <span
            className={`block h-2.5 rounded-full transition-all ${view === item.id ? 'w-6 bg-brand' : 'w-2.5 bg-ink/35'}`}
          />
        </button>
      ))}
    </div>
  )
}

export default function HomePage({ now, greeting, scene }) {
  const { user, profile, profileState, saveProfile } = useAuth()
  const { dueIds } = useDueLetters()
  const guide = useGuide()
  const { checkReminderDue } = useKeys() ?? {}
  const name = profile.display_name
  const today = toDay(now)
  const month = today.slice(0, 7)
  const { days, stats, error, isFresh: gardenFresh, reload } = useGarden(month, today)
  const charactersState = useCharacters(stats?.longest)
  const showCharacters = profile.show_characters !== false
  const [openDay, setOpenDay] = useState(null)
  const [isCharactersOpen, setIsCharactersOpen] = useState(false)
  const [charactersTab, setCharactersTab] = useState('animals')
  const { seeds, reloadSeeds } = useSeeds() ?? {}
  const { checkSceneryUnlock, unlockTick } = useScenery() ?? {}
  const [seedNotice, setSeedNotice] = useState('')
  const handleDayClick = useDayTouch({ month, today, onOpen: setOpenDay })
  const openItem = days?.find((item) => item.day === openDay)
  const invitedMonth = getInvitedMonth(today)
  const prevMonthGarden = useGarden(invitedMonth ?? month, today)
  const [dailyNotePopup, setDailyNotePopup] = useState(null) // { note, kind }
  const [dailyNoteChecked, setDailyNoteChecked] = useState(false)
  const [monthGreetingOpen, setMonthGreetingOpen] = useState(false)
  const [monthGreetingChecked, setMonthGreetingChecked] = useState(false)
  const [recoveryRemindOpen, setRecoveryRemindOpen] = useState(false)
  const [recoveryRemindChecked, setRecoveryRemindChecked] = useState(false)
  const [retryTick, setRetryTick] = useState(0)
  const claimMountedRef = useRef(true)
  const dailyClaimRef = useRef(false)
  const monthClaimRef = useRef(false)

  useEffect(() => {
    claimMountedRef.current = true
    return () => {
      claimMountedRef.current = false
    }
  }, [])

  // Khi bước sang ngày mới trong lúc web vẫn đang mở, kiểm tra lại lời nhắc mỗi ngày và hộp chào tháng mới.
  useEffect(() => {
    setDailyNoteChecked(false)
    dailyClaimRef.current = false
    setMonthGreetingChecked(false)
    monthClaimRef.current = false
    setRecoveryRemindChecked(false)
  }, [today])

  const prevMonthReady = Boolean(prevMonthGarden.days)
  const prevMonthHasStems = prevMonthReady && getStems(prevMonthGarden.days).length > 0

  // Thứ tự ưu tiên: 1. Lời nhắc mỗi ngày -> 2. Hộp chào tháng mới -> 3. Chỉ dẫn.
  const isUserTyping = () => {
    const el = document.activeElement
    return Boolean(el && (el.matches?.('input, textarea') || el.isContentEditable))
  }
  const hasOpenDialog = () => Boolean(document.querySelector('dialog[open]'))

  // 1. Lời nhắc mỗi ngày: chọn được lời nhắc rồi MỚI gọi claim_daily_note.
  // Chỉ hủy khi rời trang chủ (mountedRef), không hủy khi các biến phụ thuộc đổi giữa chừng.
  useEffect(() => {
    if (profileState !== 'ready' || dailyNoteChecked || dailyClaimRef.current) return undefined
    const eligible =
      profile?.daily_note_unlocked &&
      profile?.daily_note_on !== false &&
      profile?.daily_note_day !== today
    if (!eligible) {
      setDailyNoteChecked(true)
      return undefined
    }
    if (isUserTyping() || hasOpenDialog()) {
      const timer = setTimeout(() => setRetryTick((t) => t + 1), 600)
      return () => clearTimeout(timer)
    }
    dailyClaimRef.current = true
    Promise.all([getNotes(), getNoteKinds()])
      .then(async ([notes, kinds]) => {
        const readable = (notes ?? []).filter((n) => !n._locked && !n._corrupted)
        const picked = pickDailyNote(readable)
        if (!picked) {
          if (claimMountedRef.current) setDailyNoteChecked(true)
          return
        }
        const ok = await claimDailyNote()
        if (!claimMountedRef.current) return
        if (ok) {
          const kind = kinds.find((k) => k.id === picked.kind_id) ?? kinds[0] ?? null
          setDailyNotePopup({ note: picked, kind })
        }
        setDailyNoteChecked(true)
      })
      .catch(() => {
        dailyClaimRef.current = false
        if (claimMountedRef.current) setDailyNoteChecked(true)
      })
    return undefined
  }, [profileState, profile?.daily_note_unlocked, profile?.daily_note_on, profile?.daily_note_day, today, dailyNoteChecked, retryTick])

  // 2. Hộp chào tháng mới (ngày 1 đến ngày 3, kể cả lúc web đang mở mà bước sang ngày 1).
  // Chỉ phụ thuộc boolean prevMonthReady/prevMonthHasStems, không phụ thuộc mảng prevMonthGarden.days.
  useEffect(() => {
    if (profileState !== 'ready' || !dailyNoteChecked || dailyNotePopup || monthGreetingChecked || monthClaimRef.current) return undefined
    const currentYm = today.slice(0, 7)
    if (!invitedMonth || profile?.month_greeted === currentYm) {
      setMonthGreetingChecked(true)
      return undefined
    }
    if (!prevMonthReady) return undefined
    if (!prevMonthHasStems) {
      setMonthGreetingChecked(true)
      return undefined
    }
    if (isUserTyping() || hasOpenDialog()) {
      const timer = setTimeout(() => setRetryTick((t) => t + 1), 600)
      return () => clearTimeout(timer)
    }
    monthClaimRef.current = true
    claimMonthGreeting()
      .then((ok) => {
        if (!claimMountedRef.current) return
        if (ok) setMonthGreetingOpen(true)
        setMonthGreetingChecked(true)
      })
      .catch(() => {
        monthClaimRef.current = false
        if (claimMountedRef.current) setMonthGreetingChecked(true)
      })
    return undefined
  }, [profileState, dailyNoteChecked, dailyNotePopup, monthGreetingChecked, invitedMonth, today, profile?.month_greeted, prevMonthReady, prevMonthHasStems, retryTick])

  // 3. Nhắc kiểm tra mã khôi phục sau 90 ngày (xếp sau lời nhắc mỗi ngày và hộp chào tháng mới, trước chỉ dẫn).
  useEffect(() => {
    if (
      profileState !== 'ready' ||
      !dailyNoteChecked ||
      dailyNotePopup ||
      !monthGreetingChecked ||
      monthGreetingOpen ||
      recoveryRemindChecked
    ) {
      return undefined
    }
    if (!checkReminderDue?.(today)) {
      setRecoveryRemindChecked(true)
      return undefined
    }
    if (isUserTyping() || hasOpenDialog()) {
      const timer = setTimeout(() => setRetryTick((t) => t + 1), 600)
      return () => clearTimeout(timer)
    }
    setRecoveryRemindOpen(true)
    setRecoveryRemindChecked(true)
    return undefined
  }, [
    profileState,
    dailyNoteChecked,
    dailyNotePopup,
    monthGreetingChecked,
    monthGreetingOpen,
    recoveryRemindChecked,
    checkReminderDue,
    today,
    retryTick,
  ])

  const overlaysBusy =
    !dailyNoteChecked ||
    Boolean(dailyNotePopup) ||
    !monthGreetingChecked ||
    monthGreetingOpen ||
    !recoveryRemindChecked ||
    recoveryRemindOpen

  const [searchParams, setSearchParams] = useSearchParams()
  const view = searchParams.get('xem') === 'vuon' ? 'garden' : 'month'

  const stageRef = useRef(null)
  const [gardenLayout, setGardenLayout] = useState(null)
  const monthRef = useRef(null)
  const gardenRef = useRef(null)
  const [gardenMounted, setGardenMounted] = useState(view === 'garden')

  const ensureGardenMounted = useCallback(() => {
    setGardenMounted(true)
  }, [])

  // Dựng sẵn "Khu vườn" khi trang chủ đã tải xong và máy rảnh, dùng dữ liệu sẵn có.
  const homeLoaded = days !== null || Boolean(error)
  useEffect(() => {
    if (gardenMounted || !homeLoaded) return undefined
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(() => setGardenMounted(true), { timeout: 1200 })
      return () => window.cancelIdleCallback(id)
    }
    const timer = setTimeout(() => setGardenMounted(true), 250)
    return () => clearTimeout(timer)
  }, [gardenMounted, homeLoaded])

  const location = useLocation()
  const navigate = useNavigate()
  const [newGuests, setNewGuests] = useState([])
  const [pendingGuests, setPendingGuests] = useState(() => {
    const incoming = location.state?.newGuests
    if (Array.isArray(incoming)) return incoming
    return location.state?.newGuest ? [location.state.newGuest] : []
  })
  const [highlightedGuests, setHighlightedGuests] = useState([])
  const [guestToastKinds, setGuestToastKinds] = useState([])
  const [guestPingTick, setGuestPingTick] = useState(0)

  const enqueueGuests = useCallback((kinds) => {
    if (!Array.isArray(kinds) || kinds.length === 0) return
    setPendingGuests((old) => [...new Set([...old, ...kinds])])
  }, [])

  // Nhận khách mới từ location.state khi điều hướng tới trang chủ.
  useEffect(() => {
    if (location.state?.openMineTab) {
      setCharactersTab(location.state.openMineTab)
      setIsCharactersOpen(true)
      navigate(location.pathname + location.search, { replace: true, state: null })
      return
    }
    if (location.state?.newGuests || location.state?.newGuest) {
      const incoming = Array.isArray(location.state.newGuests)
        ? location.state.newGuests
        : location.state.newGuest
          ? [location.state.newGuest]
          : []
      enqueueGuests(incoming)
      navigate(location.pathname + location.search, { replace: true, state: null })
    }
  }, [location, navigate, enqueueGuests])

  // Nhận khách mới đã ghi tạm trong sessionStorage (bấm "Xong" rồi tự về trang chủ, hoặc cứu ngày).
  useEffect(() => {
    if (profileState !== 'ready' || !user?.id) return
    const queued = consumeNewGuests(user.id)
    if (queued.length > 0) enqueueGuests(queued)
  }, [profileState, user?.id, enqueueGuests])

  // Nhận khách mới vừa được useCharacters tự mở khóa khi tải trang chủ.
  useEffect(() => {
    if (charactersState.justUnlockedKinds?.length > 0) {
      enqueueGuests(charactersState.justUnlockedKinds)
      charactersState.clearJustUnlocked?.()
    }
  }, [charactersState.justUnlockedKinds, charactersState.clearJustUnlocked, enqueueGuests])

  // Đợi các hộp thoại ưu tiên (Lời nhắc mỗi ngày, Chào tháng mới) đóng xong rồi mới chào nổi bật khách mới.
  useEffect(() => {
    if (pendingGuests.length === 0) return
    if (overlaysBusy || view !== 'month' || !showCharacters || charactersState.status !== 'ready') return
    const kinds = pendingGuests
    setPendingGuests([])
    setNewGuests(kinds)
    setHighlightedGuests(kinds)
    setGuestToastKinds(kinds)
  }, [pendingGuests, overlaysBusy, view, showCharacters, charactersState.status])

  // Khách mới bay vào trong 2,6s; vòng sáng giữ 10s; thẻ thông báo giữ 7s.
  useEffect(() => {
    if (newGuests.length === 0) return
    if (view === 'garden') {
      setNewGuests([])
      return
    }
    const timer = setTimeout(() => setNewGuests([]), 2600)
    return () => clearTimeout(timer)
  }, [view, newGuests.length])

  useEffect(() => {
    if (highlightedGuests.length === 0) return
    if (view === 'garden') {
      setHighlightedGuests([])
      return
    }
    const timer = setTimeout(() => setHighlightedGuests([]), 10000)
    return () => clearTimeout(timer)
  }, [view, highlightedGuests.length])

  useEffect(() => {
    if (guestToastKinds.length === 0) return
    if (view === 'garden') {
      setGuestToastKinds([])
      return
    }
    const timer = setTimeout(() => setGuestToastKinds([]), 7000)
    return () => clearTimeout(timer)
  }, [view, guestToastKinds.length])

  const dismissHighlight = useCallback((kind) => {
    setHighlightedGuests((old) => old.filter((item) => item !== kind))
  }, [])

  const changeView = useCallback(
    (next) => {
      if (next === view) return
      setNewGuests([])
      setHighlightedGuests([])
      setGuestToastKinds([])
      if (next === 'garden') ensureGardenMounted()
      const nextParams = new URLSearchParams(searchParams)
      if (next === 'garden') nextParams.set('xem', 'vuon')
      else nextParams.delete('xem')
      setSearchParams(nextParams)
    },
    [view, searchParams, setSearchParams, ensureGardenMounted],
  )

  // Bắt đầu quay sang khu vườn bằng cách vuốt thì mở ở mép trái, đúng chỗ dải đồi nối tới.
  const handlePanStart = useCallback((fromMonth) => {
    if (!fromMonth) return
    sessionStorage.removeItem('dayseye:big-garden-scroll')
    const scroller = stageRef.current?.querySelector('[data-big-garden-pan]')
    if (scroller) scroller.scrollLeft = 0
  }, [])

  const { settled, goTo } = usePanorama({
    view,
    stageRef,
    gardenLayout,
    onChange: changeView,
    onStart: handlePanStart,
  })
  const monthActive = settled === 'month'
  const gardenActive = settled === 'garden'

  // Thuộc tính inert chặn nhận chạm, phím Tab và trình đọc màn hình cho cảnh không xem.
  // Dùng useLayoutEffect để đồng bộ ngay cùng lúc aria-hidden trước khi vẽ.
  useLayoutEffect(() => {
    if (monthRef.current) monthRef.current.inert = !monthActive
    if (gardenRef.current) gardenRef.current.inert = !gardenActive
  }, [monthActive, gardenActive])

  // Chờ danh sách nhân vật tải xong (kể cả tải lỗi) rồi mới gọi collect_seeds lần đầu.
  // Dùng mountedRef để không làm mất dòng báo hạt cho bài cũ khi unlockedCount đổi giữa chừng.
  const mountedRef = useRef(true)
  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])
  const charsSettled = charactersState.status !== 'loading'
  const unlockedCount = charactersState.characters?.length ?? 0
  useEffect(() => {
    if (!charsSettled || !reloadSeeds) return
    reloadSeeds().then((res) => {
      if (!mountedRef.current || !res) return
      const backfill = res.added.reduce((sum, item) => sum + item.amount, 0)
      if (backfill > 0) {
        const msg = formatBackfillNotice(backfill)
        setSeedNotice(msg)
        setTimeout(() => {
          if (mountedRef.current) setSeedNotice((cur) => (cur === msg ? '' : cur))
        }, 5000)
      }
    })
  }, [charsSettled, unlockedCount, reloadSeeds])

  // Kiểm tra mở khóa 8 cảnh vật khi mở trang chủ.
  useEffect(() => {
    if (charsSettled) checkSceneryUnlock?.()
  }, [charsSettled, checkSceneryUnlock])

  // Có cảnh vật mới mở ở nền (từ chạm hoa / viết bài / mở thư) thì tải lại danh sách để khu vườn hiện ngay.
  useEffect(() => {
    if (unlockTick > 0) charactersState.reload()
  }, [unlockTick])

  const sceneryRows = useMemo(() => {
    if (charactersState.status !== 'ready') return []
    return (charactersState.characters ?? []).filter(
      (row) => SCENERY_KINDS.has(row.kind) && row.is_shown !== false,
    )
  }, [charactersState.status, charactersState.characters])

  const sceneryKinds = useMemo(() => sceneryRows.map((row) => row.kind), [sceneryRows])

  const shownAnimals = useMemo(() => {
    if (!showCharacters || charactersState.status !== 'ready') return []
    return charactersState.shownAnimals ?? []
  }, [showCharacters, charactersState.status, charactersState.shownAnimals])

  // Đánh giá chỉ dẫn trang chủ (người mới, tài khoản cũ, hoặc 1 chức năng mới).
  // Chỉ chạy khi cả khu vườn và nhân vật đều là bản mới tải về, tránh dựa trên dữ liệu cũ trong RAM.
  const guideCheck = guide?.evaluateHomeGuides
  const [extraGuideFlags, setExtraGuideFlags] = useState(null) // { hasAnsweredAny, hasSentAnyLetter }
  useEffect(() => {
    if (!guideCheck || !gardenFresh || !charactersState.isFresh) return
    let ignore = false
    import('../lib/supabase.js').then(({ supabase }) => {
      Promise.all([
        supabase.from('answers').select('id', { count: 'exact', head: true }),
        supabase.from('letters').select('id', { count: 'exact', head: true }).is('deleted_at', null),
      ]).then(([ansRes, letRes]) => {
        if (ignore || ansRes.error || letRes.error) return
        setExtraGuideFlags({
          hasAnsweredAny: (ansRes.count ?? 0) > 0,
          hasSentAnyLetter: (letRes.count ?? 0) > 0,
        })
      })
    })
    return () => {
      ignore = true
    }
  }, [guideCheck, gardenFresh, charactersState.isFresh])

  useEffect(() => {
    if (overlaysBusy || !guideCheck || !gardenFresh || !charactersState.isFresh || !stats || charactersState.status !== 'ready' || !extraGuideFlags) return
    const totalDays = stats.writtenDays?.length ?? 0
    const isPhone = typeof window !== 'undefined' && window.innerWidth < 768
    const isNight = scene === 'toi'
    const hasWaterableDay = Boolean(days?.some((item) => item.state === 'empty' && item.canWater))
    const hasDueLetter = dueIds.length > 0
    const hasBouquetCard = Boolean(invitedMonth)
    const hasShownAnimal = shownAnimals.length > 0
    const hasDraggableScenery = Boolean(pickDraggableSceneryKey(sceneryKinds, isNight))
    const hasRareColor = Boolean((charactersState.characters ?? []).some((row) => Boolean(row.rare_unlocked_at)))
    const unlockedAnimals = new Set((charactersState.characters ?? []).filter((row) => !SCENERY_KINDS.has(row.kind)).map((row) => row.kind))
    const cheapest = ANIMAL_SHOP.filter((item) => unlockedAnimals.has(item.kind)).sort((a, b) => a.price - b.price)[0]
    const canAffordFirstAnimal = Boolean(cheapest && typeof seeds === 'number' && seeds >= cheapest.price)
    const hasBoughtAnimal = Boolean((charactersState.purchasedAnimals?.length ?? 0) > 0)

    guideCheck({
      ready: true,
      totalDays,
      homeView: view,
      isPhone,
      isTouch: isPhone,
      hasWaterableDay,
      hasDueLetter,
      hasBouquetCard,
      hasAnyLetter: extraGuideFlags.hasSentAnyLetter,
      hasAnsweredAny: extraGuideFlags.hasAnsweredAny,
      hasSentAnyLetter: extraGuideFlags.hasSentAnyLetter,
    hasShownAnimal: shownAnimals.length > 0,
    hasTwoShownAnimals: shownAnimals.length >= 2,
    hasClusterDay: Boolean(days?.some((item) => (item.flowers?.length ?? 0) >= 2)),
    isNight,
    hasDraggableScenery,
    hasRareColor,
    canAffordFirstAnimal,
    hasBoughtAnimal,
  })
  }, [
    overlaysBusy,
    guideCheck,
    gardenFresh,
    charactersState.isFresh,
    stats,
    charactersState.status,
    charactersState.characters,
    charactersState.purchasedAnimals,
    extraGuideFlags,
    view,
    scene,
    days,
    dueIds.length,
    invitedMonth,
    shownAnimals.length,
    sceneryKinds,
    seeds,
  ])

  const bellLink = (
    <Link
      to="/thong-bao"
      title="Thông báo"
      aria-label={dueIds.length > 0 ? `Thông báo, có ${dueIds.length} thư đã đến ngày mở` : 'Thông báo'}
      className="press-soft relative flex size-11.5 shrink-0 items-center justify-center rounded-full bg-card md:size-12"
    >
      <Icon name="bell" size={22} />
      {dueIds.length > 0 && (
        <span className="absolute top-1.75 right-2 size-3.75 rounded-full border-2 border-cream bg-seal" />
      )}
    </Link>
  )

  const headerRight = (
    <>
      <ViewDots view={view} onChange={goTo} className="hidden md:inline-flex" />
      {bellLink}
      <AccountMenu
        placement="bottom"
        className="shrink-0 md:hidden"
        buttonClassName="block rounded-full"
        buttonLabel="Menu tài khoản"
        buttonGuide="mobile-account"
      >
        <Avatar profile={profile} className="size-11.5" />
      </AccountMenu>
    </>
  )

  // Chừa chỗ cho các nút trên ở góc phải, để chữ không chui xuống dưới.
  const headerSpace = <div aria-hidden="true" className="h-11.5 w-24 shrink-0 md:w-36" />

  const milestoneBar =
    stats &&
    !stats.isNew &&
    showCharacters &&
    charactersState.status === 'ready' ? (
      <MilestoneBar
        streak={stats.streak}
        unlockedKinds={(charactersState.characters ?? []).map((row) => row.kind)}
        onOpen={() => setIsCharactersOpen(true)}
      />
    ) : null

  return (
    <>
      <div ref={stageRef} className="home-stage relative h-dvh w-full overflow-hidden select-none">
        <HomeSky streak={stats?.streak} />
        <PanoramaHills isNight={scene === 'toi'} />

        {/* Tháng này. Cuộn dọc nằm riêng trên khung này nên quay đi quay lại vẫn đúng chỗ cũ. */}
        <div
          ref={monthRef}
          aria-hidden={!monthActive}
          data-scene-paused={!monthActive ? 'true' : undefined}
          className={`absolute inset-0 overflow-x-clip overflow-y-auto ${monthActive ? '' : 'pointer-events-none'}`}
        >
          <main className="relative isolate flex min-h-full flex-col overflow-x-clip">
            <GardenScene />

            <div data-pan="text" className="relative z-10 flex-1 px-5 pt-[calc(22px+env(safe-area-inset-top))] md:pt-6 md:pr-7 md:pb-64 md:pl-[calc(276px+var(--safe-left))] lg:pb-3">
              <header className="relative z-10 flex items-center gap-2.5 md:items-start">
                <div className="min-w-0 flex-1 pr-1 md:pr-2">
                  <div className="relative inline-block origin-top-left -rotate-[1.5deg] pl-[10px] md:pl-[18px]">
                    <svg width="60" height="60" aria-hidden="true" className="pointer-events-none absolute -top-[26px] left-0">
                      <path d="M24 48Q-4 34 10 0" fill="none" stroke="#c98a3c" strokeWidth="2.5" />
                    </svg>
                    <div className="home-greet-tag relative inline-flex max-w-full items-center bg-[#fff1cf] py-[7px] pr-[12px] pl-[34px] md:py-[9px] md:pr-[20px] md:pl-[38px]">
                      <h1 className="text-[14.5px] leading-[1.25] font-semibold text-(--home-tag-text) wrap-anywhere md:text-[19px]">
                        {greeting}
                        {name && `, ${name}`}
                      </h1>
                    </div>
                  </div>
                </div>
                {headerSpace}
              </header>

              {stats && <p className="sr-only">{stats.streak} ngày liên tiếp.</p>}
              {invitedMonth && <BouquetInvite month={invitedMonth} today={today} />}
              <HomeQuestion today={today} isNight={scene === 'toi'} isNew={Boolean(stats?.isNew)} milestoneBar={milestoneBar} />
            </div>

            <HomeGarden
              days={days}
              today={today}
              error={error}
              onRetry={reload}
              onDayClick={handleDayClick}
              shownAnimals={shownAnimals}
              isNight={scene === 'toi'}
              newGuests={newGuests}
              highlightedGuests={highlightedGuests}
              onDismissHighlight={dismissHighlight}
              pingTick={guestPingTick}
              active={monthActive}
            />
            {openItem && (
              <DayDialog
                item={openItem}
                today={today}
                stats={stats}
                onClose={() => setOpenDay(null)}
                onRescued={(unlocked) => {
                  if (unlocked?.length > 0) enqueueGuests(unlocked)
                  reload()
                  charactersState.reload()
                }}
              />
            )}
          </main>
        </div>

        {/* Khu vườn lớn, dựng sẵn khi máy rảnh. */}
        <div
          ref={gardenRef}
          aria-hidden={!gardenActive}
          data-scene-paused={!gardenActive ? 'true' : undefined}
          className={`garden-view absolute inset-0 overflow-hidden ${gardenActive ? '' : 'pointer-events-none'}`}
        >
          {gardenMounted && (
            <BigGarden
              stats={stats}
              error={error}
              onRetry={reload}
              isNight={scene === 'toi'}
              shownAnimals={shownAnimals}
              sceneryKinds={sceneryKinds}
              sceneryRows={sceneryRows}
              onSaveSpot={charactersState.saveSpot}
              onOpenCharacters={() => {
                setCharactersTab('animals')
                setIsCharactersOpen(true)
              }}
              headerSpace={headerSpace}
              seeds={seeds ?? null}
              active={gardenActive}
              onLayout={setGardenLayout}
            />
          )}
        </div>

        {/* Nút đứng yên khi quay, nên chỉ có một bộ cho cả hai cảnh. */}
        <div className="absolute top-[calc(18px+env(safe-area-inset-top))] right-5 z-20 flex items-center gap-2.5 md:top-6 md:right-7">
          {headerRight}
        </div>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(86px+env(safe-area-inset-bottom))] z-20 flex justify-center md:hidden">
        <ViewDots view={view} onChange={goTo} className="pointer-events-auto inline-flex" />
      </div>

      {guestToastKinds.length > 0 && (
        <NewGuestToast
          kinds={guestToastKinds}
          onPing={() => setGuestPingTick((tick) => tick + 1)}
          onClose={() => setGuestToastKinds([])}
        />
      )}

      {seedNotice && (
        <div
          role="status"
          className="pointer-events-none fixed bottom-[calc(200px+env(safe-area-inset-bottom))] left-1/2 z-30 w-max max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-full bg-highlight px-5 py-2.5 text-center text-sm font-semibold text-on-brand shadow-md md:bottom-28 md:left-[calc(50%+128px)]"
        >
          {seedNotice}
        </div>
      )}

      {dailyNotePopup && (
        <DailyNoteOverlay
          note={dailyNotePopup.note}
          kind={dailyNotePopup.kind}
          onClose={() => setDailyNotePopup(null)}
        />
      )}

      {monthGreetingOpen && invitedMonth && prevMonthGarden.days && (
        <MonthGreetingDialog
          month={invitedMonth}
          days={prevMonthGarden.days}
          today={today}
          name={name}
          onClose={() => setMonthGreetingOpen(false)}
        />
      )}

      {recoveryRemindOpen && (
        <RecoveryReminderDialog today={today} onClose={() => setRecoveryRemindOpen(false)} />
      )}

      {isCharactersOpen && (
        <CharactersDialog
          {...charactersState}
          initialTab={charactersTab}
          showCharacters={showCharacters}
          onToggleAll={(next) => saveProfile({ show_characters: next })}
          onToggleOne={charactersState.toggleCharacter}
          onClose={() => setIsCharactersOpen(false)}
        />
      )}
    </>
  )
}
