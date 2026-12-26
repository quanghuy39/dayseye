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
import DayDialog from '../components/DayDialog.jsx'
import { LeafSprig } from '../components/GardenProps.jsx'
import GardenScene from '../components/GardenScene.jsx'
import HomeGarden from '../components/HomeGarden.jsx'
import HomeQuestion from '../components/HomeQuestion.jsx'
import Icon from '../components/Icon.jsx'
import MilestoneBar from '../components/MilestoneBar.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { getInvitedMonth } from '../lib/bouquet.js'
import { formatLongDate, toDay } from '../lib/dates.js'
import { useDueLetters } from '../lib/DueLettersContext.jsx'
import { SCENERY_KINDS } from '../lib/scenery.js'
import { useScenery } from '../lib/SceneryContext.jsx'
import { formatBackfillNotice } from '../lib/seeds.js'
import { useSeeds } from '../lib/SeedsContext.jsx'
import { useCharacters } from '../lib/useCharacters.js'
import { useDayTouch } from '../lib/useDayTouch.js'
import { useGarden } from '../lib/useGarden.js'
import { useSwipeView } from '../lib/useSwipeView.js'

function ViewSwitch({ view, onChange }) {
  return (
    <div
      role="tablist"
      aria-label="Chọn cảnh trang chủ"
      className="hidden shrink-0 items-center rounded-full bg-card p-1 shadow-[0_1px_2px_rgb(0_0_0/0.06)] md:inline-flex"
    >
      <button
        type="button"
        role="tab"
        aria-selected={view === 'month'}
        onClick={() => onChange('month')}
        className={`press-soft min-h-9.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors ${
          view === 'month' ? 'bg-brand text-on-brand' : 'text-ink-soft'
        }`}
      >
        Tháng này
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={view === 'garden'}
        onClick={() => onChange('garden')}
        className={`press-soft min-h-9.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors ${
          view === 'garden' ? 'bg-brand text-on-brand' : 'text-ink-soft'
        }`}
      >
        Khu vườn
      </button>
    </div>
  )
}

function MobileDots({ view, onChange }) {
  return (
    <div
      className="fixed inset-x-0 bottom-[calc(94px+env(safe-area-inset-bottom))] z-20 flex justify-center md:hidden"
      role="tablist"
      aria-label="Chọn cảnh trang chủ"
    >
      <div className="inline-flex items-center gap-1.5 rounded-full border border-line/70 bg-card/90 px-2 shadow-xs">
        {[
          { id: 'month', label: 'Tháng này' },
          { id: 'garden', label: 'Khu vườn' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={view === item.id}
            aria-label={item.label}
            onClick={() => onChange(item.id)}
            className="flex min-h-11 min-w-8 items-center justify-center rounded-full"
          >
            <span
              className={`block h-2.5 rounded-full transition-all ${
                view === item.id ? 'w-6 bg-brand' : 'w-2.5 bg-ink/35'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  )
}

export default function HomePage({ now, greeting, scene }) {
  const { profile, saveProfile } = useAuth()
  const { dueIds } = useDueLetters()
  const name = profile.display_name
  const today = toDay(now)
  const month = today.slice(0, 7)
  const { days, stats, error, reload } = useGarden(month, today)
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

  const [searchParams, setSearchParams] = useSearchParams()
  const view = searchParams.get('xem') === 'vuon' ? 'garden' : 'month'

  const trackRef = useRef(null)
  const monthRef = useRef(null)
  const gardenRef = useRef(null)
  const [gardenMounted, setGardenMounted] = useState(view === 'garden')
  const [resetScrollTick, setResetScrollTick] = useState(0)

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
  const [newGuests, setNewGuests] = useState(() => {
    const incoming = location.state?.newGuests
    if (Array.isArray(incoming)) return incoming
    return location.state?.newGuest ? [location.state.newGuest] : []
  })
  useEffect(() => {
    if (location.state?.openMineTab) {
      setCharactersTab(location.state.openMineTab)
      setIsCharactersOpen(true)
      navigate(location.pathname + location.search, { replace: true, state: null })
      return
    }
    if (location.state?.newGuests || location.state?.newGuest) {
      navigate(location.pathname + location.search, { replace: true, state: null })
    }
  }, [location, navigate])

  // Khách mới chỉ bay vào một lần, đổi cảnh qua lại không bay vào lần nữa.
  useEffect(() => {
    if (newGuests.length === 0) return
    if (view === 'garden') {
      setNewGuests([])
      return
    }
    const timer = setTimeout(() => setNewGuests([]), 2600)
    return () => clearTimeout(timer)
  }, [view, newGuests.length])

  const changeView = useCallback(
    (next, fromSwipe = false) => {
      if (next === view) return
      setNewGuests([])
      if (next === 'garden') {
        ensureGardenMounted()
        if (fromSwipe) {
          sessionStorage.removeItem('dayseye:big-garden-scroll') // vuốt từ "Tháng này" sang thì mở ở mép trái
          setResetScrollTick((t) => t + 1)
        }
      }
      const nextParams = new URLSearchParams(searchParams)
      if (next === 'garden') nextParams.set('xem', 'vuon')
      else nextParams.delete('xem')
      setSearchParams(nextParams)
    },
    [view, searchParams, setSearchParams, ensureGardenMounted],
  )

  const handleSwipeToGardenStart = useCallback(() => {
    sessionStorage.removeItem('dayseye:big-garden-scroll')
    setResetScrollTick((t) => t + 1)
  }, [])

  const { settledView, displayView, isTransitioning } = useSwipeView({
    view,
    trackRef,
    monthRef,
    gardenRef,
    onCommit: changeView,
    onNeedGarden: ensureGardenMounted,
    onSwipeToGardenStart: handleSwipeToGardenStart,
  })

  const monthActive = !isTransitioning && settledView === 'month'
  const gardenActive = !isTransitioning && settledView === 'garden'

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
      <ViewSwitch view={displayView} onChange={changeView} />
      {bellLink}
      <AccountMenu
        placement="bottom"
        className="shrink-0 md:hidden"
        buttonClassName="block rounded-full"
        buttonLabel="Menu tài khoản"
      >
        <Avatar profile={profile} className="size-11.5" />
      </AccountMenu>
    </>
  )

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
      <div className="relative h-dvh w-full overflow-hidden">
        <div ref={trackRef} className="relative h-full w-full">
          {/* Cảnh trái: Tháng này. Cuộn dọc nằm riêng trên panel này nên chuyển cảnh quay lại vẫn đúng chỗ cũ. */}
          <div
            ref={monthRef}
            aria-hidden={!monthActive}
            data-scene-paused={!monthActive ? 'true' : undefined}
            style={{
              visibility: settledView === 'month' || isTransitioning ? 'visible' : 'hidden',
              contain: 'layout style paint',
            }}
            className={`absolute inset-y-0 w-full overflow-x-clip overflow-y-auto ${
              settledView === 'month' ? 'left-0' : '-left-full'
            } ${monthActive ? '' : 'pointer-events-none'}`}
          >
            <main className="relative isolate flex min-h-full flex-col overflow-x-clip">
              <GardenScene streak={stats?.streak} />

              <div className="relative z-10 flex-1 px-5 pt-[calc(22px+env(safe-area-inset-top))] md:pt-6 md:pr-7 md:pb-64 md:pl-[calc(276px+var(--safe-left))] lg:pb-3">
                <header className="relative z-10 flex items-center gap-2.5 md:items-start">
                  <div className="min-w-0 flex-1 pr-2">
                    <h1 className="flex flex-wrap items-center gap-x-2 text-[24px] leading-[1.25] font-bold text-(--home-greeting) wrap-anywhere md:text-[34px] md:leading-[1.2]">
                      <span>
                        {greeting}
                        {name && `, ${name}`}
                      </span>
                      <LeafSprig />
                    </h1>
                    <p className="mt-0.5 text-[13px] md:text-[15px]">{formatLongDate(now)}</p>
                  </div>
                  {headerRight}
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
                active={monthActive}
              />
              {openItem && <DayDialog item={openItem} today={today} stats={stats} onClose={() => setOpenDay(null)} />}
            </main>
          </div>

          {/* Cảnh phải: Khu vườn lớn, dựng sẵn khi máy rảnh. */}
          <div
            ref={gardenRef}
            aria-hidden={!gardenActive}
            data-scene-paused={!gardenActive ? 'true' : undefined}
            style={{
              visibility: settledView === 'garden' || isTransitioning ? 'visible' : 'hidden',
              contain: 'layout style paint',
            }}
            className={`absolute inset-y-0 w-full overflow-hidden ${
              settledView === 'garden' ? 'left-0' : 'left-full'
            } ${gardenActive ? '' : 'pointer-events-none'}`}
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
                headerRight={headerRight}
                seeds={seeds ?? null}
                active={gardenActive}
                resetScrollTick={resetScrollTick}
              />
            )}
          </div>
        </div>
      </div>

      <MobileDots view={displayView} onChange={changeView} />

      {seedNotice && (
        <div
          role="status"
          className="pointer-events-none fixed bottom-[calc(200px+env(safe-area-inset-bottom))] left-1/2 z-30 w-max max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-full bg-highlight px-5 py-2.5 text-center text-sm font-semibold text-on-brand shadow-md md:bottom-28 md:left-[calc(50%+128px)]"
        >
          {seedNotice}
        </div>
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
