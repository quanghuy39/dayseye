// Hiển thị nội dung bài bằng TipTap ở chế độ chỉ đọc.
import { EditorContent, useEditor } from '@tiptap/react'
import { readerExtensions } from '../lib/editorExtensions.js'

export default function EntryContent({ content }) {
  const editor = useEditor({
    extensions: readerExtensions,
    content,
    editable: false,
    editorProps: { attributes: { class: 'entry-content' } },
  })
  return <EditorContent editor={editor} />
}
