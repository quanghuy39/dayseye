// Hộp "Nhân vật của tôi": công tắc tổng "Hiện nhân vật" và 5 thẻ nhân vật theo mốc 3, 7, 14, 30, 60.
// Nhân vật chưa mở khóa chỉ hiện hình dáng xám, tên "???" và không lộ tên thật ở bất kỳ thuộc tính nào.
import { useState } from 'react'
import { CHARACTERS } from '../lib/characters.js'
import Button from './Button.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import ErrorText from './ErrorText.jsx'
import Guest from './Guest.jsx'
import LoadError from './LoadError.jsx'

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
  status,
  error,
  onRetry,
  showCharacters,
  onToggleAll,
  onToggleOne,
  onClose,
}) {
  const [actionError, setActionError] = useState('')
  const [savingAll, setSavingAll] = useState(false)
  const [savingKind, setSavingKind] = useState('')

  const byKind = new Map((characters ?? []).map((row) => [row.kind, row]))

  async function handleToggleAll(next) {
    setActionError('')
    setSavingAll(true)
    const err = await onToggleAll(next)
    setSavingAll(false)
    if (err) setActionError(err)
  }

  async function handleToggleOne(kind, next) {
    setActionError('')
    setSavingKind(kind)
    const err = await onToggleOne(kind, next)
    setSavingKind('')
    if (err) setActionError(err)
  }

  return (
    <Dialog
      title="Nhân vật của tôi"
      width="max-w-3xl"
      onClose={onClose}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">Con nào đã mở khóa là của bạn, đứt chuỗi cũng không mất.</p>
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-semibold">
          <span>Hiện nhân vật</span>
          <Switch
            checked={showCharacters}
            onChange={handleToggleAll}
            disabled={savingAll}
            label="Hiện nhân vật"
          />
        </label>
      </div>

      {actionError && <ErrorText>{actionError}</ErrorText>}

      {status === 'error' ? (
        <LoadError message={error || 'Chưa tải được danh sách nhân vật.'} onRetry={onRetry} compact />
      ) : status !== 'ready' ? (
        <p className="py-6 text-center text-ink-soft">Đang tải nhân vật…</p>
      ) : (
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
          {CHARACTERS.map((item) => {
            const row = byKind.get(item.kind)
            const isUnlocked = Boolean(row)
            const isShown = row?.is_shown !== false

            return (
              <li
                key={item.kind}
                className="flex flex-col items-center rounded-2xl bg-(--answer-field) px-2.5 py-3 text-center"
              >
                <div className="flex h-16 items-end justify-center">
                  <svg
                    viewBox={VIEW_BOXES[item.kind]}
                    className={`h-14 w-16 overflow-visible ${isUnlocked && !isShown ? 'opacity-45' : ''}`}
                    aria-hidden="true"
                  >
                    <Guest kind={item.kind} silhouette={!isUnlocked} />
                  </svg>
                </div>
                <strong className="mt-1.5 text-[15px] font-bold">
                  {isUnlocked ? item.label : '???'}
                </strong>
                <span className="text-[12.5px] text-ink-soft">Chuỗi {item.days} ngày</span>
                {isUnlocked ? (
                  <div className="mt-1.5">
                    <Switch
                      checked={isShown}
                      disabled={savingKind === item.kind}
                      onChange={(next) => handleToggleOne(item.kind, next)}
                      label={`Hiện ${item.label}`}
                    />
                  </div>
                ) : (
                  <span className="mt-2 inline-flex min-h-11 items-center text-[13px] font-semibold">
                    Chưa mở khóa
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <DialogButtons>
        <Button kind="main" autoFocus onClick={onClose}>
          Xong
        </Button>
      </DialogButtons>
    </Dialog>
  )
}
