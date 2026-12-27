// Ô vòm và bảng giá dùng chung cho Cửa hàng ở mọi cỡ màn hình (5 con vật + Bình tưới hòa hôi).
import SeedIcon from './SeedIcon.jsx'

export function ShopNiche({
  color,
  badge,
  children,
  className = '',
  heightClass = 'h-[150px] md:h-[160px] lg:h-[172px]',
}) {
  return (
    <div
      className={`relative flex ${heightClass} items-end justify-center overflow-hidden rounded-t-[120px] shadow-[inset_0_9px_0_rgb(0_0_0/0.08),inset_8px_0_0_rgb(0_0_0/0.05)] ${className}`}
      style={{ backgroundColor: color }}
    >
      <span
        className="pointer-events-none absolute inset-0 bg-[#141a33]"
        style={{ opacity: 'var(--shop-niche-dim)' }}
        aria-hidden="true"
      />
      {badge}
      {children}
    </div>
  )
}

export function ShopPriceTag({
  price,
  label,
  sublabel,
  disabled = false,
  busy = false,
  lockedText = '',
  fullText = '',
  ariaLabel,
  onClick,
}) {
  const stringLine = (
    <span
      className="pointer-events-none absolute -top-4.25 left-1/2 h-4.5 w-0.5 -translate-x-1/2 bg-[#fff3d6]"
      aria-hidden="true"
    />
  )

  if (lockedText) {
    return (
      <>
        <button
          type="button"
          disabled
          className="shop-price relative mt-3.5 flex min-h-11.5 min-w-22 items-center justify-center rounded-xl bg-[#cfc4ac] px-2.5 text-[13px] font-bold text-[#4d483f] shadow-[0_4px_0_rgb(0_0_0/0.2)] lg:min-w-24 lg:px-3"
        >
          {stringLine}
          {lockedText}
        </button>
        <b className="mt-2 text-[15px] leading-tight font-bold lg:text-[15.5px]">{label}</b>
        {sublabel && <small className="mt-0.5 text-[12px] leading-tight text-[#ffe3b8]">{sublabel}</small>}
      </>
    )
  }

  if (fullText) {
    return (
      <>
        <button
          type="button"
          disabled
          className="shop-price relative mt-3.5 flex min-h-11.5 min-w-22 items-center justify-center rounded-xl bg-[#cfc4ac] px-2.5 text-[13.5px] font-bold text-[#4d483f] shadow-[0_4px_0_rgb(0_0_0/0.2)] lg:min-w-24 lg:px-3"
        >
          {stringLine}
          {fullText}
        </button>
        <b className="mt-2 text-[15px] leading-tight font-bold lg:text-[15.5px]">{label}</b>
        {sublabel && <small className="mt-0.5 text-[12px] leading-tight text-[#ffe3b8]">{sublabel}</small>}
      </>
    )
  }

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        onClick={onClick}
        className="shop-price relative mt-3.5 flex min-h-11.5 min-w-20 origin-[50%_-16px] items-center justify-center gap-1 rounded-xl bg-brand px-2.5 text-[16px] font-bold text-on-brand shadow-[0_4px_0_rgb(0_0_0/0.2)] hover:bg-[#f0a81a] disabled:cursor-default disabled:bg-[#cfc4ac] disabled:text-[#4d483f] lg:min-w-23 lg:gap-1.5 lg:px-3 lg:text-[18px]"
      >
        {stringLine}
        <SeedIcon size={17} />
        <span>{busy ? '…' : price}</span>
      </button>
      <b className="mt-2 text-[15px] leading-tight font-bold lg:text-[15.5px]">{label}</b>
      {sublabel && <small className="mt-0.5 text-[12px] leading-tight text-[#ffe3b8]">{sublabel}</small>}
    </>
  )
}
