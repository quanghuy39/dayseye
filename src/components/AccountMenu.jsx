// Menu tài khoản, dùng chung cho sidebar và trang chủ trên điện thoại.
// placement: "top" thì menu mở lên trên, "bottom" thì xổ xuống dưới. children là phần nằm trong nút bấm.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useSignOut } from '../lib/useSignOut.jsx'
import Icon from './Icon.jsx'

// Thêm mục mới thì thêm một dòng ở đây. Mục có "to" là đường dẫn, "signOut" là đăng xuất.
const ITEMS = [
  { label: 'Tài khoản', icon: 'user', to: '/tai-khoan' },
  { label: 'Cảm xúc của tôi', icon: 'mood', to: '/cam-xuc' },
  { label: 'Cài đặt', icon: 'settings', to: '/cai-dat' },
  { label: 'Đăng xuất', icon: 'logout', signOut: true },
]

const itemClass =
  'press-soft flex h-11.5 w-full items-center gap-3 rounded-2xl px-3.5 text-left font-medium whitespace-nowrap'

export default function AccountMenu({ placement, className = '', buttonClassName, buttonLabel, children }) {
  const [open, setOpen] = useState(false)
  const boxRef = useRef(null)
  const buttonRef = useRef(null)
  const { startSignOut, signOutDialog } = useSignOut()

  // Bấm ra ngoài thì đóng.
  useEffect(() => {
    if (!open) return
    function handlePointerDown(event) {
      if (!boxRef.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open])

  function handleKeyDown(event) {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      buttonRef.current.focus()
    }
  }

  // Bấm phím Tab ra khỏi menu thì đóng.
  function handleBlur(event) {
    if (event.relatedTarget && !boxRef.current.contains(event.relatedTarget)) setOpen(false)
  }

  function handleSignOut() {
    setOpen(false)
    buttonRef.current.focus()
    startSignOut()
  }

  return (
    <div className={`relative ${className}`}>
      <div ref={boxRef} onKeyDown={handleKeyDown} onBlur={handleBlur}>
        <button
          ref={buttonRef}
          type="button"
          aria-label={buttonLabel}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={buttonClassName}
        >
          {children}
        </button>
        {open && (
          <ul
            className={`absolute z-20 min-w-full rounded-3xl border border-line bg-card p-1.5 text-ink shadow-lg ${
              placement === 'top' ? 'bottom-full left-0 mb-2' : 'top-full right-0 mt-2'
            }`}
          >
            {ITEMS.map(({ label, icon, to, signOut }) => (
              <li key={label}>
                {signOut ? (
                  <button type="button" onClick={handleSignOut} className={itemClass}>
                    <Icon name={icon} />
                    {label}
                  </button>
                ) : (
                  <Link to={to} onClick={() => setOpen(false)} className={itemClass}>
                    <Icon name={icon} />
                    {label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      {signOutDialog}
    </div>
  )
}
