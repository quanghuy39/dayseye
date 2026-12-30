// Tạo ảnh PNG chứa mã khôi phục để người dùng tải về máy, và mở hộp in mã khôi phục.
import { splitRecoveryGroups } from './crypto.js'
import { formatFullDay, toDay } from './dates.js'

export function downloadRecoveryImage(email, code) {
  const groups = splitRecoveryGroups(code)
  const dateText = formatFullDay(toDay(new Date()))
  const w = 960
  const h = 580
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  // Nền kem vàng giống mẫu (.imgcard)
  ctx.fillStyle = '#fff1cf'
  ctx.fillRect(0, 0, w, h)

  // Viền nhẹ
  ctx.strokeStyle = '#dad7cd'
  ctx.lineWidth = 3
  ctx.strokeRect(20, 20, w - 40, h - 40)

  ctx.fillStyle = '#23211d'
  ctx.textAlign = 'center'
  ctx.font = '700 38px "Plus Jakarta Sans", system-ui, sans-serif'
  ctx.fillText('Mã khôi phục Dayseye', w / 2, 100)

  ctx.fillStyle = '#6b675f'
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif'
  ctx.fillText(`${email}, tạo ngày ${dateText}`, w / 2, 148)

  // 6 nhóm mã (2 hàng x 3 cột)
  const boxW = 240
  const boxH = 82
  const gapX = 28
  const gapY = 24
  const startX = (w - (boxW * 3 + gapX * 2)) / 2
  const startY = 205

  groups.forEach((group, idx) => {
    const col = idx % 3
    const row = Math.floor(idx / 3)
    const x = startX + col * (boxW + gapX)
    const y = startY + row * (boxH + gapY)

    ctx.fillStyle = '#fffdf6'
    ctx.beginPath()
    ctx.roundRect(x, y, boxW, boxH, 18)
    ctx.fill()

    ctx.fillStyle = '#23211d'
    ctx.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif'
    ctx.fillText(group, x + boxW / 2, y + 53)
  })

  ctx.fillStyle = '#23211d'
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif'
  ctx.fillText('Đừng gửi ảnh này cho người quản lý web.', w / 2, 470)

  ctx.fillStyle = '#6b675f'
  ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif'
  ctx.fillText('Hãy cất ở 2 nơi an toàn. Quên mật khẩu thì cần mã này để mở nhật ký.', w / 2, 512)

  canvas.toBlob((blob) => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ma-khoi-phuc-dayseye-${toDay(new Date())}.png`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }, 'image/png')
}

export function printRecoveryCode(email, code) {
  const groups = splitRecoveryGroups(code)
  const dateText = formatFullDay(toDay(new Date()))
  const win = window.open('', '_blank', 'width=640,height=520')
  if (!win) return false
  const esc = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  win.document.write(`<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><title>Mã khôi phục Dayseye</title>
<style>
  body{font-family:system-ui,sans-serif;background:#fff;color:#23211d;padding:40px;margin:0;text-align:center}
  .card{max-width:520px;margin:auto;background:#fff1cf;border:2px solid #dad7cd;border-radius:20px;padding:32px}
  h1{font-size:24px;margin:0 0 8px}
  p{margin:6px 0;font-size:15px}
  .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:20px 0}
  .grid span{background:#fffdf6;border-radius:12px;padding:12px 0;font-size:20px;font-weight:700;letter-spacing:.08em}
</style></head><body>
<div class="card">
  <h1>Mã khôi phục Dayseye</h1>
  <p>${esc(email)}, tạo ngày ${esc(dateText)}</p>
  <div class="grid">${groups.map((g) => `<span>${esc(g)}</span>`).join('')}</div>
  <p><strong>Đừng gửi ảnh hoặc tờ giấy này cho người quản lý web.</strong></p>
  <p>Mất cả mật khẩu và mã này thì không ai lấy lại được nhật ký.</p>
</div>
</body></html>`)
  win.document.close()
  win.focus()
  win.print()
  return true
}
