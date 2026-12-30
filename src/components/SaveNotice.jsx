// Dải thông báo nhỏ ở trang viết khi bài chưa lưu được. Không che trang, vẫn gõ tiếp được.
import Button from './Button.jsx'

export default function SaveNotice({ state, onRetry, onChoose, onSaveAsNew, onDiscard }) {
  const { kind, isNetwork, copyKept, message, inTrash } = state
  let text = ''
  let buttons = null

  if (kind === 'error') {
    if (/Web vừa có bản mới/i.test(message ?? '')) {
      text = 'Web vừa có bản mới, hãy tải lại trang. Chữ bạn vừa gõ vẫn giữ trên máy này.'
      buttons = (
        <Button kind="main" onClick={() => window.location.reload()}>
          Tải lại trang
        </Button>
      )
    } else {
      text = isNetwork ? 'Mất kết nối mạng. ' : `Chưa lưu được. ${message} `
      text += copyKept
        ? 'Bài đang được giữ tạm trên máy này và sẽ tự lưu lại.'
        : 'Trình duyệt không cho giữ tạm, đừng đóng trang này.'
      buttons = <Button onClick={onRetry}>Thử lưu lại</Button>
    }
  } else if (kind === 'blank') {
    text = 'Chưa lưu. Bài đã hoàn thành phải có tiêu đề hoặc nội dung. Muốn bỏ bài này thì dùng nút xóa ở trang đọc bài.'
  } else if (kind === 'conflict') {
    text = 'Chưa lưu. Bài này đã được sửa ở nơi khác.'
    buttons = <Button onClick={onChoose}>Chọn bản giữ lại</Button>
  } else if (kind === 'gone') {
    text = inTrash
      ? 'Chưa lưu. Bài này đã bị xóa ở nơi khác và đang ở “Đã xóa gần đây”. Phần chữ bạn đang thấy vẫn được giữ tạm trên máy này.'
      : 'Chưa lưu. Bài này đã bị xóa hẳn ở nơi khác, phần chữ chỉ còn trên máy này.'
    buttons = (
      <>
        <Button onClick={onDiscard}>Bỏ</Button>
        <Button onClick={onSaveAsNew}>Lưu thành bài mới</Button>
      </>
    )
  }
  if (!text) return null
  return <Notice text={text}>{buttons}</Notice>
}

// Khung của dải thông báo, dùng chung với nháp câu trả lời và thư. children là các nút.
export function Notice({ text, children, className = 'mx-4.5 mt-3 md:mx-7' }) {
  return (
    <div
      role="alert"
      className={`flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-highlight px-4 py-2.5 text-sm font-medium text-on-brand ${className}`}
    >
      <p className="min-w-50 flex-1">{text}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}
