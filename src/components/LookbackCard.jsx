// Thẻ "Nhìn lại ngày này" ở trang chủ (mục 2.23):
// Chỉ hiện ở cảnh "Tháng này", khi không phải ngày 1–3 (không trùng thẻ mời bó hoa).
// Có nút × ẩn đến hết ngày, nhớ trên localStorage theo userId và ngày.
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../lib/AuthContext.jsx'
import { formatShortDay } from '../lib/dates.js'
import { getLookbackEntry } from '../lib/entries.js'
import { FlowerIcon, Leaf } from './Flower.jsx'

function storageKey(userId, today) {
  return `dayseye:lookback-hidden:${userId}:${today}`
}

function isHiddenToday(userId, today) {
  try {
    return localStorage.getItem(storageKey(userId, today)) === '1'
  } catch {
    return false
  }
}

export default function LookbackCard({ today }) {
  const { user } = useAuth()
  const userId = user?.id
  const [hidden, setHidden] = useState(() => (userId ? isHiddenToday(userId, today) : true))
  const [data, setData] = useState(null)

  useEffect(() => {
    if (!userId) return
    const alreadyHidden = isHiddenToday(userId, today)
    setHidden(alreadyHidden)
    if (alreadyHidden) return
    let ignore = false
    getLookbackEntry(today)
      .then((res) => {
        if (!ignore) setData(res)
      })
      .catch(() => {
        // Lỗi tải thẻ nhìn lại thì không hiện gì.
      })
    return () => {
      ignore = true
    }
  }, [userId, today])

  if (hidden || !data?.entry) return null

  const { kind, entry } = data
  const year = entry.entry_date.slice(0, 4)
  const label = kind === 'year'
    ? `Ngày này năm trước, ${formatShortDay(entry.entry_date)}/${year}`
    : `Ngày này tháng trước, ${formatShortDay(entry.entry_date)}/${year}`
  const title = entry.title?.trim() || 'Không có tiêu đề'

  function handleHide() {
    setHidden(true)
    try {
      localStorage.setItem(storageKey(userId, today), '1')
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage.
    }
  }

  return (
    <div className="mt-1.5 flex max-w-md items-center gap-2 rounded-2xl bg-card px-2.5 py-1 shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
      <Link
        to={`/nhat-ky/${entry.id}`}
        className="flex min-w-0 flex-1 items-center gap-2"
      >
        <span className="flex size-8 shrink-0 items-center justify-center" aria-hidden="true">
          {entry.mood ? (
            <FlowerIcon {...entry.mood} size={30} />
          ) : (
            <svg viewBox="-26 -88 52 92" className="size-8 overflow-visible">
              <Leaf />
            </svg>
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[11.5px] leading-tight text-ink-soft">{label}</span>
          <strong className="block truncate text-[13.5px] leading-tight font-bold text-ink">{title}</strong>
        </span>
      </Link>
      <button
        type="button"
        aria-label="Ẩn thẻ này hôm nay"
        title="Ẩn thẻ này hôm nay"
        onClick={handleHide}
        className="press-soft flex size-8 shrink-0 items-center justify-center rounded-full text-lg leading-none text-ink-soft"
      >
        ×
      </button>
    </div>
  )
}
