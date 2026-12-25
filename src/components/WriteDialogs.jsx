// Các hộp thoại khi viết: còn bản nháp, bài bị sửa ở máy khác, vừa hoàn thành bài, vừa trả lời câu hỏi.
import { useState } from 'react'
import { formatShortDay, formatTime, isOnTime, toDay } from '../lib/dates.js'
import Button from './Button.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import ErrorText from './ErrorText.jsx'
import Flower, { Bud, Leaf } from './Flower.jsx'

// Vài dòng đầu của bài, để người dùng nhận ra bài nào.
export function Preview({ title, text }) {
  return (
    <div className="max-h-40 overflow-hidden rounded-[18px] bg-page px-4.5 py-4 wrap-anywhere">
      {title && <p className="line-clamp-2 font-semibold">{title}</p>}
      <p className="line-clamp-3">{text || (title ? '' : 'Bản nháp chưa có chữ')}</p>
    </div>
  )
}

// draft: { savedAt, title, text }. onDiscard trả về câu báo lỗi nếu xóa không được.
export function DraftDialog({ draft, onContinue, onStartNew, onDiscard }) {
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState('')
  const [working, setWorking] = useState(false)
  const savedAt = new Date(draft.savedAt)

  async function handleDiscard() {
    setWorking(true)
    setError((await onDiscard()) ?? '')
    setWorking(false)
  }

  if (confirming) {
    // key khác nhau để React tạo hộp mới, con trỏ bàn phím vào đúng hộp này.
    return (
      <Dialog key="confirm" title="Bỏ bản nháp này?" onClose={() => setConfirming(false)}>
        <Preview {...draft} />
        <p className="text-ink-soft">Bản nháp sẽ được giữ 30 ngày trong “Đã xóa gần đây”, rồi mới xóa hẳn.</p>
        <ErrorText>{error}</ErrorText>
        <DialogButtons>
          <Button onClick={() => setConfirming(false)}>Giữ lại</Button>
          <Button kind="danger" onClick={handleDiscard} disabled={working}>
            Bỏ bản nháp
          </Button>
        </DialogButtons>
      </Dialog>
    )
  }

  // Bấm Esc thì như "Viết bài mới", vì cách này không làm mất gì.
  return (
    <Dialog key="ask" title="Bạn còn một bản nháp" onClose={onStartNew}>
      <p className="text-ink-soft">
        Viết dở lúc {formatTime(savedAt)} ngày {formatShortDay(toDay(savedAt))}
      </p>
      <Preview {...draft} />
      <div className="mt-2 flex flex-col gap-2.5 md:flex-row-reverse md:flex-wrap">
        <Button kind="main" autoFocus onClick={onContinue} className="md:px-4.5">
          Viết tiếp
        </Button>
        <Button onClick={onStartNew} className="md:px-4.5">Viết bài mới</Button>
        <Button onClick={() => setConfirming(true)} className="md:px-4.5">Bỏ bản nháp</Button>
      </div>
    </Dialog>
  )
}

export function ConflictDialog({ onKeepMine, onUseSaved, onClose }) {
  return (
    <Dialog title="Bài này đã được sửa ở nơi khác" onClose={onClose}>
      <p className="text-ink-soft">
        Bản đang có trên máy này khác với bản đã lưu, có thể do bạn vừa sửa bài ở máy khác.
      </p>
      <p className="text-ink-soft">
        Nếu dùng bản trên máy này, bản đã lưu được cất vào “Bản cũ”. Nếu dùng bản đã lưu, phần chữ chưa lưu trên máy này
        sẽ mất.
      </p>
      <div className="mt-2 flex flex-col gap-2.5">
        <Button onClick={onKeepMine}>Dùng bản trên máy này</Button>
        <Button onClick={onUseSaved}>Dùng bản đã lưu</Button>
      </div>
    </Dialog>
  )
}

// Hiện ở lần hoàn thành đầu tiên. mood trống nghĩa là bài không chọn cảm xúc.
export function BloomDialog({ day, publishedAt, mood, onClose }) {
  const date = formatShortDay(day)
  const stem = '#2c3d12'
  let title, message, plant
  if (!mood) {
    title = `Ngày ${date} có thêm một cây lá xanh`
    message = 'Chọn cảm xúc cho bài thì cây sẽ nở hoa.'
    plant = <Leaf stem={stem} />
  } else if (isOnTime(publishedAt, day)) {
    title = `Bông hoa ngày ${date} đã nở`
    message = `Bạn chọn cảm xúc ${mood.name}.`
    plant = <Flower {...mood} stem={stem} />
  } else {
    title = `Ngày ${date} có thêm một nụ hoa`
    message = `Bạn chọn cảm xúc ${mood.name}. Bài viết bù thì mọc nụ hoa.`
    plant = <Bud color={mood.color} stem={stem} />
  }

  return <PlantDialog title={title} message={message} plant={plant} onClose={onClose} />
}

// Hiện khi trả lời câu hỏi lần đầu mà ngày đó chưa có bài nhật ký.
export function LeafDialog({ day, onClose }) {
  return (
    <PlantDialog
      title={`Ngày ${formatShortDay(day)} có thêm một cây lá xanh`}
      message="Viết nhật ký và chọn cảm xúc, cây sẽ nở hoa."
      plant={<Leaf stem="#2c3d12" />}
      onClose={onClose}
    />
  )
}

function PlantDialog({ title, message, plant, onClose }) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p className="text-ink-soft">{message}</p>
      <div className="flex justify-center overflow-hidden rounded-[20px] bg-garden pt-3">
        <svg width="110" height="145" viewBox="-39 -98 78 103" aria-hidden="true">
          <g className="sway">{plant}</g>
        </svg>
      </div>
      <DialogButtons>
        <Button kind="main" onClick={onClose}>
          Xong
        </Button>
      </DialogButtons>
    </Dialog>
  )
}
