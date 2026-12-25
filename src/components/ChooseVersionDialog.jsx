// Hộp hỏi giữ bản nào khi cùng một chỗ có hai bản khác nhau. Cho xem vài dòng đầu của cả hai bản.
// mine và saved có dạng { title, content }.
import Button from './Button.jsx'
import Dialog from './Dialog.jsx'
import { Preview } from './WriteDialogs.jsx'

export default function ChooseVersionDialog({ title, mine, saved, onKeepMine, onUseSaved, onClose }) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p className="text-ink-soft">Có thể bạn vừa viết ở máy hoặc cửa sổ khác. Bản không được chọn sẽ mất hẳn.</p>
      <div>
        <h3 className="mb-1.5 text-sm font-semibold">Bản trên máy này</h3>
        <Preview title={mine.title} text={mine.content} />
        <Button onClick={onKeepMine} className="mt-2.5 w-full">
          Dùng bản trên máy này
        </Button>
      </div>
      <div>
        <h3 className="mb-1.5 text-sm font-semibold">Bản đã lưu</h3>
        <Preview title={saved.title} text={saved.content} />
        <Button onClick={onUseSaved} className="mt-2.5 w-full">
          Dùng bản đã lưu
        </Button>
      </div>
    </Dialog>
  )
}
