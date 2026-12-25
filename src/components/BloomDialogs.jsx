// Hai hộp thoại báo đã lưu xong: hoa vừa nở (viết bài) và vừa mọc cây lá (trả lời câu hỏi), có chuỗi ngày
// và khách vừa ghé vườn, nếu có.
import { useEffect, useState } from 'react'
import { formatShortDay, isOnTime } from '../lib/dates.js'
import { getMonthEntries, getWrittenDays } from '../lib/entries.js'
import { getMonthDays, getStreak } from '../lib/garden.js'
import { findNewGuest, PERCHES } from '../lib/guests.js'
import { getMonthAnswers } from '../lib/questions.js'
import Button, { LinkButton } from './Button.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import Flower, { Bud, Leaf } from './Flower.jsx'
import Guest, { GUEST_NAMES } from './Guest.jsx'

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
  const { streak, newGuest, failed } = useSavedDay(day, onTime)
  // Có khách mới thì sang trang chủ, vì khách chỉ sống trong khu vườn ở đó.
  const garden = newGuest ? { to: '/', state: { newGuest } } : { to: `/lich?thang=${day.slice(0, 7)}` }

  return (
    <Dialog title={title} onClose={onClose}>
      <p className="text-ink-soft">{message}</p>
      <div className="flex justify-center overflow-hidden rounded-[20px] bg-garden pt-3">
        <svg
          width="110"
          height="145"
          viewBox="-39 -98 78 103"
          className={newGuest ? 'mt-5 overflow-visible' : ''}
          aria-hidden="true"
        >
          <g className="sway">{plant}</g>
          {newGuest && <ArrivingGuest kind={newGuest} plantState={plant.type === Leaf ? 'leaf' : 'flower'} />}
        </svg>
      </div>
      {!onTime && <p>Viết bù hoặc trả lời bù không cộng vào chuỗi ngày.</p>}
      {onTime && !failed && <StreakLine streak={streak} />}
      {newGuest && (
        <p className="rounded-2xl bg-highlight px-4 py-3 font-semibold text-on-brand">
          Có một {GUEST_NAMES[newGuest]} vừa ghé vườn bạn.
        </p>
      )}
      <DialogButtons>
        <LinkButton {...garden} replace={replaceAddress}>
          Xem khu vườn
        </LinkButton>
        <Button kind="main" autoFocus onClick={onClose}>
          Xong
        </Button>
      </DialogButtons>
    </Dialog>
  )
}

// Chim đứng trên đất cạnh gốc cây, bướm và ong đậu trên cây như trong khu vườn.
function ArrivingGuest({ kind, plantState }) {
  const { x, y } = kind === 'bird' ? { x: 40, y: -3 } : PERCHES[plantState]
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={`guest-arrive guest-${kind}`}>
        <Guest kind={kind} />
      </g>
    </g>
  )
}

// Tính chuỗi ngày và khách vừa tới. Bài đã lưu xong trước khi hộp này hiện, nên tải bị lỗi (failed)
// thì chỉ thiếu hai dòng đó, hộp vẫn dùng được. streak là null khi đang tải.
function useSavedDay(day, onTime) {
  const [result, setResult] = useState({ streak: null, newGuest: null, failed: false })

  useEffect(() => {
    if (!onTime) return
    let ignore = false
    const month = day.slice(0, 7) // đúng ngày nên day chính là hôm nay
    Promise.all([getWrittenDays(), getMonthEntries(month), getMonthAnswers(month)]).then(
      ([{ on_time: onTimeDays }, entries, answers]) => {
        if (ignore) return
        const today = getMonthDays(month, day, entries, answers).find((item) => item.day === day)
        const times = today.entries.map((entry) => entry.published_at)
        if (today.answer) times.push(today.answer.answered_at)
        const onTimeCount = times.filter((time) => isOnTime(time, day)).length
        setResult({
          streak: getStreak(onTimeDays, day),
          newGuest: findNewGuest({ onTimeDays, today: day, onTimeCount }),
          failed: false,
        })
      },
      () => !ignore && setResult({ streak: null, newGuest: null, failed: true }),
    )
    return () => {
      ignore = true
    }
  }, [day, onTime])

  return result
}

function StreakLine({ streak }) {
  if (streak === null) return <p className="flex h-12 items-center text-ink-soft">Đang đếm chuỗi ngày…</p>
  return (
    <p className="h-12 font-semibold">
      <strong className="text-[34px] leading-12">{streak}</strong> ngày liên tiếp
    </p>
  )
}
