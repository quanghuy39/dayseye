// Hai hộp thoại báo đã lưu xong: hoa vừa nở (viết bài) và vừa mọc cây lá (trả lời câu hỏi), có chuỗi ngày.
import { useEffect, useState } from 'react'
import { formatShortDay, isOnTime } from '../lib/dates.js'
import { getWrittenDays } from '../lib/entries.js'
import { getStreak } from '../lib/garden.js'
import Button, { LinkButton } from './Button.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import Flower, { Bud, Leaf } from './Flower.jsx'

const STEM = 'var(--plant-stem)'

// Hiện ở lần hoàn thành đầu tiên. mood trống nghĩa là bài không chọn cảm xúc.
export function BloomDialog({ day, publishedAt, mood, onClose }) {
  const date = formatShortDay(day)
  const onTime = isOnTime(publishedAt, day)
  let title, message, plant
  if (!mood) {
    title = `Ngày ${date} có thêm một cây lá xanh`
    message = `Chọn cảm xúc cho bài thì cây sẽ ${onTime ? 'nở hoa' : 'thành nụ hoa'}.`
    plant = <Leaf stem={STEM} />
  } else if (onTime) {
    title = `Bông hoa ngày ${date} đã nở`
    message = `Bạn chọn cảm xúc ${mood.name}.`
    plant = <Flower {...mood} stem={STEM} />
  } else {
    title = `Ngày ${date} có thêm một nụ hoa`
    message = `Bạn chọn cảm xúc ${mood.name}. Bài viết bù thì mọc nụ hoa.`
    plant = <Bud color={mood.color} stem={STEM} />
  }

  // replaceAddress: rời trang viết thì nút quay lại không mở lại trang viết nữa.
  return <PlantDialog {...{ title, message, plant, day, onTime, onClose }} replaceAddress />
}

// Hiện khi trả lời câu hỏi lần đầu mà ngày đó chưa có bài nhật ký.
export function LeafDialog({ day, answeredAt, onClose }) {
  const onTime = isOnTime(answeredAt, day)
  return (
    <PlantDialog
      title={`Ngày ${formatShortDay(day)} có thêm một cây lá xanh`}
      message={`Viết nhật ký và chọn cảm xúc, cây sẽ ${onTime ? 'nở hoa' : 'thành nụ hoa'}.`}
      plant={<Leaf stem={STEM} />}
      day={day}
      onTime={onTime}
      onClose={onClose}
    />
  )
}

function PlantDialog({ title, message, plant, day, onTime, onClose, replaceAddress }) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p className="text-ink-soft">{message}</p>
      <div className="flex justify-center overflow-hidden rounded-[20px] bg-garden pt-3">
        <svg width="110" height="145" viewBox="-39 -98 78 103" aria-hidden="true">
          <g className="sway">{plant}</g>
        </svg>
      </div>
      {onTime ? <StreakLine day={day} /> : <p>Viết bù hoặc trả lời bù không cộng vào chuỗi ngày.</p>}
      <DialogButtons>
        <LinkButton to={`/lich?thang=${day.slice(0, 7)}`} replace={replaceAddress}>
          Xem khu vườn
        </LinkButton>
        <Button kind="main" autoFocus onClick={onClose}>
          Xong
        </Button>
      </DialogButtons>
    </Dialog>
  )
}

// Bài đã lưu xong trước khi hộp này hiện. Tải chuỗi bị lỗi thì chỉ thiếu dòng này, hộp vẫn dùng được.
function StreakLine({ day }) {
  const [streak, setStreak] = useState(null) // null: đang tải
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let ignore = false
    getWrittenDays().then(
      // Đúng ngày nên day chính là hôm nay.
      ({ on_time: days }) => !ignore && setStreak(getStreak(days, day)),
      () => !ignore && setFailed(true),
    )
    return () => {
      ignore = true
    }
  }, [day])

  if (failed) return null
  if (streak === null) return <p className="flex h-12 items-center text-ink-soft">Đang đếm chuỗi ngày…</p>
  return (
    <p className="h-12 font-semibold">
      <strong className="text-[34px] leading-12">{streak}</strong> ngày liên tiếp
    </p>
  )
}
