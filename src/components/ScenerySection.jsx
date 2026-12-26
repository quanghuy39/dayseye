// Phần "Cảnh vật" (8 món) bên trong hộp "Khu vườn của tôi" (mục 2.20).
// Món ẩn chưa mở: chỉ hiện hình xám, "???", "Điều kiện bí mật".
// TUYỆT ĐỐI KHÔNG đặt tên thật, điều kiện hay số tiến độ trong text, aria-label, title hoặc data-*.
import { useState } from 'react'
import { getSceneryProgressValue, SCENERY_LIST } from '../lib/scenery.js'
import SceneryArt, { SCENERY_VIEW_BOXES } from './SceneryArt.jsx'

function ScenerySwitch({ checked, onChange, label, disabled }) {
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

export default function ScenerySection({
  characters,
  progress,
  wateredCount = 0,
  onToggleScenery,
  onResetSpots,
  onError,
}) {
  const [busyKind, setBusyKind] = useState('')
  const [resetting, setResetting] = useState(false)
  const byKind = new Map((characters ?? []).map((row) => [row.kind, row]))
  const unlockedKinds = SCENERY_LIST.filter((item) => byKind.has(item.kind)).map((item) => item.kind)
  const hasMovedAny = unlockedKinds.some((kind) => byKind.get(kind)?.spot !== null && byKind.get(kind)?.spot !== undefined)

  async function handleToggle(kind, next) {
    setBusyKind(kind)
    const err = await onToggleScenery(kind, next)
    setBusyKind('')
    if (err) onError?.(err)
  }

  async function handleResetSpots() {
    if (!onResetSpots || resetting || unlockedKinds.length === 0) return
    setResetting(true)
    const err = await onResetSpots(unlockedKinds)
    setResetting(false)
    if (err) onError?.(err)
  }

  return (
    <div className="mt-1">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-soft">
          Mở bằng những việc bạn làm, không bán. Kéo cảnh vật ngoài khu vườn để đổi chỗ.
        </p>
        {onResetSpots && unlockedKinds.length > 0 && (
          <button
            type="button"
            disabled={resetting || !hasMovedAny}
            onClick={handleResetSpots}
            className="press-plain min-h-10 rounded-full border border-line bg-card px-3.5 text-xs font-semibold disabled:opacity-45"
          >
            {resetting ? 'Đang đặt lại…' : 'Đưa mọi cảnh vật về chỗ cũ'}
          </button>
        )}
      </div>
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {SCENERY_LIST.map((item) => {
          const row = byKind.get(item.kind)
          const isUnlocked = Boolean(row)
          const isShown = row?.is_shown !== false

          if (!isUnlocked) {
            // Món ẩn chưa mở: tuyệt đối không lộ tên, điều kiện, tiến độ trong DOM/thuộc tính.
            if (item.hidden) {
              return (
                <li
                  key={item.kind}
                  className="flex flex-col items-center rounded-2xl bg-(--answer-field) px-2 py-3 text-center"
                >
                  <div className="flex h-15 items-end justify-center brightness-0 opacity-30">
                    <svg viewBox={SCENERY_VIEW_BOXES[item.kind]} className="h-13 w-15 overflow-visible" aria-hidden="true">
                      <SceneryArt kind={item.kind} />
                    </svg>
                  </div>
                  <strong className="mt-1 text-[14px] font-bold">???</strong>
                  <span className="mt-0.5 text-[12px] text-ink-soft">Điều kiện bí mật</span>
                </li>
              )
            }

            const current = Math.min(
              item.max,
              getSceneryProgressValue(item, { wateredDays: wateredCount, progress }),
            )
            const percent = Math.round((current / item.max) * 100)
            return (
              <li
                key={item.kind}
                className="flex flex-col items-center rounded-2xl bg-(--answer-field) px-2 py-3 text-center"
              >
                <div className="flex h-15 items-end justify-center brightness-0 opacity-30">
                  <svg viewBox={SCENERY_VIEW_BOXES[item.kind]} className="h-13 w-15 overflow-visible" aria-hidden="true">
                    <SceneryArt kind={item.kind} />
                  </svg>
                </div>
                <strong className="mt-1 text-[14px] font-bold">???</strong>
                <span className="mt-0.5 text-[11.5px] leading-snug text-ink-soft">{item.condition}</span>
                <span className="mt-1.5 h-1.5 w-full max-w-28 overflow-hidden rounded-full bg-line" aria-hidden="true">
                  <span className="block h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
                </span>
                <small className="mt-0.5 text-[11.5px] text-ink-soft">
                  {current}/{item.max}
                </small>
              </li>
            )
          }

          return (
            <li
              key={item.kind}
              className="flex flex-col items-center rounded-2xl bg-(--answer-field) px-2 py-3 text-center"
            >
              <div className={`flex h-15 items-end justify-center ${!isShown ? 'opacity-45' : ''}`}>
                <svg viewBox={SCENERY_VIEW_BOXES[item.kind]} className="h-13 w-15 overflow-visible" aria-hidden="true">
                  <SceneryArt kind={item.kind} lit={item.kind === 'lantern'} />
                </svg>
              </div>
              <strong className="mt-1 text-[14px] font-bold">{item.label}</strong>
              <span className="mt-0.5 text-[11.5px] leading-snug text-ink-soft">{item.condition}</span>
              {item.hidden && (
                <small className="mt-1 rounded-full bg-brand/25 px-2 py-0.5 text-[11px] font-semibold text-ink">
                  Bí mật đã tìm ra
                </small>
              )}
              <div className="mt-1">
                <ScenerySwitch
                  checked={isShown}
                  disabled={busyKind === item.kind}
                  label={`Hiện ${item.label}`}
                  onChange={(next) => handleToggle(item.kind, next)}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
