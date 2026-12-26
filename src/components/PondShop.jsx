// Bảng "Đồ của ao" (mục 2.18): laptop cột phải 340px, điện thoại nửa dưới 52vh.
// Có 2 tab "Mua" và "Của tôi". Mỗi lần bấm mua tạo một UUID cố định cho tới khi thành công
// để mất mạng bấm lại vẫn gửi đúng mã đó, không bao giờ trừ hạt hai lần.
import { useRef, useState } from 'react'
import {
  getPondCounts,
  halfPrice,
  MAX_POND_ANIMALS,
  MAX_POND_DECOR,
  pickSellTarget,
  POND_GOODS,
} from '../lib/pondItems.js'
import Button from './Button.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import PondItemArt from './PondItemArt.jsx'
import SeedIcon from './SeedIcon.jsx'

export default function PondShop({
  items,
  seeds,
  writtenDays,
  isNight,
  onClose,
  onBuy,
  onToggleShow,
  onSell,
}) {
  const [tab, setTab] = useState('buy')
  const [busyKey, setBusyKey] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [sellKind, setSellKind] = useState(null)
  // Lưu UUID tạm theo từng kind khi mua bị lỗi mạng để lần bấm lại dùng đúng mã đó.
  const pendingBuyIds = useRef({})

  const shownAnimals = items.filter((item) => item.is_shown && POND_GOODS.some((g) => g.kind === item.kind && g.role === 'animal')).length
  const shownDecor = items.filter((item) => item.is_shown && POND_GOODS.some((g) => g.kind === item.kind && g.role === 'decor')).length

  async function handleBuy(good) {
    if (busyKey) return
    setErrorMsg('')
    const id = pendingBuyIds.current[good.kind] ?? crypto.randomUUID()
    pendingBuyIds.current[good.kind] = id
    setBusyKey(`buy:${good.kind}`)
    try {
      const ok = await onBuy(good, id)
      if (ok) delete pendingBuyIds.current[good.kind]
      else setErrorMsg('Chưa mua được, bấm lại để thử.')
    } catch {
      setErrorMsg('Chưa mua được, bấm lại để thử.')
    }
    setBusyKey('')
  }

  async function handleLess(good) {
    const shownItem = items.findLast((item) => item.kind === good.kind && item.is_shown)
    if (!shownItem || busyKey) return
    setErrorMsg('')
    setBusyKey(`less:${good.kind}`)
    const err = await onToggleShow(shownItem.id, false)
    if (err) setErrorMsg(err)
    setBusyKey('')
  }

  async function handleMore(good) {
    const storedItem = items.find((item) => item.kind === good.kind && !item.is_shown)
    if (!storedItem || busyKey) return
    setErrorMsg('')
    setBusyKey(`more:${good.kind}`)
    const err = await onToggleShow(storedItem.id, true)
    if (err) setErrorMsg(err)
    setBusyKey('')
  }

  const sellGood = sellKind ? POND_GOODS.find((g) => g.kind === sellKind) : null
  const sellTarget = sellKind ? pickSellTarget(items, sellKind) : null

  const renderCard = (good) => {
    const isAnimal = good.role === 'animal'
    const locked = writtenDays < good.minDays
    const counts = getPondCounts(items, good.kind)
    const missing = good.price - seeds

    if (tab === 'own') {
      if (counts.owned === 0) return null
      return (
        <div key={good.kind} className="rounded-[20px] bg-field p-2.5 text-center">
          <PondItemArt kind={good.kind} isAnimal={isAnimal} isNight={isNight} className="mx-auto h-15.5 w-21" />
          <b className="block text-sm leading-tight">{good.name}</b>
          <small className="block text-[13px] text-ink-soft">Trong kho {counts.stored}</small>
          <div className="mt-1 flex items-center justify-center gap-0.5">
            <button
              type="button"
              disabled={counts.shown === 0 || Boolean(busyKey)}
              aria-label={`Cất một ${good.name}`}
              onClick={() => handleLess(good)}
              className="press-plain size-11 rounded-full border border-line bg-card text-xl font-semibold disabled:opacity-40"
            >
              −
            </button>
            <span className="min-w-10 text-center text-sm">
              <b>{counts.shown}</b>/{counts.owned}
            </span>
            <button
              type="button"
              disabled={counts.stored === 0 || Boolean(busyKey)}
              aria-label={`Thả một ${good.name}`}
              onClick={() => handleMore(good)}
              className="press-plain size-11 rounded-full border border-line bg-card text-xl font-semibold disabled:opacity-40"
            >
              +
            </button>
          </div>
          {counts.sellable.length > 0 ? (
            <button
              type="button"
              disabled={Boolean(busyKey)}
              onClick={() => setSellKind(good.kind)}
              className="min-h-11 px-1 text-[13px] font-semibold underline underline-offset-3 disabled:opacity-40"
            >
              Bán 1, +{halfPrice(good.price)} hạt
            </button>
          ) : (
            <small className="block min-h-11 pt-2.5 text-[13px] text-ink-soft">Con được tặng</small>
          )}
        </div>
      )
    }

    return (
      <div key={good.kind} className="rounded-[20px] bg-field p-2.5 text-center">
        <div className={locked ? 'brightness-0 invert-[0.68] dark:invert-[0.45]' : ''}>
          <PondItemArt kind={good.kind} isAnimal={isAnimal} isNight={isNight} className="mx-auto h-15.5 w-21" />
        </div>
        <b className="block text-sm leading-tight">{locked ? '???' : good.name}</b>
        <small className="block text-[13px] text-ink-soft">
          {locked ? `Viết đủ ${good.minDays} ngày` : `Đang có ${counts.owned}`}
        </small>
        {!locked && (
          <div className="mt-2">
            <Button
              kind="main"
              disabled={missing > 0 || Boolean(busyKey)}
              aria-label={`Mua ${good.name}, ${good.price} hạt`}
              onClick={() => handleBuy(good)}
              className="min-h-11 w-full justify-center gap-1.5 px-3 text-sm"
            >
              <SeedIcon size={15} />
              {busyKey === `buy:${good.kind}` ? 'Đang mua…' : good.price}
            </Button>
            {missing > 0 && <small className="mt-1 block text-[12px] text-ink-soft">Thiếu {missing} hạt</small>}
          </div>
        )}
      </div>
    )
  }

  return (
    <aside
      aria-label="Đồ của ao"
      className="fixed inset-x-0 bottom-0 z-20 flex h-[52vh] flex-col rounded-t-[26px] bg-card shadow-[0_8px_40px_rgb(0_0_0/0.2)] md:inset-y-4 md:right-4 md:left-auto md:h-auto md:w-85 md:rounded-[28px]"
    >
      <header className="flex items-center gap-2.5 px-4.5 pt-4 pb-1.5">
        <h2 className="flex-1 text-[19px] leading-tight font-bold">Đồ của ao</h2>
        <span className="inline-flex items-center gap-1.5 font-bold">
          <SeedIcon size={16} />
          {seeds}
        </span>
        <Button onClick={onClose} className="min-h-11 px-3.5 text-sm">
          Đóng
        </Button>
      </header>

      <div className="mx-4.5 my-1.5 flex rounded-full bg-field p-1">
        {[
          { id: 'buy', label: 'Mua' },
          { id: 'own', label: 'Của tôi' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={tab === item.id}
            onClick={() => {
              setTab(item.id)
              setErrorMsg('')
            }}
            className={`min-h-11 flex-1 rounded-full font-semibold transition-colors ${
              tab === item.id ? 'bg-brand text-on-brand' : 'text-ink-soft'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {errorMsg && (
        <p role="alert" className="mx-4.5 mt-1 rounded-xl bg-highlight px-3 py-2 text-[13px] font-semibold text-on-brand">
          {errorMsg}
        </p>
      )}

      <div className="grid flex-1 grid-cols-2 content-start gap-2.5 overflow-auto px-3.5 pt-1.5 pb-4.5">
        <h3 className="col-span-2 mx-1 mt-1 text-sm font-bold">
          Con vật <small className="ml-1 font-normal text-ink-soft">trong ao {shownAnimals}/{MAX_POND_ANIMALS}</small>
        </h3>
        {POND_GOODS.filter((g) => g.role === 'animal').map(renderCard)}
        <h3 className="col-span-2 mx-1 mt-2 text-sm font-bold">
          Phụ kiện <small className="ml-1 font-normal text-ink-soft">trong ao {shownDecor}/{MAX_POND_DECOR}</small>
        </h3>
        {POND_GOODS.filter((g) => g.role === 'decor').map(renderCard)}
      </div>

      {sellGood && sellTarget && (
        <ConfirmDialog
          title={`Bán 1 ${sellGood.name.toLowerCase()}?`}
          confirmLabel={`Bán, nhận ${halfPrice(sellGood.price)} hạt`}
          cancelLabel="Giữ lại"
          onConfirm={async () => {
            const err = await onSell(sellTarget.id, sellGood)
            if (err) return err
            setSellKind(null)
          }}
          onClose={() => setSellKind(null)}
        >
          <p className="text-ink-soft">
            Bạn nhận lại {halfPrice(sellGood.price)} hạt, bằng nửa giá mua{sellGood.price % 2 ? ', làm tròn xuống' : ''}.
            Muốn có lại thì phải mua với giá {sellGood.price} hạt.
          </p>
          <div className="mt-3 flex justify-center rounded-[20px] bg-garden py-3">
            <PondItemArt kind={sellGood.kind} isAnimal={sellGood.role === 'animal'} isNight={isNight} className="h-24 w-28" />
          </div>
        </ConfirmDialog>
      )}
    </aside>
  )
}
