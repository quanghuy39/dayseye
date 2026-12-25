// Nút hình viên thuốc, bấm vào thì mở danh sách để chọn một dòng.
// options là mảng { value, label, icon, separated }. icon và separated không bắt buộc,
// separated: có đường kẻ ngăn cách ở phía trên dòng đó.
import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { useCloseOutside } from '../lib/useCloseOutside.js'
import Icon from './Icon.jsx'

const GAP = 8 // khoảng cách giữa nút và danh sách
const EDGE = 12 // khoảng cách ít nhất đến mép màn hình
const MAX_HEIGHT = 320

// Đặt danh sách dưới nút, thiếu chỗ thì đặt lên trên.
// Vị trí tính theo màn hình (position: fixed) nên không bị khung nào cắt mất.
function placeList(button, list) {
  const box = button.getBoundingClientRect()
  const view = window.visualViewport // phần màn hình còn nhìn thấy khi bàn phím ảo mở
  const roomBelow = view.offsetTop + view.height - box.bottom - GAP - EDGE
  const roomAbove = box.top - view.offsetTop - GAP - EDGE

  list.style.minWidth = `${box.width}px`
  list.style.maxHeight = `${MAX_HEIGHT}px`
  const openUp = list.offsetHeight > roomBelow && roomAbove > roomBelow
  list.style.maxHeight = `${Math.min(MAX_HEIGHT, openUp ? roomAbove : roomBelow)}px`

  const maxLeft = document.documentElement.clientWidth - EDGE - list.offsetWidth
  list.style.left = `${Math.max(EDGE, Math.min(box.left, maxLeft))}px`
  list.style.top = `${openUp ? box.top - GAP - list.offsetHeight : box.bottom + GAP}px`
}

export default function PillSelect({ label, text, value, onChange, options, className = '' }) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef(null)
  const listRef = useRef(null)
  useCloseOutside(open, () => setOpen(false), buttonRef, listRef)

  // Vừa mở: đặt vị trí, rồi đưa con trỏ bàn phím vào dòng đang chọn (không có thì dòng đầu).
  useLayoutEffect(() => {
    if (!open) return
    const list = listRef.current
    const place = () => placeList(buttonRef.current, list)
    place()
    const current = list.querySelector('[aria-selected="true"]') ?? list.querySelector('[role="option"]')
    current.focus({ preventScroll: true })
    list.scrollTop = current.offsetTop - (list.clientHeight - current.offsetHeight) / 2

    // Trang cuộn hoặc đổi cỡ thì danh sách đi theo nút.
    window.addEventListener('scroll', place)
    window.visualViewport.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place)
      window.visualViewport.removeEventListener('resize', place)
    }
  }, [open])

  function close() {
    setOpen(false)
    buttonRef.current.focus()
  }

  function choose(newValue) {
    close()
    if (newValue !== value) onChange(newValue)
  }

  function handleButtonKeyDown(event) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    setOpen(true)
  }

  function handleListKeyDown(event) {
    if (event.key === 'Tab') {
      close() // không chặn phím Tab, nên từ nút nó đi tiếp sang chỗ kế bên
      return
    }
    const rows = [...listRef.current.querySelectorAll('[role="option"]')]
    const index = rows.indexOf(document.activeElement)
    const actions = {
      ArrowDown: () => rows[Math.min(index + 1, rows.length - 1)].focus(),
      ArrowUp: () => rows[Math.max(index - 1, 0)].focus(),
      Home: () => rows[0].focus(),
      End: () => rows.at(-1).focus(),
      Enter: () => choose(options[index].value),
      ' ': () => choose(options[index].value),
      Escape: close,
    }
    if (!actions[event.key]) return
    event.preventDefault()
    actions[event.key]()
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={`${label}: ${text}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        onKeyDown={handleButtonKeyDown}
        className={`inline-flex h-11 max-w-60 shrink-0 items-center gap-1.5 rounded-full px-4.5 text-sm font-medium ${className}`}
      >
        <span className="truncate">{text}</span>
        <span className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`}>
          <Icon name="down" size={16} />
        </span>
      </button>
      {open && (
        <ul
          ref={listRef}
          role="listbox"
          aria-label={label}
          onKeyDown={handleListKeyDown}
          className="fixed z-30 w-max max-w-[min(320px,calc(100vw-24px))] scroll-py-1.5 overflow-y-auto overscroll-contain rounded-3xl border border-line bg-card p-1.5 text-ink shadow-lg [scrollbar-width:thin]"
        >
          {options.map((option) => {
            const selected = option.value === value
            return (
              <Fragment key={option.value}>
                {option.separated && <li aria-hidden="true" className="mx-2 my-1.5 border-t border-line" />}
                <li
                  role="option"
                  aria-selected={selected}
                  tabIndex={-1}
                  onClick={() => choose(option.value)}
                  className={`press-soft flex min-h-11 cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 ${
                    selected ? 'press-strong bg-selected font-bold' : 'font-medium'
                  }`}
                >
                  {option.icon}
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  {selected && <Icon name="check" size={18} strokeWidth={2.2} />}
                </li>
              </Fragment>
            )
          })}
        </ul>
      )}
    </>
  )
}
