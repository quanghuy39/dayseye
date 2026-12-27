// Tính số tờ giấy vẽ trong hũ Kỷ niệm và số hạt vẽ trong hũ hạt giống ở Cửa hàng.
// Hàm thuần, không gọi Supabase để kiểm tra được bằng npm test.

// Hũ Kỷ niệm: tới 15 tờ thì vẽ đúng số, sau đó tăng dần, đầy 52 tờ khi có 365.
// Chưa tải được (null/undefined) trả về null để không báo sai là 0.
export function getMemoryJarPaperCount(count) {
  if (count == null || Number.isNaN(Number(count))) return null
  const n = Math.floor(Number(count))
  if (n <= 0) return 0
  if (n <= 15) return n
  if (n >= 365) return 52
  return 15 + Math.round(((n - 15) / (365 - 15)) * (52 - 15))
}

// Hũ hạt giống: tới 10 hạt thì vẽ đúng số, sau đó tăng dần, đầy 34 hạt khi có 300.
// Chưa tải được (null/undefined) trả về null để không báo sai là 0.
export function getSeedJarCount(seeds) {
  if (seeds == null || Number.isNaN(Number(seeds))) return null
  const n = Math.floor(Number(seeds))
  if (n <= 0) return 0
  if (n <= 10) return n
  if (n >= 300) return 34
  return 10 + Math.round(((n - 10) / (300 - 10)) * (34 - 10))
}
