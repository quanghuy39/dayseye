// Hòm thư mặt cười đứng trên cột. className đặt vị trí, chiều rộng và chiều cao của cả hòm và cột.
export default function Mailbox({ className }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none flex flex-col ${className}`}>
      <svg viewBox="-62 -104 208 164" className="relative w-full shrink-0">
        <path d="M0 -62H92Q140 -62 140 -12V60H0z" fill="var(--peg-dark)" />
        <rect x="96" y="-104" width="9" height="66" rx="4" fill="var(--color-seal)" />
        <path d="M105 -104H146L136 -90L146 -76H105z" fill="var(--color-brand)" />
        <path d="M-62 60V-6Q-62 -62 0 -62Q62 -62 62 -6V60z" fill="var(--peg)" />
        <path d="M-46 48V-4Q-46 -46 0 -46Q46 -46 46 -4V48z" fill="var(--mail-face)" />
        <g fill="var(--color-dark)">
          <circle cx="-15" cy="-6" r="5" />
          <circle cx="15" cy="-6" r="5" />
        </g>
        <path d="M-14 12c5 10 23 10 28 0" fill="none" className="stroke-dark" strokeWidth="5" strokeLinecap="round" />
      </svg>
      {/* Cột kéo dài đến hết khung. */}
      <div className="ml-[41.3%] w-[11.5%] flex-1 bg-seal" />
    </div>
  )
}
