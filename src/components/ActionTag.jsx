// Bộ nút viên thuốc kính mờ kèm huy hiệu tròn màu và icon 2 tông màu (Duotone) dùng chung cho các nút
// Quay lại, Bản cũ, Sửa, Xóa, Xóa thư và Đã xóa gần đây (Phong cách 2 đã duyệt).
import { Link } from 'react-router'

export function DuotoneIcon({ name, size = 17 }) {
  if (name === 'back') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
        <path d="M15 5l-7 7 7 7" />
      </svg>
    )
  }
  if (name === 'history') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
        <circle cx="12" cy="12" r="8.5" fill="var(--duo-history-fill)" />
        <path d="M4.2 9.5A8.5 8.5 0 1 1 6 17.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M3.6 6.2V9.8H7.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 7.5V12l3.2 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
  if (name === 'edit') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
        <path d="M5 19l1.2-4.6L15.4 5.2a1.8 1.8 0 0 1 2.5 0l.9.9a1.8 1.8 0 0 1 0 2.5L9.6 17.8 5 19z" fill="var(--duo-edit-fill)" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M13.5 7.2l3.3 3.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M12.5 20H20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    )
  }
  if (name === 'trash') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
        <path d="M6.5 7.5h11l-.9 11.2a2 2 0 0 1-2 1.8H9.4a2 2 0 0 1-2-1.8L6.5 7.5z" fill="var(--duo-delete-fill)" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M4 7.5h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M9.5 7.5V5.3a1.3 1.3 0 0 1 1.3-1.3h2.4a1.3 1.3 0 0 1 1.3 1.3v2.2" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M10.2 11.5v5M13.8 11.5v5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    )
  }
  if (name === 'recentTrash') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
        <path d="M6.2 8.2h11.6l-.8 10.6a2 2 0 0 1-2 1.8H9a2 2 0 0 1-2-1.8L6.2 8.2z" fill="var(--duo-trash-fill)" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
        <path d="M4 8.2h16M9.5 8.2V5.6a1.4 1.4 0 0 1 1.4-1.4h2.2a1.4 1.4 0 0 1 1.4 1.4v2.6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M10.2 14.2a2.2 2.2 0 0 1 3.6-1.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M10.1 12.1v2.1h2.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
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
  const isBack = variant === 'back'
  const isIconOnly = compact || isBack || !children
  const sizeClass = isIconOnly
    ? 'size-11 shrink-0 justify-center rounded-full'
    : 'min-h-11 shrink-0 gap-2 rounded-full pl-2 pr-4 text-[13px] font-bold'
  const mergedClass = `glass-pill glass-pill-${variant} inline-flex items-center whitespace-nowrap ${sizeClass} ${className}`

  const content = isBack ? (
    <DuotoneIcon name="back" size={18} />
  ) : (
    <>
      <span
        className={`glass-pill-badge glass-pill-badge-${variant} flex shrink-0 items-center justify-center rounded-full ${
          isIconOnly ? 'size-8' : 'size-7'
        }`}
      >
        <DuotoneIcon name={iconName} size={16} />
      </span>
      {children}
    </>
  )

  if (to) {
    return (
      <Link to={to} state={state} title={title ?? label} aria-label={label} className={mergedClass}>
        {content}
      </Link>
    )
  }

  return (
    <button type="button" onClick={onClick} title={title ?? label} aria-label={label} className={mergedClass}>
      {content}
    </button>
  )
}
