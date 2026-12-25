// Nút "Chép": đưa chữ vào bộ nhớ tạm của máy để dán sang chỗ khác.
import { useState } from 'react'
import Button from './Button.jsx'

export default function CopyButton({ text }) {
  const [label, setLabel] = useState('Chép')

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text)
      setLabel('Đã chép')
    } catch {
      setLabel('Không chép được') // trình duyệt chặn, người dùng tự bôi đen để chép
    }
    setTimeout(() => setLabel('Chép'), 2000)
  }

  return (
    <Button onClick={handleCopy}>
      <span aria-live="polite">{label}</span>
    </Button>
  )
}
