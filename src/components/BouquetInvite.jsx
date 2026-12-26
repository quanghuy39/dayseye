// Thẻ nhỏ ở trang chủ mời xem bó hoa của tháng trước. HomePage chỉ vẽ thẻ này vào ngày 1, 2, 3,
// nên các ngày khác không tải dữ liệu tháng trước.
import { useState } from 'react'
import { getStems } from '../lib/bouquet.js'
import { formatMonth } from '../lib/dates.js'
import { useGarden } from '../lib/useGarden.js'
import BouquetDialog from './BouquetDialog.jsx'
import { FlowerIcon } from './Flower.jsx'
import Icon from './Icon.jsx'

export default function BouquetInvite({ month, today }) {
  const { days } = useGarden(month, today)
  const [isShown, setIsShown] = useState(false)

  // Đang tải, tải lỗi hoặc tháng đó không viết gì thì không có thẻ.
  if (!days || getStems(days).length === 0) return null

  return (
    <>
      <button
        type="button"
        data-guide="bouquet-card"
        onClick={() => setIsShown(true)}
        className="press-soft mt-4 flex min-h-14 items-center gap-3 rounded-3xl bg-card py-2 pr-4 pl-3 text-left md:mt-3 md:-mb-4"
      >
        <FlowerIcon flower="cuc" color="var(--color-brand)" face="cuoi" size={38} />
        <span>
          <strong className="block leading-tight font-semibold">
            Bó hoa {formatMonth(month).split(',')[0].toLowerCase()} đã mở
          </strong>
          <span className="text-[13px] text-ink-soft">Xem lại những ngày đã viết</span>
        </span>
        <Icon name="next" size={18} />
      </button>
      {isShown && <BouquetDialog month={month} days={days} today={today} onClose={() => setIsShown(false)} />}
    </>
  )
}
