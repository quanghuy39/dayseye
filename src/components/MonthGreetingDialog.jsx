// Hộp chào tháng mới (mục 2.11): hiện một lần trong ngày 1–3 khi tháng trước có viết.
// Dùng lại Bouquet và BouquetDialog đang có.
import { useState } from 'react'
import { getStems } from '../lib/bouquet.js'
import { formatMonth } from '../lib/dates.js'
import { Bouquet } from './BouquetDialog.jsx'
import BouquetDialog from './BouquetDialog.jsx'
import Button from './Button.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'

export default function MonthGreetingDialog({ month, days, today, name, onClose }) {
  const [viewingBouquet, setViewingBouquet] = useState(false)
  const stems = getStems(days)
  const nextMonthNum = Number(today.slice(5, 7))
  const prevMonthName = formatMonth(month).split(',')[0].toLowerCase()

  if (viewingBouquet) {
    return (
      <BouquetDialog
        month={month}
        days={days}
        today={today}
        onClose={() => {
          setViewingBouquet(false)
          onClose()
        }}
      />
    )
  }

  return (
    <Dialog title={`Chào tháng ${nextMonthNum}${name ? `, ${name}` : ''}`} onClose={onClose}>
      <div className="flex justify-center overflow-hidden rounded-[20px] bg-[#f3b8c6] px-2 pt-3 pb-1">
        <Bouquet month={month} stems={stems} isOpen onStemClick={() => setViewingBouquet(true)} />
      </div>
      <p className="text-ink-soft">
        Bó hoa {prevMonthName} đã gói xong từ {stems.length} ngày bạn viết. Bạn có muốn xem không?
      </p>
      <DialogButtons>
        <Button onClick={onClose}>Để sau</Button>
        <Button kind="main" autoFocus onClick={() => setViewingBouquet(true)}>
          Xem bó hoa
        </Button>
      </DialogButtons>
    </Dialog>
  )
}
