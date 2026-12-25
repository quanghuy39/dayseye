// Danh sách các chỗ còn chữ chưa lưu, bấm vào để mở lại. items lấy từ listUnsaved.
import { Link } from 'react-router'

export default function UnsavedList({ items, onOpen }) {
  return (
    <ul className="max-h-60 overflow-y-auto">
      {items.map(({ to, label }) => (
        <li key={to}>
          <Link to={to} onClick={onOpen} className="flex min-h-11 items-center font-medium underline wrap-anywhere">
            {label}
          </Link>
        </li>
      ))}
    </ul>
  )
}
