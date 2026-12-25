// Thanh định dạng: đậm, nghiêng, danh sách, 6 màu chữ, hoàn tác.
import { useEditorState } from '@tiptap/react'
import { TEXT_COLORS } from '../lib/options.js'
import Icon from './Icon.jsx'

function ToolButton({ label, pressed, className = '', ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      // Không cho nút lấy con trỏ, nếu không bàn phím ảo sẽ đóng và mất phần chữ đang bôi đen.
      onPointerDown={(event) => event.preventDefault()}
      onMouseDown={(event) => event.preventDefault()}
      className={`press-soft press-strong flex h-11 min-w-0 flex-1 items-center justify-center rounded-xl text-[17px] disabled:opacity-35 md:w-10 md:flex-none lg:w-11 ${
        pressed ? 'bg-ink/10' : ''
      } ${className}`}
      {...props}
    />
  )
}

export default function EditorToolbar({ editor, className }) {
  // Vẽ lại thanh này khi con trỏ sang chỗ có định dạng khác.
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor.isActive('bold'),
      italic: editor.isActive('italic'),
      list: editor.isActive('bulletList'),
      color: editor.getAttributes('textColor').color ?? 'mac-dinh',
      canUndo: editor.can().undo(),
    }),
  })

  function setColor(name) {
    const command = editor.chain().focus()
    if (name === 'mac-dinh') command.unsetMark('textColor').run()
    else command.setMark('textColor', { color: name }).run()
  }

  return (
    <div role="toolbar" aria-label="Định dạng chữ" className={`items-center ${className}`}>
      <ToolButton
        label="Chữ đậm"
        pressed={state.bold}
        onClick={() => editor.chain().focus().toggleBold().run()}
        className="font-bold"
      >
        B
      </ToolButton>
      <ToolButton
        label="Chữ nghiêng"
        pressed={state.italic}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className="font-medium italic"
      >
        I
      </ToolButton>
      <ToolButton
        label="Danh sách"
        pressed={state.list}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        <Icon name="list" size={18} />
      </ToolButton>
      {TEXT_COLORS.map(({ value, label }) => (
        <ToolButton key={value} label={`Màu chữ: ${label}`} onClick={() => setColor(value)} aria-pressed={state.color === value}>
          <span
            className={`size-6 rounded-full ${
              state.color === value ? 'outline-2 outline-offset-3 outline-ink' : ''
            }`}
            style={{ background: `var(--text-${value})` }}
          />
        </ToolButton>
      ))}
      <ToolButton label="Hoàn tác" disabled={!state.canUndo} onClick={() => editor.chain().focus().undo().run()}>
        <Icon name="undo" size={18} />
      </ToolButton>
    </div>
  )
}
