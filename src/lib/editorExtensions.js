// Những gì ô soạn thảo TipTap được phép làm: đậm, nghiêng, danh sách gạch đầu dòng, màu chữ, hoàn tác.
// Thứ không có ở đây thì không dùng được, kể cả khi dán từ nơi khác vào.
import { Mark } from '@tiptap/react'
import { Placeholder } from '@tiptap/extensions'
import StarterKit from '@tiptap/starter-kit'
import { TEXT_COLORS } from './options.js'

const COLOR_NAMES = TEXT_COLORS.map((color) => color.value)

// Màu chữ lưu bằng tên, ví dụ { color: 'xanh-la' }. Mã màu nằm trong index.css.
// Khi dán, chỉ nhận thẻ <span data-color="..."> của chính web này, màu của nơi khác bị bỏ.
const TextColor = Mark.create({
  name: 'textColor',
  addAttributes() {
    return {
      color: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-color'),
        renderHTML: ({ color }) => ({ 'data-color': color }),
      },
    }
  },
  parseHTML() {
    return [
      {
        tag: 'span[data-color]',
        getAttrs: (element) => (COLOR_NAMES.includes(element.getAttribute('data-color')) ? null : false),
      },
    ]
  },
  renderHTML({ HTMLAttributes }) {
    return ['span', HTMLAttributes, 0]
  },
})

export const readerExtensions = [
  StarterKit.configure({
    blockquote: false,
    code: false,
    codeBlock: false,
    heading: false,
    horizontalRule: false,
    link: false,
    orderedList: false,
    strike: false,
    trailingNode: false,
    underline: false,
  }),
  TextColor,
]

export const editorExtensions = [...readerExtensions, Placeholder.configure({ placeholder: 'Viết ở đây…' })]
