// Các lựa chọn cố định: màu chữ, màu loại nhật ký, loài hoa, màu hoa, khuôn mặt.
// value là giá trị lưu trong database, label là tên đọc cho người dùng.

// Màu chữ lưu theo tên. Mã màu của từng tên nằm trong index.css, đổi theo nền sáng và tối.
// "mac-dinh" nghĩa là chữ không tô màu.
export const TEXT_COLORS = [
  { value: 'mac-dinh', label: 'Mặc định' },
  { value: 'do', label: 'Đỏ' },
  { value: 'cam', label: 'Cam' },
  { value: 'xanh-la', label: 'Xanh lá' },
  { value: 'xanh-duong', label: 'Xanh dương' },
  { value: 'tim', label: 'Tím' },
]

export const CATEGORY_COLORS = [
  { value: '#F3D3CC', label: 'Hồng' },
  { value: '#E3DAFF', label: 'Tím' },
  { value: '#DDE3B5', label: 'Xanh lá' },
  { value: '#C9DDF5', label: 'Xanh dương' },
  { value: '#FFE09A', label: 'Vàng' },
  { value: '#E9E2D6', label: 'Be' },
]

export const FLOWERS = [
  { value: 'cuc', label: 'Hoa cúc' },
  { value: 'mai', label: 'Hoa mai' },
  { value: 'cam', label: 'Cẩm tú cầu' },
  { value: 'sen', label: 'Hoa sen' },
  { value: 'sao', label: 'Hoa sao' },
]

// Giới hạn số cảm xúc đang dùng (chưa ẩn) tối đa cho mỗi tài khoản.
export const MAX_ACTIVE_MOODS = 10

export const MOOD_COLORS = [
  { value: '#FDBB2E', label: 'Vàng' },
  { value: '#C6B5F5', label: 'Tím' },
  { value: '#F6EBCF', label: 'Kem' },
  { value: '#8FB6EA', label: 'Xanh dương' },
  { value: '#F0957F', label: 'Cam hồng' },
  { value: '#C9DB6A', label: 'Xanh lá' },
  { value: '#F3B8C6', label: 'Hồng' },
  { value: '#7CC4B4', label: 'Xanh ngọc' },
  { value: '#F59B42', label: 'Cam nắng' },
  { value: '#E06B68', label: 'Đỏ san hô' },
  { value: '#E39ED4', label: 'Hồng tím' },
  { value: '#A5C9F7', label: 'Xanh trời' },
  { value: '#B5A08B', label: 'Nâu sữa' },
  { value: '#88B874', label: 'Xanh dịu' },
  { value: '#9B95C9', label: 'Tím xám' },
]

export const FACES = [
  { value: 'cuoi', label: 'Vui vẻ' },
  { value: 'buon', label: 'Buồn bã' },
  { value: 'gian', label: 'Tức giận' },
  { value: 'so', label: 'Sợ hãi' },
  { value: 'kho', label: 'Khó chịu' },
  { value: 'lo', label: 'Lo âu' },
  { value: 'ghen', label: 'Ghen tị' },
  { value: 'xauho', label: 'Xấu hổ' },
  { value: 'chan', label: 'Chán nản' },
  { value: 'nhe', label: 'Cười nhẹ' },
  { value: 'thang', label: 'Bình thản' },
  { value: 'rang', label: 'Rạng rỡ' },
  { value: 'yeu', label: 'Yêu thương' },
  { value: 'met', label: 'Mệt mỏi' },
  { value: 'ngac', label: 'Ngạc nhiên' },
]
