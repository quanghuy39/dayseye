// Danh sách 5 nhân vật mở khóa theo mốc chuỗi (dữ liệu thuần, không gọi Supabase để chạy được bằng npm test).
export const CHARACTERS = [
  { kind: 'butterfly', days: 3, label: 'Bướm', storyName: 'chú bướm' },
  { kind: 'bee', days: 7, label: 'Ong', storyName: 'chú ong' },
  { kind: 'snail', days: 14, label: 'Ốc sên', storyName: 'bạn ốc sên' },
  { kind: 'bird', days: 30, label: 'Chim nhỏ', storyName: 'chú chim nhỏ' },
  { kind: 'rabbit', days: 60, label: 'Thỏ', storyName: 'bạn thỏ' },
]

export const CHARACTER_BY_KIND = Object.fromEntries(CHARACTERS.map((item) => [item.kind, item]))
