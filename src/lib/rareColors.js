// Bảng màu hiếm cho 5 loài vật (mục 2.22). Mã màu lấy từ bản thử giai đoạn 10.
// Hàm thuần không gọi Supabase để kiểm tra được bằng npm test.

export const RARE_COLORS = {
  butterfly: {
    days: 90,
    label: 'xanh biển',
    normal: '#f0957f',
    rare: '#6fa3ea',
    primary: '#6fa3ea',
    secondary: '#bcd6f8',
  },
  bee: {
    days: 120,
    label: 'hồng đào',
    normal: '#fdbb2e',
    rare: '#f59db6',
    primary: '#f59db6',
    secondary: '#ffd9e2',
  },
  snail: {
    days: 150,
    label: 'xanh ngọc',
    normal: '#d9745d',
    rare: '#58b8a6',
    primary: '#58b8a6',
    secondary: '#2f7d6f',
  },
  bird: {
    days: 180,
    label: 'đỏ hồng',
    normal: '#8fb6ea',
    rare: '#ef8279',
    primary: '#ef8279',
    secondary: '#c9554f',
  },
  rabbit: {
    days: 210,
    label: 'tím khói',
    normal: '#fffdf6',
    rare: '#d3c1f0',
    primary: '#d3c1f0',
    secondary: '#b9a3e0',
  },
}

// Các loài đã có trong characters và đủ chuỗi dài nhất để mở màu hiếm.
export function getEligibleRareKinds(longestStreak, unlockedAnimalKinds = []) {
  const unlocked = new Set(unlockedAnimalKinds)
  return Object.entries(RARE_COLORS)
    .filter(([kind, cfg]) => unlocked.has(kind) && longestStreak >= cfg.days)
    .map(([kind]) => kind)
}
