// Thẻ "Cảm xúc trong tháng" ở trang Lịch viết. moods: [{ mood, count }, ...], null khi chưa tải được.
import { LinkButton } from './Button.jsx'
import { FlowerIcon } from './Flower.jsx'

export default function MonthMoods({ moods, className = '' }) {
  const most = moods?.[0]?.count // danh sách đã xếp nhiều nhất đứng trước

  return (
    <section className={`flex flex-col rounded-[28px] bg-card p-5 ${className}`}>
      <h2 className="mb-2.5 text-base font-semibold">Cảm xúc trong tháng</h2>
      {moods?.length === 0 && <p className="mb-3 text-ink-soft">Tháng này chưa có bài nào chọn cảm xúc.</p>}
      {moods?.length > 0 && (
        <ul className="mb-3 flex flex-col gap-2">
          {moods.map(({ mood, count }) => (
            <li key={mood.id} className="flex items-center gap-2.5">
              <FlowerIcon {...mood} size={36} />
              <span className="line-clamp-2 min-w-0 flex-1 text-sm wrap-anywhere">{mood.name}</span>
              <span className="h-2 w-14 shrink-0 overflow-hidden rounded-full bg-(--mood-track)" aria-hidden="true">
                {/* Viền mờ để thanh màu kem vẫn thấy rõ trên nền sáng. */}
                <span
                  className="block h-full rounded-full inset-ring inset-ring-black/20"
                  style={{ width: `${(count / most) * 100}%`, background: mood.color }}
                />
              </span>
              <strong className="w-5 shrink-0 text-right">{count}</strong>
              <span className="sr-only">ngày</span>
            </li>
          ))}
        </ul>
      )}
      <LinkButton to="/cam-xuc" className="mt-auto">
        Sửa cảm xúc của tôi
      </LinkButton>
    </section>
  )
}
