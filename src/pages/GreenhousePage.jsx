// Trang Nhà kính (/nha-kinh), nằm ngoài Layout (không sidebar). Mở khi tổng ngày đã viết >= 60.
// Xem mục 2.16 của bản thiết kế.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import BouquetDialog from '../components/BouquetDialog.jsx'
import Button, { LinkButton } from '../components/Button.jsx'
import GreenhouseArt from '../components/GreenhouseArt.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { getStems } from '../lib/bouquet.js'
import { toDay } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { getMonthEntries, getWrittenDays } from '../lib/entries.js'
import { getMonthDays } from '../lib/garden.js'
import { getMonthAnswers } from '../lib/questions.js'
import { getGreenhouseLamp, setGreenhouseLamp } from '../lib/greenhouseLamp.js'
import { useCharacters } from '../lib/useCharacters.js'

const UNLOCK_DAYS = 60

export default function GreenhousePage({ now, scene }) {
  const { user, profile, saveProfile } = useAuth()
  const navigate = useNavigate()
  const today = toDay(now)
  const thisMonth = today.slice(0, 7)
  const isNight = scene === 'toi'
  const outer = useRef(null)
  const [size, setSize] = useState(null)

  const [written, setWritten] = useState(null) // mảng ngày đã viết
  const [baseError, setBaseError] = useState('')
  const [baseLoad, setBaseLoad] = useState(0)
  const [selectedYear, setSelectedYear] = useState(null)
  const [monthStates, setMonthStates] = useState({}) // { '2026-12': { status, days, error } }
  const [openMonth, setOpenMonth] = useState(null)
  const [lampOn, setLampOn] = useState(() => getGreenhouseLamp(user?.id))
  const [watering, setWatering] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    setLampOn(getGreenhouseLamp(user?.id))
  }, [user?.id])

  const handleToggleLamp = () => {
    setLampOn((on) => {
      const next = !on
      setGreenhouseLamp(user?.id, next)
      return next
    })
  }

  const { characters, status: charStatus } = useCharacters()
  const butterflyRow = (characters ?? []).find((row) => row.kind === 'butterfly')
  const butterflyRare = Boolean(butterflyRow?.uses_rare && butterflyRow?.rare_unlocked_at)
  const showButterfly =
    profile.show_characters !== false &&
    charStatus === 'ready' &&
    Boolean(butterflyRow && butterflyRow.is_shown !== false)

  useLayoutEffect(() => {
    const el = outer.current
    if (!el) return undefined
    function measure() {
      setSize({ width: el.clientWidth, height: el.clientHeight })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [written])

  // Gọi get_written_days một lần khi mở trang.
  useEffect(() => {
    let ignore = false
    setBaseError('')
    getWrittenDays().then(
      (data) => {
        if (ignore) return
        setWritten(data.written ?? [])
      },
      (err) => {
        if (!ignore) setBaseError(getDbErrorMessage(err))
      },
    )
    return () => {
      ignore = true
    }
  }, [baseLoad])

  const years = useMemo(() => {
    if (!written || written.length === 0) return []
    return [...new Set(written.map((day) => Number(day.slice(0, 4))))].sort((a, b) => a - b)
  }, [written])

  const activeYear = selectedYear && years.includes(selectedYear) ? selectedYear : years.at(-1) ?? Number(today.slice(0, 4))
  const firstMonth = written && written.length > 0 ? written[0].slice(0, 7) : null

  // Bó hoa đặt trên bàn: ưu tiên profiles.table_bouquet nếu còn bài, không thì lấy tháng đã hết gần nhất có bài.
  const vaseMonth = useMemo(() => {
    if (!written || written.length === 0) return null
    const saved = profile.table_bouquet
    if (saved && saved < thisMonth && written.some((d) => d.startsWith(saved))) return saved
    const pastMonths = [...new Set(written.map((d) => d.slice(0, 7)))].filter((m) => m < thisMonth).sort()
    return pastMonths.at(-1) ?? null
  }, [written, profile.table_bouquet, thisMonth])

  const monthsToLoad = useMemo(() => {
    if (!written || written.length < UNLOCK_DAYS) return []
    const set = new Set(
      written
        .filter((day) => day.startsWith(`${activeYear}-`))
        .map((day) => day.slice(0, 7)),
    )
    // Luôn tải thêm tháng đặt trên bàn kể cả khi nó thuộc năm khác hoặc là tháng mặc định.
    if (vaseMonth) set.add(vaseMonth)
    return [...set]
  }, [written, activeYear, vaseMonth])

  const loadMonth = useCallback(
    (monthId) => {
      setMonthStates((old) => ({ ...old, [monthId]: { status: 'loading', days: null, error: '' } }))
      Promise.all([getMonthEntries(monthId), getMonthAnswers(monthId)]).then(
        ([entries, answers]) => {
          const days = getMonthDays(monthId, today, entries, answers)
          setMonthStates((old) => ({ ...old, [monthId]: { status: 'ready', days, error: '' } }))
        },
        (err) => {
          setMonthStates((old) => ({ ...old, [monthId]: { status: 'error', days: null, error: getDbErrorMessage(err) } }))
        },
      )
    },
    [today],
  )

  useEffect(() => {
    for (const monthId of monthsToLoad) {
      if (!monthStates[monthId]) loadMonth(monthId)
    }
  }, [monthsToLoad, monthStates, loadMonth])

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2400)
  }

  async function handlePutOnTable(monthId) {
    const err = await saveProfile({ table_bouquet: monthId })
    if (err) return err
    showToast('Đã đặt bó hoa lên bàn.')
    setOpenMonth(null)
    return ''
  }

  function handleWater() {
    if (watering) return
    setWatering(true)
    showToast('Cả nhà kính vừa được tưới.')
    setTimeout(() => setWatering(false), 950)
  }

  const prevYear = years.filter((y) => y < activeYear).at(-1)
  const nextYear = years.find((y) => y > activeYear)

  if (baseError) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-page p-6">
        <div className="w-full max-w-md rounded-3xl bg-card p-6">
          <h1 className="mb-2 text-xl font-bold">Chưa tải được nhà kính</h1>
          <LoadError message={baseError} onRetry={() => setBaseLoad((n) => n + 1)} compact />
          <LinkButton to="/?xem=vuon" className="mt-4">
            Về khu vườn
          </LinkButton>
        </div>
      </main>
    )
  }

  if (!written) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-page p-6">
        <p className="rounded-full bg-card px-5 py-2.5">Đang mở nhà kính…</p>
      </main>
    )
  }

  if (written.length < UNLOCK_DAYS) {
    const remaining = UNLOCK_DAYS - written.length
    return (
      <main className="flex min-h-dvh items-center justify-center bg-page p-6">
        <div className="w-full max-w-md rounded-3xl bg-card p-7 text-center">
          <h1 className="text-2xl font-bold">Nhà kính chưa mở</h1>
          <p className="mt-2 text-ink-soft">
            Nhà kính mở khi bạn viết đủ {UNLOCK_DAYS} ngày, còn {remaining} ngày nữa.
          </p>
          <LinkButton to="/" kind="main" className="mt-5">
            Về trang chủ
          </LinkButton>
        </div>
      </main>
    )
  }

  const openDays = openMonth ? monthStates[openMonth]?.days : null
  const vaseInfo = vaseMonth ? monthStates[vaseMonth] ?? null : null
  const vaseDays = vaseInfo?.days ?? null

  return (
    <main ref={outer} className="relative h-dvh w-full overflow-hidden bg-(--gh-sky)">
      {size && (
        <GreenhouseArt
          width={size.width}
          height={size.height}
          year={activeYear}
          today={today}
          firstMonth={firstMonth}
          monthStates={monthStates}
          vaseMonth={vaseMonth}
          vaseInfo={vaseInfo}
          vaseDays={vaseDays && getStems(vaseDays).length > 0 ? vaseDays : null}
          lampOn={lampOn}
          watering={watering}
          isNight={isNight}
          showButterfly={showButterfly}
          butterflyRare={butterflyRare}
          onToggleLamp={handleToggleLamp}
          onWater={handleWater}
          onOpenMonth={(m) => setOpenMonth(m)}
          onRetryMonth={loadMonth}
        />
      )}

      <header className="pointer-events-none fixed inset-x-0 top-0 z-10 flex items-start gap-2 px-3 pt-[calc(16px+env(safe-area-inset-top))] md:gap-2.5 md:px-6 md:pt-5">
        <Button onClick={() => navigate('/?xem=vuon')} className="pointer-events-auto min-h-11 bg-card px-3.5 md:px-4">
          <Icon name="back" size={18} />
          <span className="hidden sm:inline">Khu vườn</span>
        </Button>
        <div className="pointer-events-auto min-w-0">
          <div className="inline-block rounded-2xl bg-card/92 px-3 py-2 shadow-xs md:px-3.5 md:py-1.5">
            <h1 className="whitespace-nowrap text-[18px] leading-tight font-bold text-ink md:text-[26px]">Nhà kính</h1>
            <p className="hidden text-[13px] text-ink-soft sm:block">Chạm một bó hoa để xem lại tháng đó.</p>
          </div>
        </div>
        <div className="pointer-events-auto ml-auto flex shrink-0 items-center gap-1 md:gap-1.5">
          {prevYear && (
            <Button onClick={() => setSelectedYear(prevYear)} className="min-h-11 bg-card px-2.5 text-[13px] md:px-3 md:text-sm">
              ← {prevYear}
            </Button>
          )}
          <span className="flex min-h-11 items-center rounded-full bg-brand px-3 text-[13px] font-bold text-on-brand md:px-4 md:text-sm">
            {activeYear}
          </span>
          {nextYear && (
            <Button onClick={() => setSelectedYear(nextYear)} className="min-h-11 bg-card px-2.5 text-[13px] md:px-3 md:text-sm">
              {nextYear} →
            </Button>
          )}
        </div>
      </header>

      {toast && (
        <div
          role="status"
          className="pointer-events-none fixed top-20 left-1/2 z-20 -translate-x-1/2 rounded-full bg-card px-5 py-2.5 text-sm font-semibold text-ink shadow-md"
        >
          {toast}
        </div>
      )}

      {openMonth && openDays && (
        <BouquetDialog
          month={openMonth}
          days={openDays}
          today={today}
          onClose={() => setOpenMonth(null)}
          onPutOnTable={handlePutOnTable}
          isOnTable={openMonth === vaseMonth}
        />
      )}
    </main>
  )
}
