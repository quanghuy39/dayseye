// Hộp thoại "Sổ gợi ý viết thư tương lai" (Mẫu 2 đã duyệt).
// Cho phép lọc theo dịp, chọn ngẫu nhiên và chèn vào thư mà không làm mất chữ đang gõ.
import { useState } from 'react'
import { LETTER_PROMPTS, LETTER_PROMPT_CATS } from '../lib/letterPrompts.js'
import Button from './Button.jsx'
import Dialog from './Dialog.jsx'

export default function LetterPromptDialog({ onPick, onClose }) {
  const [cat, setCat] = useState('all')
  const list = cat === 'all' ? LETTER_PROMPTS : LETTER_PROMPTS.filter((item) => item.cat === cat)

  function handleRandom() {
    const pool = list.length > 0 ? list : LETTER_PROMPTS
    const picked = pool[Math.floor(Math.random() * pool.length)]
    onPick(picked)
  }

  return (
    <Dialog title="Gợi ý viết thư tương lai" onClose={onClose} className="max-w-155">
      <p className="text-sm text-ink-soft">
        Chọn một chủ đề để lấy khung mở đầu. Nếu thư đang có chữ, gợi ý sẽ được thêm xuống bên dưới chứ không xóa chữ cũ.
      </p>

      <div role="group" aria-label="Lọc gợi ý theo dịp" className="mt-3 flex flex-wrap gap-1.5">
        {LETTER_PROMPT_CATS.map((item) => {
          const active = item.id === cat
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setCat(item.id)}
              className={`min-h-9 rounded-full border-[1.5px] px-3.5 text-[13px] font-semibold transition-colors ${
                active
                  ? 'border-(--day-border) bg-soft-highlight text-ink'
                  : 'press-soft border-line bg-card text-ink-soft'
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      <div className="mt-3.5 flex max-h-[50dvh] flex-col gap-2.5 overflow-y-auto pr-0.5">
        {list.map((prompt) => (
          <button
            key={prompt.id}
            type="button"
            onClick={() => onPick(prompt)}
            className="press-soft flex flex-col gap-1 rounded-[18px] border-[1.5px] border-line bg-field px-4 py-3 text-left"
          >
            <strong className="text-[14.5px] leading-snug font-semibold text-ink">{prompt.title}</strong>
            <span className="text-[13px] leading-relaxed text-ink-soft">{prompt.preview}</span>
            <span className="mt-1 flex items-center justify-between text-xs font-semibold text-date">
              <span>Gợi ý mở sau: {prompt.catLabel}</span>
              <span>Dùng gợi ý này →</span>
            </span>
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <Button onClick={handleRandom}>Chọn ngẫu nhiên 1 gợi ý</Button>
        <Button onClick={onClose}>Đóng</Button>
      </div>
    </Dialog>
  )
}
