// Dải thông báo nhỏ của các ô viết có nháp (câu trả lời, thư, phản hồi), kèm hộp chọn bản khi nháp bị sửa ở nơi khác.
// onUseSaved: hiện chữ của bản đã lưu. onDiscard: bỏ phần chữ của nháp không còn trên Supabase.
import { useEffect, useState } from 'react'
import { formatTime } from '../lib/dates.js'
import Button from './Button.jsx'
import ChooseVersionDialog from './ChooseVersionDialog.jsx'
import { Notice } from './SaveNotice.jsx'

export function getDraftStatus({ kind, at }) {
  if (kind === 'saving') return 'Đang lưu nháp…'
  if (kind === 'saved') return `Đã tự lưu nháp lúc ${formatTime(at)}`
  if (kind === 'idle') return ''
  return 'Chưa lưu được nháp'
}

export default function DraftNotice({ state, saver, showMood = false, onUseSaved, onDiscard }) {
  const { kind, isNetwork, copyKept, message, mine, saved } = state
  const [choosing, setChoosing] = useState(false)
  useEffect(() => setChoosing(state.kind === 'conflict'), [state])

  let text = ''
  let buttons = null
  if (kind === 'error') {
    text = isNetwork ? 'Mất kết nối mạng. ' : `Chưa lưu được nháp. ${message} `
    text += copyKept
      ? 'Chữ đang được giữ tạm trên máy này và sẽ tự lưu lại.'
      : 'Trình duyệt không cho giữ tạm, đừng đóng trang này.'
    buttons = <Button onClick={saver.saveNow}>Thử lưu lại</Button>
  } else if (kind === 'conflict') {
    text = 'Chưa lưu. Nháp này đã được sửa ở nơi khác.'
    buttons = <Button onClick={() => setChoosing(true)}>Chọn bản giữ lại</Button>
  } else if (kind === 'gone') {
    text =
      'Chưa lưu. Nháp này đã được dùng hoặc bỏ ở máy hay cửa sổ khác. Phần chữ bạn đang thấy chỉ còn trên máy này.'
    buttons = (
      <>
        <Button onClick={onDiscard}>Bỏ</Button>
        <Button onClick={saver.saveAsNew}>Giữ lại thành nháp mới</Button>
      </>
    )
  }
  if (!text) return null

  return (
    <>
      <Notice text={text} className="">
        {buttons}
      </Notice>
      {choosing && kind === 'conflict' && (
        <ChooseVersionDialog
          title="Nháp này đã được sửa ở nơi khác"
          mine={mine}
          saved={saved}
          showMood={showMood}
          onKeepMine={() => {
            setChoosing(false)
            saver.keepMine()
          }}
          onUseSaved={onUseSaved}
          onClose={() => setChoosing(false)}
        />
      )}
    </>
  )
}
