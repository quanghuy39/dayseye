// Ảnh đại diện hình tròn. Đây là nơi duy nhất vẽ ảnh đại diện, có 3 kiểu: chữ cái đầu, hoa, ảnh tải lên.
// profile là một dòng của bảng profiles. Cỡ do nơi dùng quyết định qua className.
import { FlowerIcon } from './Flower.jsx'

export default function Avatar({ profile, className }) {
  const { display_name, avatar_kind, avatar_flower, avatar_color, avatar_background, avatar_photo } = profile
  const isFlower = avatar_kind === 'flower'
  let content = Array.from(display_name)[0]?.toUpperCase() // Array.from: không cắt đôi emoji
  if (isFlower) content = <FlowerIcon flower={avatar_flower} color={avatar_color} face="cuoi" size="80%" />
  if (avatar_kind === 'photo' && avatar_photo) {
    content = <img src={avatar_photo} alt="" className="size-full object-cover" />
  }

  return (
    <span
      aria-hidden="true"
      style={isFlower ? { background: avatar_background } : undefined}
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-avatar font-bold text-on-brand ${className}`}
    >
      {content}
    </span>
  )
}
