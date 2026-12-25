// Mục "Loại nhật ký" trong trang Cài đặt: xem, thêm, sửa, xóa loại.
import { useState } from 'react'
import { deleteCategory } from '../lib/categoriesMoods.js'
import Button, { IconButton } from './Button.jsx'
import CategoryDialog from './CategoryDialog.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import Icon from './Icon.jsx'

// "8 bài", "1 bản nháp" hoặc "8 bài và 1 bản nháp"
function describeCount({ done, drafts }) {
  if (drafts === 0) return `${done} bài`
  if (done === 0) return `${drafts} bản nháp`
  return `${done} bài và ${drafts} bản nháp`
}

export default function CategorySettings({ categories, onReload }) {
  const [editing, setEditing] = useState(null) // null: đóng, {}: thêm mới, còn lại: loại đang sửa
  const [deleting, setDeleting] = useState(null)

  // Đếm lại số bài ngay trước khi hỏi, phòng khi vừa viết thêm ở máy khác.
  async function askToDelete(category) {
    const lists = await onReload()
    setDeleting(lists?.categories.find((item) => item.id === category.id) ?? category)
  }

  async function handleDelete() {
    const message = await deleteCategory(deleting.id)
    if (message) return message
    setDeleting(null)
    onReload()
  }

  return (
    <section className="rounded-3xl bg-card px-5 py-5 md:px-6.5 md:py-6">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[17px] font-semibold">Loại nhật ký</h2>
        <Button onClick={() => setEditing({})}>
          <Icon name="plus" size={18} />
          Thêm loại
        </Button>
      </div>
      <ul>
        {categories.map((category) => (
          <li key={category.id} className="flex min-h-13.5 items-center gap-3 border-t border-line">
            <span className="size-4.5 shrink-0 rounded-full" style={{ background: category.color }} />
            <span className="min-w-0 flex-1 font-medium wrap-anywhere">
              {category.name} <span className="font-normal text-ink-soft">{describeCount(category)}</span>
            </span>
            {category.is_default ? (
              <span className="text-[13px] text-ink-soft">Mặc định</span>
            ) : (
              <>
                <IconButton
                  label={`Sửa loại ${category.name}`}
                  onClick={() => setEditing(category)}
                  className="hover:bg-selected"
                >
                  <Icon name="edit" />
                </IconButton>
                <IconButton
                  label={`Xóa loại ${category.name}`}
                  onClick={() => askToDelete(category)}
                  className="text-error hover:bg-selected"
                >
                  <Icon name="trash" />
                </IconButton>
              </>
            )}
          </li>
        ))}
      </ul>

      {editing && (
        <CategoryDialog
          category={editing.id ? editing : undefined}
          onSaved={() => {
            setEditing(null)
            onReload()
          }}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={`Xóa loại “${deleting.name}”?`}
          confirmLabel="Xóa loại"
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        >
          {deleting.done + deleting.drafts > 0
            ? `${describeCount(deleting)} thuộc loại này không bị xóa mà chuyển về loại Cá nhân.`
            : 'Chưa có bài nào thuộc loại này.'}
        </ConfirmDialog>
      )}
    </section>
  )
}
