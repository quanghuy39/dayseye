// Hiển thị 6 nhóm mã khôi phục + 3 nút Chép, Tải ảnh, In dùng chung theo mẫu giao diện đã duyệt.
import { useState } from 'react'
import { splitRecoveryGroups } from '../lib/crypto.js'
import { downloadRecoveryImage, printRecoveryCode } from '../lib/recoveryImage.js'
import Button from './Button.jsx'

export const RECOVERY_LOSS_WARNING =
  'Mất cả mật khẩu và mã này thì không ai lấy lại được nhật ký, kể cả người quản lý web. Hãy cất ở 2 nơi, đừng gửi cho người quản lý web.'

export default function RecoveryCodeBox({ code, email }) {
  const groups = splitRecoveryGroups(code)
  const [notice, setNotice] = useState('')

  function showNotice(text) {
    setNotice(text)
    setTimeout(() => setNotice((prev) => (prev === text ? '' : prev)), 2500)
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)
      showNotice('Đã chép mã khôi phục')
    } catch {
      showNotice('Trình duyệt không cho chép tự động, hãy bôi đen để chép')
    }
  }

  function handleDownload() {
    downloadRecoveryImage(email ?? '', code)
    showNotice('Đã tải ảnh mã khôi phục')
  }

  function handlePrint() {
    const ok = printRecoveryCode(email ?? '', code)
    if (!ok) showNotice('Trình duyệt đang chặn cửa sổ in')
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div
        className="grid grid-cols-3 gap-2 rounded-[20px] bg-(--soft-highlight) p-4 text-center text-[20px] font-bold tracking-[0.08em] tabular-nums"
        aria-label="Mã khôi phục"
      >
        {groups.map((g, i) => (
          <span key={i} className="rounded-[12px] bg-card py-2">
            {g}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-2.5">
        <Button type="button" onClick={handleCopy}>
          Chép
        </Button>
        <Button type="button" onClick={handleDownload}>
          Tải ảnh
        </Button>
        <Button type="button" onClick={handlePrint}>
          In
        </Button>
      </div>
      {notice && (
        <p role="status" className="text-sm font-medium text-ink-soft">
          {notice}
        </p>
      )}
    </div>
  )
}
