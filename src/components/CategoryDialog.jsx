// Hộp thoại thêm hoặc sửa một loại nhật ký. category trống thì là thêm mới.
import { useState } from 'react'
import { saveCategory } from '../lib/categoriesMoods.js'
import { CATEGORY_COLORS } from '../lib/options.js'
import Button from './Button.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import ErrorText from './ErrorText.jsx'
import TextField from './TextField.jsx'

export default function CategoryDialog({ category, onSaved, onClose }) {
  const [name, setName] = useState(category?.name ?? '')
  const [color, setColor] = useState(category?.color ?? CATEGORY_COLORS[0].value)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    const keepName = Boolean(category?._lockedName && name === category.name)
    const result = await saveCategory({ id: category?.id, name, color, keepName })
    setSaving(false)
    if (result.error) setError(result.error)
    else onSaved(result.id)
  }

  return (
    <Dialog title={category ? 'Sửa loại nhật ký' : 'Thêm loại nhật ký'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
        <TextField
          label="Tên loại"
          maxLength={50}
          autoComplete="off"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Màu</legend>
          <div className="flex flex-wrap gap-3">
            {CATEGORY_COLORS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-label={label}
                aria-pressed={value === color}
                onClick={() => setColor(value)}
                className={`size-11 rounded-full border-[2.5px] ${value === color ? 'border-ink' : 'border-transparent'}`}
                style={{ background: value, backgroundClip: 'padding-box' }}
              />
            ))}
          </div>
        </fieldset>
        <ErrorText>{error}</ErrorText>
        <DialogButtons>
          <Button onClick={onClose}>Hủy</Button>
          <Button kind="main" type="submit" disabled={saving}>
            {category ? 'Lưu' : 'Thêm'}
          </Button>
        </DialogButtons>
      </form>
    </Dialog>
  )
}
