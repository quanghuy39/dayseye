// Nhãn tên loại nhật ký, nền theo màu của loại.
export default function CategoryTag({ name, color }) {
  return (
    <span
      className="max-w-45 shrink-0 truncate rounded-[14px] px-3 py-1 text-[13px] text-on-brand"
      style={{ background: color }}
    >
      {name}
    </span>
  )
}

// Nhãn của bài hoàn thành sau ngày của bài.
export function LateTag() {
  return <span className="shrink-0 rounded-[14px] bg-page px-3 py-1 text-[13px]">Viết bù</span>
}
