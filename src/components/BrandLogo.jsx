// Biểu tượng hoa cúc và tên web Dayseye (nhấn hai màu Days / eye).
export default function BrandLogo({ size = 36 }) {
  return (
    <>
      <img src="/favicon.svg" alt="" width={size} height={size} className="shrink-0" />
      <span className="text-[20px] leading-none font-extrabold tracking-[-0.02em]">
        Days<span className="text-(--date)">eye</span>
      </span>
    </>
  )
}
