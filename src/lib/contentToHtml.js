// Đổi nội dung của ô soạn thảo TipTap thành HTML, dùng cho file .html tải về máy.
// TipTap tự đổi ký tự đặc biệt trong chữ người dùng gõ.
import { generateHTML } from '@tiptap/react'
import { readerExtensions } from './editorExtensions.js'
import { escapeHtml } from './exportFiles.js'

// text là phần chữ thường của bài. Nội dung trống hoặc bị hỏng thì dùng phần này, để file vẫn có chữ.
export function contentToHtml(content, text) {
  try {
    return generateHTML(content, readerExtensions)
  } catch {
    return escapeHtml(text)
  }
}
