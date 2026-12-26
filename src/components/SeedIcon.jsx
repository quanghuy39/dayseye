// Hình vẽ SVG icon hạt giống (màu giống bản thử giai đoạn 9).
export default function SeedIcon({ size = 18, className = '' }) {
  const height = Math.round((size * 20) / 18)
  return (
    <svg width={size} height={height} viewBox="0 0 18 20" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M9 1C15 6 17 11 15 15.5C13 19.5 5 19.5 3 15.5C1 11 3 6 9 1z" fill="#c98a3c" />
      <path d="M9 5V16" stroke="#8a5a1e" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
