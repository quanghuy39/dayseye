// Trang thông báo: thư đến ngày mở, câu hỏi còn trả lời bù được, hôm nay chưa viết.
// Tự tải lại khi sang ngày mới và khi quay lại tab.
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { FlowerIcon } from '../components/Flower.jsx'
import GardenLoader from '../components/GardenLoader.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import SimplePage from '../components/SimplePage.jsx'
import { getAnswerDays, toDay } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { getDueLetters } from '../lib/letters.js'
import { getNotifications } from '../lib/notifications.js'
import { getAnswers, hasDoneEntry } from '../lib/questions.js'
import { useNow } from '../lib/useNow.js'
import { useTabReturn } from '../lib/useTabReturn.js'

const KINDS = {
  letter: { icon: 'letter', circle: 'bg-brand' },
  question: { icon: 'question', circle: 'bg-avatar' },
  today: { icon: 'calendar', circle: 'bg-(--notice-today)' },
}

export default function NotificationsPage() {
  const today = toDay(useNow())
  const [data, setData] = useState(null) // { day, items }
  const [error, setError] = useState('')
  const [loadCount, setLoadCount] = useState(0)
  const reload = () => setLoadCount((count) => count + 1)
  useTabReturn(reload)

  useEffect(() => {
    let ignore = false // đã sang ngày khác hoặc đã rời trang thì bỏ kết quả đến muộn
    Promise.all([getDueLetters(today), getAnswers(getAnswerDays(today)), hasDoneEntry(today)]).then(
      ([letters, answers, hasEntry]) => {
        if (ignore) return
        const items = getNotifications({ today, letters, answeredDays: Object.keys(answers), hasEntry })
        setData({ day: today, items })
        setError('')
      },
      (loadError) => {
        if (!ignore) setError(getDbErrorMessage(loadError))
      },
    )
    return () => {
      ignore = true
    }
  }, [today, loadCount])

  const items = data?.day === today ? data.items : null // sang ngày mới thì danh sách cũ không còn đúng

  return (
    <SimplePage title="Thông báo" message={null}>
      {/* Tải lỗi thì chỉ báo lỗi. Không hiện "Không có gì cần xem", vì chưa biết chắc. */}
      {error && <LoadError message={error} onRetry={reload} />}
      {!error && !items && (
        <div className="mt-6">
          <GardenLoader variant="card" compact message="Đang kiểm tra thông báo…" />
        </div>
      )}
      {!error && items?.length === 0 && (
        <section className="mt-4 flex max-w-190 items-center gap-4.5 rounded-[28px] bg-card px-6 py-5.5">
          <FlowerIcon flower="mai" color="var(--flower-purple)" face="nhe" size={72} />
          <div>
            <h2 className="text-[17px] font-semibold">Không có gì cần xem</h2>
            <p className="text-ink-soft">Hôm nay bạn đã viết, và không có thư nào đến ngày mở.</p>
          </div>
        </section>
      )}
      {!error && items?.length > 0 && (
        <ul className="mt-4 flex max-w-190 flex-col gap-2.5">
          {items.map((item) => (
            <li key={item.to}>
              <NotificationLink {...item} />
            </li>
          ))}
        </ul>
      )}
    </SimplePage>
  )
}

function NotificationLink({ kind, to, title, detail }) {
  const { icon, circle } = KINDS[kind]
  const isLetter = kind === 'letter' // thư có nền vàng ở cả bản ngày và tối

  return (
    <Link
      to={to}
      className={`press-soft flex min-h-19 items-center gap-3.5 rounded-[22px] px-4.5 py-4 ${
        isLetter ? 'press-paper bg-(--envelope) text-on-brand' : 'bg-card'
      }`}
    >
      <span className={`flex size-11 shrink-0 items-center justify-center rounded-full text-on-brand ${circle}`}>
        <Icon name={icon} />
      </span>
      <span className="min-w-0 flex-1">
        <strong className="block font-semibold">{title}</strong>
        <span className={`block text-sm wrap-anywhere ${isLetter ? 'text-(--envelope-note)' : 'text-ink-soft'}`}>
          {detail}
        </span>
      </span>
      <Icon name="next" />
    </Link>
  )
}
