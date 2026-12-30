// Bộ nút ô vuông bo mềm viền mảnh tối giản (Mẫu 1.3 đã duyệt) dùng chung cho
// Quay lại, Bản cũ, Sửa, Xóa, Xóa thư và Đã xóa gần đây.
// Chỉ nút "Đã xóa gần đây" (variant="trash") hiện chữ; các nút còn lại chỉ hiện icon kèm title/aria-label.
import { Link } from 'react-router'

export function ActionIcon({ name, size = 17 }) {
  if (name === 'back') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
        <path d="M15 5l-7 7 7 7" />
      </svg>
    )
  }
  if (name === 'history') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
        <path d="M4.2 9.5A8.5 8.5 0 1 1 6 17.5" />
        <path d="M3.6 6.2V9.8H7.2" />
        <path d="M12 7.5V12l3.2 2" />
      </svg>
    )
  }
  if (name === 'edit') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
        <path d="M5 19l1.2-4.6L15.4 5.2a1.8 1.8 0 0 1 2.5 0l.9.9a1.8 1.8 0 0 1 0 2.5L9.6 17.8 5 19z" />
        <path d="M13.5 7.2l3.3 3.3" />
        <path d="M12.5 20H20" />
      </svg>
    )
  }
  if (name === 'trash') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
        <path d="M6.5 7.5h11l-.9 11.2a2 2 0 0 1-2 1.8H9.4a2 2 0 0 1-2-1.8L6.5 7.5z" />
        <path d="M4 7.5h16" />
        <path d="M9.5 7.5V5.3a1.3 1.3 0 0 1 1.3-1.3h2.4a1.3 1.3 0 0 1 1.3 1.3v2.2" />
        <path d="M10.2 11.5v5M13.8 11.5v5" />
      </svg>
    )
  }
  if (name === 'recentTrash') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
        <path d="M6.2 8.2h11.6l-.8 10.6a2 2 0 0 1-2 1.8H9a2 2 0 0 1-2-1.8L6.2 8.2z" />
        <path d="M4 8.2h16M9.5 8.2V5.6a1.4 1.4 0 0 1 1.4-1.4h2.2a1.4 1.4 0 0 1 1.4 1.4v2.6" />
        <path d="M10.2 14.2a2.2 2.2 0 0 1 3.6-1.4" />
        <path d="M10.1 12.1v2.1h2.1" />
      </svg>
    )
  }
  return null
}

const VARIANT_ICONS = {
  back: 'back',
  history: 'history',
  edit: 'edit',
  delete: 'trash',
  trash: 'recentTrash',
}

export default function ActionTag({
  variant = 'edit',
  to,
  state,
  onClick,
  label,
  title,
  compact = false,
  className = '',
  children,
}) {
  const iconName = VARIANT_ICONS[variant] ?? 'edit'
  // Chỉ nút "Đã xóa gần đây" (variant="trash") giữ lại chữ; các nút còn lại chỉ hiện icon tối giản.
  const showText = variant === 'trash' && !compact && Boolean(children)
  const sizeClass = showText
    ? 'min-h-11 shrink-0 gap-2 rounded-[15px] px-3.5 text-[13px] font-semibold'
    : 'size-11 shrink-0 justify-center rounded-[15px]'
  const mergedClass = `action-squircle action-squircle-${variant} inline-flex items-center whitespace-nowrap ${sizeClass} ${className}`
  const tip = title ?? label ?? (typeof children === 'string' ? children : undefined)

  const content = (
    <>
      <ActionIcon name={iconName} size={variant === 'back' ? 18 : 17} />
      {showText && children}
    </>
  )

  if (to) {
    return (
      <Link to={to} state={state} title={tip} aria-label={label ?? tip} className={mergedClass}>
        {content}
      </Link>
    )
  }

  return (
    <button type="button" onClick={onClick} title={tip} aria-label={label ?? tip} className={mergedClass}>
      {content}
    </button>
  )
}
