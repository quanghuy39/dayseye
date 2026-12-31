// Trang Lịch viết: khu vườn dạng lịch tháng, chuỗi ngày, cảm xúc trong tháng.
// Tháng đang xem nằm trên địa chỉ trang (?thang=2026-12), không có thì là tháng này.
import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import BouquetDialog from '../components/BouquetDialog.jsx'
import Button from '../components/Button.jsx'
import CalendarGrid from '../components/CalendarGrid.jsx'
import CalendarMilestones from '../components/CalendarMilestones.jsx'
import CalendarScene from '../components/CalendarScene.jsx'
import CharactersDialog from '../components/CharactersDialog.jsx'
import DayDialog from '../components/DayDialog.jsx'
import GardenLoader from '../components/GardenLoader.jsx'
import LoadError from '../components/LoadError.jsx'
import MonthMoods from '../components/MonthMoods.jsx'
import MonthSign from '../components/MonthSign.jsx'
import StreakSun from '../components/StreakSun.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { getStems, isBouquetOpen } from '../lib/bouquet.js'
import { formatMonth, isMonth, nextMonth, previousMonth, toDay } from '../lib/dates.js'
import { countMoods } from '../lib/garden.js'
import { useCharacters } from '../lib/useCharacters.js'
import { useDayTouch } from '../lib/useDayTouch.js'
import { useGarden } from '../lib/useGarden.js'
import { useNow } from '../lib/useNow.js'

export default function CalendarPage() {
  const { profile, saveProfile } = useAuth()
  const today = toDay(useNow())
  const thisMonth = today.slice(0, 7)
  const [params, setParams] = useSearchParams()
  const [openDay, setOpenDay] = useState(null)
  const [isBouquetShown, setIsBouquetShown] = useState(false)
  const [isCharactersOpen, setIsCharactersOpen] = useState(false)

  const wanted = params.get('thang') ?? thisMonth
  const isValid = isMonth(wanted) && wanted <= thisMonth
  const month = isValid ? wanted : thisMonth
  const { days, stats, error, reload } = useGarden(month, today)
  const charactersState = useCharacters(stats?.longest)
  const showCharacters = profile.show_characters !== false
  const handleDayClick = useDayTouch({ month, today, onOpen: setOpenDay })

  // Tháng sai, chưa tới, hoặc trước bài đầu tiên thì về tháng này.
  if (!isValid || (stats && month < stats.firstMonth)) return <Navigate to="/lich" replace />

  const choose = (newMonth) => setParams({ thang: newMonth }, { replace: true })
  const isThisYear = month.slice(0, 4) === today.slice(0, 4)
  const monthName = isThisYear ? formatMonth(month).split(',')[0] : formatMonth(month)
  const openItem = days?.find((item) => item.day === openDay)

  return (
    <main className="calendar-page relative isolate overflow-x-clip px-3 pt-[calc(24px+env(safe-area-inset-top))] pb-32 md:pt-6.5 md:pr-4 md:pb-4 md:pl-[calc(256px+var(--safe-left))] lg:grid lg:min-h-dvh lg:grid-cols-[minmax(0,1fr)_264px] lg:gap-x-4">
      <CalendarScene />
      <StreakSun
        streak={stats?.streak}
        className="-top-px -right-2 -z-10 mt-[env(safe-area-inset-top)] w-50 md:right-4 md:w-57.5 lg:-top-3 lg:-right-3.5 lg:w-81"
      />

      <div className="flex flex-col">
        <MonthSign
          title={monthName}
          canPrev={Boolean(stats && month > stats.firstMonth)}
          canNext={Boolean(stats && month < thisMonth)}
          onPrev={() => choose(previousMonth(month))}
          onNext={() => choose(nextMonth(month))}
        />

        {/* Hàng rào nằm lớp z-10 để che cột gỗ (z-0) cắm xuống phía sau. */}
        <div className="fence relative z-10 h-21 shrink-0" aria-hidden="true" />
        <section
          aria-label={`Lịch ${monthName.toLowerCase()}`}
          className="relative z-20 -mt-6.5 flex-1 rounded-[28px] bg-(--calendar-back) px-2.5 pt-3.5 pb-4 text-cream md:px-5 md:pb-5"
        >
          {stats?.isNew && (
            <p className="mb-3 rounded-2xl bg-(--calendar-plot-dark) px-4 py-2.5">
              Khu vườn đang chờ hạt giống đầu tiên. Bấm vào mầm cây ở ô hôm nay để viết bài đầu tiên.
            </p>
          )}
          <CalendarGrid month={month} days={days} onDayClick={handleDayClick}>
            {error ? (
              <div className="rounded-3xl bg-card p-5 text-ink">
                <LoadError message={error} onRetry={reload} compact />
              </div>
            ) : (
              <div className="py-6">
                <GardenLoader variant="card" compact message="Đang tải lịch viết…" />
              </div>
            )}
          </CalendarGrid>
        </section>
      </div>

      <div className="mt-3 flex flex-col gap-3 md:mt-4 md:flex-row md:gap-4 lg:mt-0 lg:flex-col lg:gap-4.5 lg:pt-81">
        <section className="rounded-[28px] bg-card px-5 py-4 md:flex-1 md:self-start lg:flex-none lg:self-auto">
          <h2 className="sr-only">Số ngày đã viết</h2>
          {stats ? (
            <>
              <p className="sr-only">{stats.streak} ngày liên tiếp.</p>
              <p>
                <strong className="text-[32px] leading-[1.2]">{stats.writtenCount}</strong> ngày đã viết
              </p>
              <p className="text-[13px] text-ink-soft">Chuỗi dài nhất: {stats.longest} ngày</p>
              {days && getStems(days).length > 0 && (
                <Button
                  kind={isBouquetOpen(month, today) ? 'main' : 'plain'}
                  onClick={() => setIsBouquetShown(true)}
                  className="mt-3 w-full px-3"
                >
                  {isBouquetOpen(month, today) ? `Bó hoa ${monthName.toLowerCase()}` : 'Bó hoa đang gom'}
                </Button>
              )}
              <CalendarMilestones
                characters={charactersState.characters}
                status={charactersState.status}
                error={charactersState.error}
                onRetry={charactersState.reload}
                streak={stats.streak}
                onOpen={() => setIsCharactersOpen(true)}
              />
            </>
          ) : (
            <p className="text-ink-soft">{error ? 'Chưa tải được số ngày.' : 'Đang tải…'}</p>
          )}
        </section>
        <MonthMoods moods={days && countMoods(days)} className="md:flex-1" />
      </div>

      {openItem && (
        <DayDialog
          item={openItem}
          today={today}
          stats={stats}
          onClose={() => setOpenDay(null)}
          onRescued={() => {
            reload()
            charactersState.reload()
          }}
        />
      )}
      {isBouquetShown && days && (
        <BouquetDialog month={month} days={days} today={today} onClose={() => setIsBouquetShown(false)} />
      )}
      {isCharactersOpen && (
        <CharactersDialog
          {...charactersState}
          showCharacters={showCharacters}
          onToggleAll={(next) => saveProfile({ show_characters: next })}
          onToggleOne={charactersState.toggleCharacter}
          onClose={() => setIsCharactersOpen(false)}
        />
      )}
    </main>
  )
}
