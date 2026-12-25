// Trang Lịch viết: khu vườn dạng lịch tháng, chuỗi ngày, cảm xúc trong tháng.
// Tháng đang xem nằm trên địa chỉ trang (?thang=2026-12), không có thì là tháng này.
import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import BouquetDialog from '../components/BouquetDialog.jsx'
import Button, { IconButton } from '../components/Button.jsx'
import CalendarGrid from '../components/CalendarGrid.jsx'
import CalendarScene from '../components/CalendarScene.jsx'
import DayDialog from '../components/DayDialog.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import MonthMoods from '../components/MonthMoods.jsx'
import StreakSun from '../components/StreakSun.jsx'
import { getStems } from '../lib/bouquet.js'
import { formatMonth, isMonth, nextMonth, previousMonth, toDay } from '../lib/dates.js'
import { countMoods } from '../lib/garden.js'
import { useDayTouch } from '../lib/useDayTouch.js'
import { useGarden } from '../lib/useGarden.js'
import { useNow } from '../lib/useNow.js'

export default function CalendarPage() {
  const today = toDay(useNow())
  const thisMonth = today.slice(0, 7)
  const [params, setParams] = useSearchParams()
  const [openDay, setOpenDay] = useState(null)
  const [isBouquetShown, setIsBouquetShown] = useState(false)

  const wanted = params.get('thang') ?? thisMonth
  const isValid = isMonth(wanted) && wanted <= thisMonth
  const month = isValid ? wanted : thisMonth
  const { days, stats, error, reload } = useGarden(month, today)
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
        {/* Dưới 1024px, phần đầu cao 156px để chừa chỗ cho mặt trời ở góc phải. */}
        <header className="flex min-h-39 flex-col items-start gap-3 px-1.5 md:px-4 lg:min-h-16.5 lg:flex-row lg:gap-4">
          <h1 className="max-w-[calc(100%-150px)] text-[22px] leading-[1.35] font-bold md:text-[28px] md:leading-11.5 lg:max-w-none lg:flex-1">
            Khu vườn {monthName.toLowerCase()}
          </h1>
          <div className="flex gap-2.5">
            {/* Chưa biết tháng đầu tiên (chưa tải được) thì chưa cho lùi. */}
            <IconButton
              label="Tháng trước"
              disabled={!stats || month <= stats.firstMonth}
              onClick={() => choose(previousMonth(month))}
              className="bg-card"
            >
              <Icon name="back" />
            </IconButton>
            <IconButton
              label="Tháng sau"
              disabled={month >= thisMonth}
              onClick={() => choose(nextMonth(month))}
              className="bg-card"
            >
              <Icon name="next" />
            </IconButton>
          </div>
        </header>

        <div className="fence h-21 shrink-0" aria-hidden="true" />
        <section
          aria-label={`Lịch ${monthName.toLowerCase()}`}
          className="relative -mt-6.5 flex-1 rounded-[28px] bg-(--calendar-back) px-2.5 pt-3.5 pb-4 text-cream md:px-5 md:pb-5"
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
              <p>Đang tải…</p>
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
                <Button kind="main" onClick={() => setIsBouquetShown(true)} className="mt-3 w-full px-3">
                  Bó hoa {monthName.toLowerCase()}
                </Button>
              )}
            </>
          ) : (
            <p className="text-ink-soft">{error ? 'Chưa tải được số ngày.' : 'Đang tải…'}</p>
          )}
        </section>
        <MonthMoods moods={days && countMoods(days)} className="md:flex-1" />
      </div>

      {openItem && <DayDialog item={openItem} today={today} onClose={() => setOpenDay(null)} />}
      {isBouquetShown && days && (
        <BouquetDialog month={month} days={days} today={today} onClose={() => setIsBouquetShown(false)} />
      )}
    </main>
  )
}
