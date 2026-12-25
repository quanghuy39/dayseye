// Trang sổ gáy xoắn. Sổ dài bao nhiêu thì gáy có bấy nhiêu vòng.
// title và aside nằm trên dòng đầu của trang sổ, children là các dòng bên dưới.
import { useId } from 'react'

// Một vòng gáy lặp lại mỗi 60px theo chiều dọc.
function Rings() {
  const id = useId()
  return (
    <svg className="notebook-rings pointer-events-none absolute top-2.5 -left-5 w-14" aria-hidden="true">
      <pattern id={id} width="56" height="60" patternUnits="userSpaceOnUse">
        <circle cx="46" cy="30" r="8" fill="var(--journal-back)" />
        <path
          d="M46 30C26 14 4 20 6 32C8 40 24 38 34 33"
          fill="none"
          className="stroke-(--ring)"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}

export default function Notebook({ title, aside, children }) {
  return (
    <section className="relative mt-5 md:mt-6">
      {/* Tờ giấy bên dưới, hơi chéo để ló ra ở mép phải và mép dưới. */}
      <div className="absolute inset-0 origin-bottom-left translate-x-1.5 skew-y-[0.8deg] rounded-3xl bg-(--under-sheet)" />
      <div className="relative min-h-40 rounded-l-xl rounded-r-3xl bg-card pr-4 pb-3 pl-12 md:pr-6.5 md:pb-5 md:pl-15.5">
        {(title || aside) && (
          <header className="flex min-h-13 flex-wrap items-center justify-between gap-x-4">
            <h2 className="text-lg font-bold">{title}</h2>
            {aside}
          </header>
        )}
        {children}
        <Rings />
      </div>
    </section>
  )
}
