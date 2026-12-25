// Tính độ cao của đồi, để gốc cây ở trang chủ nằm đúng trên đồi ở mọi cỡ màn hình.

// path là đường vẽ một quả đồi trong SceneParts.jsx: "M x y C ... S ... S ...", các số đều là số nguyên.
// Trả về y của mép đồi tại x. Cả x và y tính theo khung vẽ của đồi.
export function getHillY(path, x) {
  const numbers = path.match(/-?\d+/g).map(Number)
  let start = numbers.slice(0, 2)
  let control1 = numbers.slice(2, 4)

  // Sau hai điểm đầu, mỗi đoạn cong gồm 4 số: điểm uốn thứ hai và điểm cuối.
  for (let index = 4; index + 3 < numbers.length; index += 4) {
    const control2 = numbers.slice(index, index + 2)
    const end = numbers.slice(index + 2, index + 4)
    if (x <= end[0]) return findY([start, control1, control2, end], x)
    // Lệnh S trong SVG: điểm uốn đầu của đoạn sau đối xứng với điểm uốn cuối của đoạn trước.
    control1 = [2 * end[0] - control2[0], 2 * end[1] - control2[1]]
    start = end
  }
  return start[1]
}

// Vị trí trên đường cong tại t, từ 0 (đầu đoạn) đến 1 (cuối đoạn). axis: 0 là x, 1 là y.
function curveAt(points, axis, t) {
  const [a, b, c, d] = points.map((point) => point[axis])
  const rest = 1 - t
  return rest ** 3 * a + 3 * rest ** 2 * t * b + 3 * rest * t ** 2 * c + t ** 3 * d
}

// Tìm t cho đúng x bằng cách chia đôi 20 lần, rồi lấy y tại đó.
function findY(points, x) {
  let low = 0
  let high = 1
  for (let step = 0; step < 20; step++) {
    const middle = (low + high) / 2
    if (curveAt(points, 0, middle) < x) low = middle
    else high = middle
  }
  return curveAt(points, 1, low)
}
