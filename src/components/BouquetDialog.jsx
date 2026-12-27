// Hộp "Bó hoa của tháng": mỗi ngày đã viết là một cành. Mở từ Lịch viết và từ thẻ ở trang chủ.
// Chưa hết tháng thì chỉ thấy bóng hoa một màu, không ghi cảm xúc ở bất cứ đâu.
import { useState } from 'react'
import { arrangeStems, getOpenDay, getStems, isBouquetOpen } from '../lib/bouquet.js'
import { formatDayMonth, formatMonth } from '../lib/dates.js'
import { getDayLabel } from '../lib/garden.js'
import { useDayTouch } from '../lib/useDayTouch.js'
import Button from './Button.jsx'
import DayDialog from './DayDialog.jsx'
import DayPlant from './DayPlant.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import ErrorText from './ErrorText.jsx'
import { FlowerHead, Petals } from './Flower.jsx'

const HIDDEN = 'var(--bouquet-hidden)'

// Hoa vẽ ở đầu cành. Nụ và cây lá có sẵn một đoạn thân nên gốc của hình lùi xuống 48.
// Khi còn giấu, mọi bông hoa dùng chung một hình, vì loài hoa cũng cho biết cảm xúc.
function StemTop({ item, isOpen }) {
  const { state, mood } = item
  if (state === 'flower') {
    if (isOpen) return <g className="stalk"><FlowerHead {...mood} playful /></g>
    return <g fill={HIDDEN}><Petals flower="cuc" /><circle r="11.5" /></g>
  }
  return (
    <g transform="translate(0 48)">
      <DayPlant
        state={state}
        mood={state === 'bud' ? { color: isOpen ? mood.color : HIDDEN } : undefined}
        stem={isOpen ? 'var(--bouquet-stem)' : HIDDEN}
        leaf={isOpen ? 'var(--bouquet-leaf)' : HIDDEN}
      />
    </g>
  )
}

function getTip({ length, angle }) {
  const radians = (angle * Math.PI) / 180
  return { x: Math.sin(radians) * length, y: -Math.cos(radians) * length }
}

export function Bouquet({ month, stems, isOpen, onStemClick }) {
  const places = arrangeStems(stems.length)
  const top = Math.max(...places.map(({ length }) => length)) + 45

  return (
    <svg
      viewBox={`-275 ${-top} 550 ${top + 112}`}
      className="max-h-[56dvh] w-full overflow-visible"
      role="group"
      aria-label={`Bó hoa ${formatMonth(month).toLowerCase()}, ${stems.length} cành`}
    >
      {/* Giấy gói phía sau, rồi tới cành, hoa, và giấy gói phía trước. */}
      <path d="M0 12L-226 -168Q-236 -196 -204 -204L0 -150L204 -204Q236 -196 226 -168z" fill="var(--bouquet-paper)" />
      {places.map((place, index) => {
        const { x, y } = getTip(place)
        return (
          <path
            key={index}
            d={`M0 0Q${x * 0.3} ${y * 0.6} ${x} ${y}`}
            fill="none"
            stroke={isOpen ? 'var(--bouquet-stem)' : HIDDEN}
            strokeWidth="4"
          />
        )
      })}
      {stems.map((item, index) => {
        const { x, y } = getTip(places[index])
        // Hoa chỉ hơi nghiêng để thấy rõ mặt, nụ và lá thì nghiêng theo cành.
        const tilt = places[index].angle * (item.state === 'flower' ? 0.25 : 1)
        // Lớp day-button: chạm thì hoa lắc như trong khu vườn, xem scenePlay.js và index.css.
        const props = isOpen && {
          className: 'day-button bouquet-stem',
          'data-bouquet-flower': item.state === 'flower' ? '1' : undefined,
          role: 'button',
          tabIndex: 0,
          'aria-label': getDayLabel(item),
          onClick: (event) => onStemClick(event, item),
          onKeyDown: (event) => {
            if (event.key === 'Enter' || event.key === ' ') onStemClick(event, item)
          },
        }
        return (
          <g key={item.day} data-stem={item.day} transform={`translate(${x} ${y}) rotate(${tilt})`} {...props}>
            {isOpen && <circle className="stem-ring" r="35" fill="none" stroke="var(--color-brand-press)" strokeWidth="5" />}
            <StemTop item={item} isOpen={isOpen} />
          </g>
        )
      })}

      <g className="pointer-events-none">
        <path d="M-14 4L-64 98Q0 116 64 98L14 4z" fill="var(--bouquet-paper)" />
        <path d="M0 14L-150 -112Q-84 -92 -40 -112Q0 -88 40 -112Q84 -92 150 -112z" fill="var(--bouquet-paper-front)" />
        <path d="M0 14L-150 -112Q-116 -101 -88 -100z" fill="var(--bouquet-paper-fold)" />
        {/* Nơ */}
        <path
          d="M-4 6C-46 -26 -72 -10 -60 12C-52 28 -22 20 -4 8zM4 6C46 -26 72 -10 60 12C52 28 22 20 4 8z"
          fill="var(--peg)"
        />
        <path d="M-6 8L-36 66L-20 62L-12 72L4 10zM6 8L36 66L20 62L12 72L-4 10z" fill="var(--peg-dark)" />
        <rect x="-11" y="-6" width="22" height="22" rx="8" fill="var(--peg)" />
        {/* Thẻ ghi tháng */}
        <g transform="translate(92 58) rotate(7)">
          <path d="M-46 -8L-92 -42" stroke="var(--color-seal)" strokeWidth="2" />
          <rect x="-50" y="-19" width="102" height="38" rx="10" fill="var(--color-cream)" stroke="#dad7cd" />
          <text x="1" y="6" textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--color-on-brand)">
            {formatMonth(month).split(',')[0]}
          </text>
        </g>
      </g>
    </svg>
  )
}

// "10 bông hoa, 1 nụ hoa, 2 cành lá", bỏ loại không có.
function getCountText(stems) {
  const names = { flower: 'bông hoa', bud: 'nụ hoa', leaf: 'cành lá' }
  return Object.entries(names)
    .map(([state, name]) => [stems.filter((item) => item.state === state).length, name])
    .filter(([count]) => count > 0)
    .map(([count, name]) => `${count} ${name}`)
    .join(', ')
}

// days là các ngày của tháng, do getMonthDays trong garden.js tạo ra.
// onPutOnTable và isOnTable chỉ được truyền khi mở từ Nhà kính (mục 2.16).
export default function BouquetDialog({ month, days, today, onClose, onPutOnTable, isOnTable = false }) {
  const [openDay, setOpenDay] = useState(null)
  const [tableError, setTableError] = useState('')
  const [savingTable, setSavingTable] = useState(false)
  const handleStemClick = useDayTouch({ month, today, onOpen: setOpenDay })
  const stems = getStems(days)
  const isOpen = isBouquetOpen(month, today)
  const openItem = stems.find((item) => item.day === openDay)
  const isThisYear = month.slice(0, 4) === today.slice(0, 4)
  const monthName = isThisYear ? formatMonth(month).split(',')[0] : formatMonth(month)

  if (stems.length === 0) return null // bài cuối cùng của tháng vừa bị xóa ở máy khác

  async function handlePutOnTable() {
    if (!onPutOnTable) return
    setTableError('')
    setSavingTable(true)
    const err = await onPutOnTable(month)
    setSavingTable(false)
    if (err) setTableError(err)
  }

  return (
    <>
      <Dialog title={isOpen ? `Bó hoa ${monthName.toLowerCase()}` : 'Bó hoa đang được gom'} onClose={onClose} isWide>
        <Bouquet month={month} stems={stems} isOpen={isOpen} onStemClick={handleStemClick} />
        {isOpen ? (
          <div className="text-center">
            <p>
              {stems.length} ngày đã viết: {getCountText(stems)}.
            </p>
            <p className="text-sm text-ink-soft">Chạm một cành để đọc lại ngày đó.</p>
          </div>
        ) : (
          <div className="text-center">
            <p>
              Đã có {stems.length} cành. Bó hoa mở vào ngày {formatDayMonth(getOpenDay(month))}.
            </p>
            <p className="text-sm text-ink-soft">Khi chưa hết tháng chỉ thấy bóng hoa, chưa thấy màu.</p>
          </div>
        )}
        {tableError && <ErrorText>{tableError}</ErrorText>}
        <DialogButtons>
          {onPutOnTable && isOpen && (
            <Button onClick={handlePutOnTable} disabled={savingTable || isOnTable}>
              {isOnTable ? 'Đang đặt trên bàn' : savingTable ? 'Đang đặt…' : 'Đặt lên bàn'}
            </Button>
          )}
          <Button kind="main" autoFocus onClick={onClose}>
            Đóng
          </Button>
        </DialogButtons>
      </Dialog>
      {/* Mở chồng lên trên, nên đóng lại thì bó hoa vẫn ở đó. */}
      {openItem && <DayDialog item={openItem} today={today} onClose={() => setOpenDay(null)} />}
    </>
  )
}
