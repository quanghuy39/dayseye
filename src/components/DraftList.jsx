// Danh sách bản nháp trên một trang sổ, gồm cả bài mới chỉ có bản tạm trên máy này.
import { useState } from 'react'
import { Link } from 'react-router'
import { formatShortDay, formatTime, toDay } from '../lib/dates.js'
import { moveToTrash } from '../lib/trash.js'
import { IconButton } from './Button.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import { DayNumber } from './EntryList.jsx'
import Icon from './Icon.jsx'
import Notebook from './Notebook.jsx'

export default function DraftList({ drafts, userId, onChanged }) {
  const [deleting, setDeleting] = useState(null)

  async function handleDelete() {
    const message = await moveToTrash(userId, deleting)
    if (message) return message
    setDeleting(null)
    onChanged()
  }

  return (
    <>
      <Notebook>
        <ul>
          {drafts.map((draft) => {
            const savedAt = new Date(draft.savedAt)
            return (
              <li key={draft.id ?? draft.draftKey} className="flex items-center border-line not-first:border-t">
                <Link
                  to={draft.id ? `/nhat-ky/${draft.id}/sua` : `/nhat-ky/viet?tam=${draft.draftKey}`}
                  className="flex min-h-23.5 min-w-0 flex-1 items-center gap-3 py-3 md:gap-5.5"
                >
                  <DayNumber day={draft.day} />
                  <span className="min-w-0 flex-1">
                    <strong className="block truncate font-semibold md:text-[17px]">
                      {draft.title.trim() || 'Không có tiêu đề'}
                    </strong>
                    <span className="block truncate text-sm text-ink-soft">{draft.text}</span>
                    <span className="block text-[13px] text-ink-soft">
                      Viết dở lúc {formatTime(savedAt)} ngày {formatShortDay(toDay(savedAt))}
                      {!draft.id && ', mới chỉ có trên máy này'}
                    </span>
                  </span>
                </Link>
                <IconButton label="Xóa bản nháp" onClick={() => setDeleting(draft)} className="text-error">
                  <Icon name="trash" />
                </IconButton>
              </li>
            )
          })}
        </ul>
      </Notebook>
      {deleting && (
        <ConfirmDialog
          title={`Xóa bản nháp “${deleting.title.trim() || 'Không có tiêu đề'}”?`}
          confirmLabel="Xóa bản nháp"
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        >
          Bản nháp sẽ được giữ 30 ngày trong “Đã xóa gần đây”, rồi mới xóa hẳn.
        </ConfirmDialog>
      )}
    </>
  )
}
