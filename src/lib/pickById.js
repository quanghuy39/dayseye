// Đổi id của bài hoặc thư thành một số từ 0 đến count - 1. Cùng một id luôn ra cùng một số,
// nên độ nghiêng của hoa và hình tem không đổi mỗi lần tải trang.
export function pickById(id, count) {
  return parseInt(id.slice(-6), 16) % count
}
