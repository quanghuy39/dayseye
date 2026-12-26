// Hộp báo khi vừa mở khóa một hoặc nhiều cảnh vật mới (mục 2.20).
// Món ẩn có thêm dòng "Bạn vừa tìm ra một điều kiện bí mật: ...".
import { SCENERY_BY_KIND } from '../lib/scenery.js'
import { useSeeds } from '../lib/SeedsContext.jsx'
import Button from './Button.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import SceneryArt, { SCENERY_VIEW_BOXES } from './SceneryArt.jsx'
import SeedIcon from './SeedIcon.jsx'

function lowerFirst(text) {
  return text ? text[0].toLowerCase() + text.slice(1) : ''
}

export default function SceneryUnlockDialog({ kinds = [], onClose, onOpenMine }) {
  const { seeds } = useSeeds() ?? {}
  const items = kinds.map((kind) => SCENERY_BY_KIND[kind]).filter(Boolean)
  if (items.length === 0) return null

  const first = items[0]
  const totalReward = items.length * 10
  const title =
    items.length === 1
      ? `Khu vườn có thêm ${first.storyName}`
      : `Khu vườn có thêm ${items.map((x) => x.storyName).join(', ')}`

  return (
    <Dialog title={title} width="max-w-md" onClose={onClose}>
      <div className="flex flex-col items-center gap-3 text-center">
        {items.map((item) => (
          <p key={item.kind} className="text-sm text-ink-soft">
            {item.hidden
              ? `Bạn vừa tìm ra một điều kiện bí mật: ${lowerFirst(item.condition)}.`
              : `${item.condition}.`}
          </p>
        ))}

        <div className="flex w-full items-center justify-center gap-4 rounded-[20px] bg-(--bg-grass-deep,#4c6122) px-4 py-4">
          {items.slice(0, 3).map((item) => (
            <svg
              key={item.kind}
              viewBox={SCENERY_VIEW_BOXES[item.kind]}
              className="h-24 w-24 overflow-visible"
              aria-hidden="true"
            >
              <SceneryArt kind={item.kind} lit={item.kind === 'lantern'} />
            </svg>
          ))}
        </div>

        <div className="flex w-full items-center gap-3.5 rounded-2xl bg-[#ffd069] px-4 py-3 text-left font-semibold text-[#23211d]">
          <span className="inline-flex items-center gap-1.5 text-2xl font-bold">
            <SeedIcon size={20} />+{totalReward}
          </span>
          <span className="leading-snug">
            Cảnh vật mới
            {typeof seeds === 'number' && (
              <small className="block text-[13px] font-normal">Bạn có {seeds} hạt giống</small>
            )}
          </span>
        </div>
      </div>

      <DialogButtons>
        {onOpenMine && (
          <Button onClick={onOpenMine}>Khu vườn của tôi</Button>
        )}
        <Button kind="main" autoFocus onClick={onClose}>
          Xong
        </Button>
      </DialogButtons>
    </Dialog>
  )
}
