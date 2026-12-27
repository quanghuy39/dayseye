// Hộp "Khu vườn của tôi" (mục 2.14, 2.19, 2.20):
//   - Công tắc tổng "Hiện nhân vật" (chỉ áp dụng cho con vật).
//   - 5 loài vật: nút − / + chọn số con đang hiện (tối đa 8 con cùng hiện), bán con mua thêm nửa giá.
//   - 8 cảnh vật (mục 2.20): công tắc bật tắt; món ẩn chưa mở KHÔNG lộ tên/điều kiện/tiến độ ở bất kỳ thuộc tính nào.
import { useState } from 'react'
import { Link } from 'react-router'
import {
  ANIMAL_SHOP,
  getAnimalCounts,
  halfPrice,
  MAX_SHOWN_GARDEN_ANIMALS,
  pickSellAnimalTarget,
} from '../lib/gardenInventory.js'
import { SCENERY_KINDS } from '../lib/scenery.js'
import { useScenery } from '../lib/SceneryContext.jsx'
import { RARE_COLORS } from '../lib/rareColors.js'
import { useSeeds } from '../lib/SeedsContext.jsx'
import Button from './Button.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import ErrorText from './ErrorText.jsx'
import Guest from './Guest.jsx'
import LoadError from './LoadError.jsx'
import ScenerySection from './ScenerySection.jsx'
import SeedIcon from './SeedIcon.jsx'

const VIEW_BOXES = {
  butterfly: '-28 -45 56 50',
  bee: '-28 -45 56 50',
  snail: '-24 -32 52 38',
  bird: '-34 -48 66 52',
  rabbit: '-30 -66 60 70',
}

function Switch({ checked, onChange, label, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="press-soft inline-flex min-h-11 items-center gap-2 rounded-full px-1.5"
    >
      <span
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
          checked ? 'border-brand bg-brand' : 'border-line bg-line/70'
        }`}
        aria-hidden="true"
      >
        <span
          className={`size-5 rounded-full bg-cream shadow-xs transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-0.5'
          }`}
        />
      </span>
    </button>
  )
}

export default function CharactersDialog({
  characters,
  animals = [],
  shownCount = 0,
  status,
  error,
  onRetry,
  showCharacters,
  onToggleAll,
  onToggleOne,
  hideOne,
  showOneMore,
  sellAnimal,
  toggleRare,
  resetSpots,
  initialTab = 'animals',
  scenerySection = null,
  renderRareDots = null,
  onClose,
}) {
  const { seeds, setSeeds } = useSeeds() ?? {}
  const { progress: sceneryProgress, wateredCount = 0 } = useScenery() ?? {}
  const [tab, setTab] = useState(initialTab)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [savingAll, setSavingAll] = useState(false)
  const [busyKind, setBusyKind] = useState('')
  const [sellKind, setSellKind] = useState(null)

  const charByKind = new Map((characters ?? []).map((row) => [row.kind, row]))
  const unlockedSceneryCount = (characters ?? []).filter((row) => SCENERY_KINDS.has(row.kind)).length

  async function handleToggleAll(next) {
    setActionError('')
    setNotice('')
    setSavingAll(true)
    const err = await onToggleAll(next)
    setSavingAll(false)
    if (err) setActionError(err)
  }

  async function handleHideOne(kind) {
    setActionError('')
    setNotice('')
    setBusyKind(kind)
    const err = hideOne ? await hideOne(kind) : await onToggleOne(kind, false)
    setBusyKind('')
    if (err) setActionError(err)
  }

  async function handleShowOne(kind) {
    setActionError('')
    setNotice('')
    setBusyKind(kind)
    const err = showOneMore ? await showOneMore(kind) : await onToggleOne(kind, true)
    setBusyKind('')
    if (err) setActionError(err)
  }

  const sellItem = sellKind ? ANIMAL_SHOP.find((x) => x.kind === sellKind) : null
  const sellTarget = sellKind ? pickSellAnimalTarget(animals, sellKind) : null

  return (
    <Dialog title="Khu vườn của tôi" width="max-w-3xl" onClose={onClose}>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <p className="text-sm text-ink-soft">
          Đang hiện {shownCount}/{MAX_SHOWN_GARDEN_ANIMALS} con. Con không hiện nằm trong kho, vẫn là của bạn.
        </p>
        <div className="flex items-center gap-3">
          {typeof seeds === 'number' && (
            <span className="inline-flex items-center gap-1.5 text-sm font-bold" aria-label={`${seeds} hạt giống`}>
              <SeedIcon size={15} />
              {seeds}
            </span>
          )}
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-sm font-semibold">
            <span>Hiện nhân vật</span>
            <Switch
              checked={showCharacters}
              onChange={handleToggleAll}
              disabled={savingAll}
              label="Hiện nhân vật"
            />
          </label>
        </div>
      </div>

      {actionError && <ErrorText>{actionError}</ErrorText>}
      {notice && (
        <p role="status" className="rounded-xl bg-(--answer-field) px-3 py-2 text-sm font-semibold">
          {notice}
        </p>
      )}

      {status === 'error' ? (
        <LoadError message={error || 'Chưa tải được danh sách.'} onRetry={onRetry} compact />
      ) : status !== 'ready' ? (
        <p className="py-6 text-center text-ink-soft">Đang tải…</p>
      ) : (
        <>
          <div role="tablist" aria-label="Danh mục khu vườn" className="inline-flex gap-1.5 rounded-full bg-(--answer-field) p-1">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'animals'}
              onClick={() => setTab('animals')}
              className={`min-h-10 rounded-full px-4 text-sm font-semibold transition-colors ${
                tab === 'animals' ? 'bg-card text-ink shadow-xs' : 'text-ink-soft'
              }`}
            >
              Con vật {shownCount}/{MAX_SHOWN_GARDEN_ANIMALS}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'scenery'}
              onClick={() => setTab('scenery')}
              className={`min-h-10 rounded-full px-4 text-sm font-semibold transition-colors ${
                tab === 'scenery' ? 'bg-card text-ink shadow-xs' : 'text-ink-soft'
              }`}
            >
              Cảnh vật {unlockedSceneryCount}/8
            </button>
          </div>

          {tab === 'animals' && (
          <>
          {shownCount >= 2 && (
            <p className="rounded-xl bg-(--answer-field) px-3.5 py-2 text-sm text-ink-soft">
              Ban ngày, kéo một con lại gần con khác ở khu vườn để chúng chơi với nhau.
            </p>
          )}
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
            {ANIMAL_SHOP.map((item) => {
              const charRow = charByKind.get(item.kind)
              const counts = getAnimalCounts(animals, item.kind)
              const isUnlocked = counts.owned > 0 || Boolean(charRow)
              const owned = counts.owned || (charRow ? 1 : 0)
              const shown = counts.owned ? counts.shown : charRow?.is_shown !== false ? 1 : 0
              const usesRare = Boolean(charRow?.uses_rare && charRow?.rare_unlocked_at)

              return (
                <li
                  key={item.kind}
                  className="flex flex-col items-center rounded-2xl bg-(--answer-field) px-2 py-3 text-center"
                >
                  <div className="flex h-16 w-full items-end justify-center rounded-xl bg-garden/60 pb-1">
                    <svg
                      viewBox={VIEW_BOXES[item.kind]}
                      className={`h-13 w-15 overflow-visible ${isUnlocked && shown === 0 ? 'opacity-45' : ''}`}
                      aria-hidden="true"
                    >
                      <Guest kind={item.kind} silhouette={!isUnlocked} rare={usesRare} />
                    </svg>
                  </div>
                  <strong className="mt-1 text-[14.5px] font-bold">
                    {isUnlocked ? item.label : '???'}
                  </strong>
                  <span className="text-[12px] text-ink-soft">Chuỗi {item.days} ngày</span>
                  {isUnlocked && renderRareDots
                    ? renderRareDots(item, charRow)
                    : isUnlocked && RARE_COLORS[item.kind] && (
                        charRow?.rare_unlocked_at ? (
                          <div className="mt-1 flex items-center justify-center gap-1.5">
                            {[false, true].map((isRareChoice) => {
                              const rc = RARE_COLORS[item.kind]
                              const active = Boolean(charRow?.uses_rare) === isRareChoice
                              return (
                                <button
                                  key={String(isRareChoice)}
                                  type="button"
                                  aria-pressed={active}
                                  aria-label={`${item.label}, màu ${isRareChoice ? rc.label : 'thường'}`}
                                  onClick={async () => {
                                    if (!toggleRare) return
                                    setActionError('')
                                    const err = await toggleRare(item.kind, isRareChoice)
                                    if (err) setActionError(err)
                                  }}
                                  className={`flex size-8 items-center justify-center rounded-full border-2 ${
                                    active ? 'border-brand' : 'border-transparent'
                                  }`}
                                >
                                  <span
                                    className="size-5 rounded-full border border-black/15"
                                    style={{ backgroundColor: isRareChoice ? rc.rare : rc.normal }}
                                    aria-hidden="true"
                                  />
                                </button>
                              )
                            })}
                          </div>
                        ) : (
                          <small className="mt-1 text-[11.5px] text-ink-soft">
                            Màu hiếm: chuỗi {RARE_COLORS[item.kind].days} ngày
                          </small>
                        )
                      )}
                  {isUnlocked ? (
                    <>
                      <div className="mt-1.5 flex items-center justify-center gap-0.5">
                        <button
                          type="button"
                          disabled={shown === 0 || busyKind === item.kind}
                          aria-label={`Bớt một ${item.label}`}
                          onClick={() => handleHideOne(item.kind)}
                          className="press-plain size-11 rounded-full border border-line bg-card text-lg font-semibold disabled:opacity-40"
                        >
                          −
                        </button>
                        <span className="min-w-9 text-center text-[13.5px]">
                          <b>{shown}</b>/{owned}
                        </span>
                        <button
                          type="button"
                          disabled={shown >= owned || busyKind === item.kind}
                          aria-label={`Hiện thêm một ${item.label}`}
                          onClick={() => handleShowOne(item.kind)}
                          className="press-plain size-11 rounded-full border border-line bg-card text-lg font-semibold disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                      {counts.sellable.length > 0 && sellAnimal ? (
                        <button
                          type="button"
                          disabled={Boolean(busyKind)}
                          onClick={() => setSellKind(item.kind)}
                          className="mt-0.5 min-h-11 px-1 text-[12.5px] font-semibold underline underline-offset-3 disabled:opacity-40"
                        >
                          Bán 1, +{halfPrice(item.price)} hạt
                        </button>
                      ) : (
                        <small className="mt-1.5 text-[12px] text-ink-soft">Con được tặng</small>
                      )}
                    </>
                  ) : (
                    <span className="mt-2 inline-flex min-h-11 items-center text-[12.5px] font-semibold text-ink-soft">
                      Chưa mở khóa
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
          </>
          )}

          {tab === 'scenery' && (scenerySection ?? (
            <ScenerySection
              characters={characters}
              progress={sceneryProgress}
              wateredCount={wateredCount}
              onToggleScenery={onToggleOne}
              onResetSpots={resetSpots ? async (kinds) => {
                const err = await resetSpots(kinds)
                if (!err) setNotice('Đã đưa mọi cảnh vật về chỗ cũ.')
                return err
              } : null}
              onError={setActionError}
            />
          ))}
        </>
      )}

      <DialogButtons>
        <Link
          to="/cua-hang"
          onClick={onClose}
          className="press-plain inline-flex min-h-11 items-center justify-center rounded-full border-[1.5px] border-line px-5 font-semibold"
        >
          Cửa hàng
        </Link>
        <Button kind="main" autoFocus onClick={onClose}>
          Xong
        </Button>
      </DialogButtons>

      {sellItem && sellTarget && (
        <ConfirmDialog
          title={`Bán 1 ${sellItem.label.toLowerCase()}?`}
          confirmLabel={`Bán, nhận ${halfPrice(sellItem.price)} hạt`}
          cancelLabel="Giữ lại"
          onConfirm={async () => {
            setActionError('')
            setNotice('')
            const res = await sellAnimal(sellTarget.id)
            if (res.errorMessage) return res.errorMessage
            if (typeof res.total === 'number') setSeeds?.(res.total)
            if (res.sold) {
              setNotice(`Đã bán 1 ${sellItem.label.toLowerCase()}, bạn nhận ${res.refund} hạt.`)
            }
          }}
          onClose={() => setSellKind(null)}
        >
          <p className="text-ink-soft">
            Bạn nhận lại {halfPrice(sellItem.price)} hạt, bằng nửa giá mua{sellItem.price % 2 ? ', làm tròn xuống' : ''}.
            Muốn có lại thì phải mua với giá {sellItem.price} hạt.
          </p>
          <div className="mt-3 flex justify-center rounded-[20px] bg-garden py-3">
            <svg viewBox={VIEW_BOXES[sellItem.kind]} className="h-20 w-24 overflow-visible" aria-hidden="true">
              <Guest kind={sellItem.kind} />
            </svg>
          </div>
        </ConfirmDialog>
      )}
    </Dialog>
  )
}
