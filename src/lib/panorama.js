// Hàm thuần cho cảnh quay ngang ở trang chủ: nối đồi của "Tháng này" với đồi của "Khu vườn" thành một dải liền.
// Mọi số tính bằng px trên màn hình. Xem usePanorama.js để biết dải đồi này được dời thế nào.
import { PHONE_HILLS, WIDE_HILLS } from './hillPaths.js'
import { getHillY } from './hills.js'

const STEP = 12 // lấy một điểm trên mép đồi mỗi 12px, nhìn không thấy góc cạnh

// Đoạn nối giữa hai cảnh, tính theo chiều rộng màn hình: left từ "Tháng này" tới giữa suối, right từ giữa suối tới khu vườn.
// Muốn khu vườn gần suối hơn nữa thì giảm right. Điện thoại và iPad dọc hẹp nên cần đoạn nối dài hơn.
const getBanks = (width) => {
  if (width < 768) return { left: 0.5, right: 0.28 }
  if (width < 1024) return { left: 0.36, right: 0.15 }
  return { left: 0.25, right: 0.15 }
}
export const getPan = (width) => Math.round(width * (1 + getBanks(width).left + getBanks(width).right))

// Mép đồi của khu vườn lớn là đường cong "M Q T" trong BigGardenArt.jsx. Trả về y tại x.
function curveY(points, x) {
  const [start, control, middle, end] = points
  const control2 = [2 * middle[0] - control[0], 2 * middle[1] - control[1]]
  const [a, b, c] = x <= middle[0] || !end ? [start, control, middle] : [middle, control2, end]
  let low = 0
  let high = 1
  const at = (axis, t) => (1 - t) ** 2 * a[axis] + 2 * (1 - t) * t * b[axis] + t * t * c[axis]
  for (let i = 0; i < 20; i++) {
    const t = (low + high) / 2
    if (at(0, t) < x) low = t
    else high = t
  }
  return at(1, low)
}

function getGardenHills({ width: w, horizon: b, groundHeight: g }) {
  return [
    [[0, b + 18], [w * 0.35, b - 34], [w * 0.65, b + 6], [w, b - 6]],
    [[0, b + 66], [w * 0.4, b + 14], [w * 0.72, b + 56], [w, b + 40]],
    [[0, g * 0.8], [w * 0.45, g * 0.72], [w, g * 0.81]],
  ]
}

// Đường cong nối hai điểm, giữ đúng độ dốc ở hai đầu nên không thấy chỗ nối.
function bridgeY(t, y0, slope0, y1, slope1, length) {
  const t2 = t * t
  const t3 = t2 * t
  return (
    (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * slope0 * length + (3 * t2 - 2 * t3) * y1 + (t3 - t2) * slope1 * length
  )
}

// Con suối chảy từ mép đồi ra phía trước, càng gần càng rộng. Trả về hàm cho biết tâm và nửa chiều rộng tại độ cao y.
function getStream(middleX, top, bottom, unit) {
  return (y) => {
    const t = Math.max(0, Math.min(1, (y - top) / (bottom - top)))
    return {
      x: middleX + Math.sin(t * 5.2 + 0.4) * 46 * unit * (0.35 + t) - t * 40 * unit,
      half: (2 + 7 * Math.min(1, t * 9) + 90 * t ** 1.35) * unit,
    }
  }
}

function streamPath(stream, top, bottom, extra) {
  const left = []
  const right = []
  for (let y = top; y <= bottom; y += 8) {
    const { x, half } = stream(y)
    left.push(`${(x - half - extra).toFixed(1)} ${y}`)
    right.unshift(`${(x + half + extra).toFixed(1)} ${y}`)
  }
  return `M${left.join('L')}L${right.join('L')}z`
}

function toPath(getY, from, to, bottom) {
  let d = `M${from} ${bottom}`
  for (let x = from; x < to; x += STEP) d += `L${x} ${getY(x).toFixed(1)}`
  return `${d}L${to} ${getY(to).toFixed(1)}V${bottom}z`
}

// month: { top, height, isPhone } của khung đồi "Tháng này". garden: layout của khu vườn lớn. scroll: đoạn đang lướt tới.
export function buildPanorama({ width, height, month, garden, scroll }) {
  const hills = month.isPhone ? PHONE_HILLS : WIDE_HILLS
  const view = month.isPhone ? [390, 412] : [1180, 392]
  const monthY = (index, x) => month.top + (getHillY(hills[index], (x / width) * view[0]) / view[1]) * month.height
  const gardenHills = getGardenHills(garden)
  const gardenY = (index, x) => curveY(gardenHills[index], Math.max(0, Math.min(garden.width, x)))
  const farGardenY = (x) => gardenY(0, x + scroll)

  const pan = getPan(width)
  const gap = pan - width
  const joined = (index) => {
    const y0 = monthY(index, width)
    const y1 = gardenY(index, 0)
    const slope0 = (y0 - monthY(index, width - 4)) / 4
    const slope1 = (gardenY(index, 4) - y1) / 4
    return (x) => {
      if (x <= width) return monthY(index, x)
      if (x >= pan) return gardenY(index, x - pan)
      return bridgeY((x - width) / gap, y0, slope0, y1, slope1, gap)
    }
  }
  const bottom = height + 2
  const u = Math.max(0.55, Math.min(1.1, garden.k)) // cỡ hình, bằng cỡ hình ở khu vườn lớn
  // Chỗ trên hai bờ: onLeft(0) là mép "Tháng này", onLeft(1) và onRight(0) là giữa suối, onRight(1) là mép khu vườn.
  const middleX = width + width * getBanks(width).left
  const onLeft = (ratio) => width + (middleX - width) * ratio
  const onRight = (ratio) => middleX + (pan - middleX) * ratio

  // Bờ trái là vườn hoa của tháng, bờ phải là khu vườn lớn.
  const streamTop = Math.round(joined(1)(middleX))
  const stream = getStream(middleX, streamTop, height, u)
  // Đồi gần nhất chỉ có ở "Tháng này" và dừng đúng ở lòng suối, nên màu đất hai bờ khác nhau là vì hai bờ khác nhau.
  const monthEnd = monthY(3, width)
  const front = (x) => (x <= width ? monthY(3, x) : monthEnd + Math.sin(((x - width) / gap) * 4) * 7 * u)
  let shore = ''
  for (let y = Math.round(monthEnd); y <= bottom; y += 8) shore += `L${stream(y).x.toFixed(1)} ${y}`
  const frontEdge = Math.round(stream(monthEnd).x)

  const bridgeY0 = Math.round(streamTop + (height - streamTop) * (month.isPhone ? 0.42 : 0.5))
  const bridgeAt = stream(bridgeY0)
  const bridgeScale = (bridgeAt.half + 34 * u) / 100
  const stone = (y, side) => {
    const { x, half } = stream(y)
    return { x: x + side * (half + 5 * u), y, scale: u * (0.5 + ((y - streamTop) / (height - streamTop)) * 0.9) }
  }
  const down = (ratio) => streamTop + (height - streamTop) * ratio
  const bushX = stream(down(0.86)).x - stream(down(0.86)).half - 44 * u
  const edge = 90 // vẽ dư hai bên để lúc kéo quá mép không hở
  // Đồi xa của hai cảnh khác nhau: lúc đầu đồi của khu vườn nấp dưới đồi của "Tháng này", quay tới đâu nhô lên tới đó.
  const xs = Array.from({ length: 60 }, (_, i) => (i / 59) * width)
  const monthTopY = Math.min(...xs.map((x) => monthY(0, x)))
  const gardenTopY = Math.min(...xs.map((x) => farGardenY(x)))
  const monthLowY = Math.max(...xs.map((x) => monthY(0, x)))
  const gardenLowY = Math.max(...xs.map((x) => farGardenY(x)))
  return {
    hideGarden: Math.max(0, monthLowY - gardenTopY) + 6,
    hideMonth: Math.max(0, gardenLowY - monthTopY) + 6,
    farMonth: toPath((x) => monthY(0, x), -edge, Math.round(width * 1.6), bottom),
    farGarden: toPath(farGardenY, -Math.round(width * 0.6), width + edge, bottom),
    middle: toPath(joined(1), -edge, pan + scroll + width + edge, bottom),
    near: toPath(joined(2), -edge, pan + scroll + width + edge, bottom),
    front: `${toPath(front, -edge, frontEdge, bottom).split('V')[0]}${shore}L${-edge} ${bottom}z`,
    bank: streamPath(stream, streamTop, bottom, 6 * u),
    water: streamPath(stream, streamTop, bottom, 0),
    flow: Array.from({ length: Math.floor((bottom - streamTop - 30) / 10) }, (_, i) => {
      const y = streamTop + 30 + i * 10
      return `${i ? 'L' : 'M'}${(stream(y).x + stream(y).half * 0.32).toFixed(1)} ${y}`
    }).join(''),
    shine: streamPath((y) => ({ x: stream(y).x - stream(y).half * 0.25, half: stream(y).half * 0.16 }), streamTop + 14, bottom, 0),
    // Chỗ của từng hình trên hai bờ, tên khớp với data-hill-prop trong PanoramaHills.jsx.
    props: {
      // Bờ trái: ba hàng hoa của tháng thưa dần thành nụ và mầm, không dừng đột ngột.
      budFar: { x: onLeft(0.16), y: joined(1)(onLeft(0.16)) + 4, scale: month.isPhone ? 0.44 : 0.62 },
      sproutFar: { x: onLeft(0.44), y: joined(1)(onLeft(0.44)) + 5, scale: month.isPhone ? 0.4 : 0.56 },
      budNear: { x: onLeft(0.2), y: joined(2)(onLeft(0.2)) + 5, scale: month.isPhone ? 0.46 : 0.76 },
      sproutNear: { x: onLeft(0.5), y: joined(2)(onLeft(0.5)) + 7, scale: month.isPhone ? 0.42 : 0.66 },
      budFront: { x: onLeft(0.05), y: front(onLeft(0.05)) + 8, scale: month.isPhone ? 0.5 : 0.95 },
      sproutFront: { x: onLeft(0.2), y: front(onLeft(0.2)) + 10, scale: month.isPhone ? 0.46 : 0.8 },
      // Bụi hoa nép sát bờ suối. Màn hình hẹp không đủ chỗ thì bỏ, để không che hai cây non ở hàng gần nhất.
      bushLeft: { x: bushX, y: down(0.86), scale: bushX - onLeft(0.2) > 66 * u ? u * 0.7 : 0 },
      flowersLeft: { x: onLeft(0.34), y: down(0.6), scale: u * 1.2 },
      // Suối và cầu
      ...Object.fromEntries(
        [[0.13, -1], [0.2, 1], [0.32, -1], [0.62, 1], [0.7, -1], [0.86, 1], [0.95, -1]].map(([ratio, side], i) => [`stone${i}`, stone(down(ratio), side)]),
      ),
      lily: { x: stream(down(0.74)).x + 14 * u, y: down(0.74), scale: u * 0.62 },
      bridge: { x: bridgeAt.x, y: bridgeY0, scale: bridgeScale },
      lampLeft: { x: bridgeAt.x - bridgeScale * 112, y: bridgeY0 + 12 * u, scale: u * 0.95 },
      lampRight: { x: bridgeAt.x + bridgeScale * 104, y: bridgeY0 + 12 * u, scale: u * 0.95 },
      // Bờ phải: cây và bụi hoa như ở khu vườn lớn.
      tree: { x: onRight(0.62), y: joined(2)(onRight(0.62)) - 4 * u, scale: u * 0.62 },
      bushRight: { x: stream(down(0.72)).x + stream(down(0.72)).half + 62 * u, y: down(0.72), scale: u * 0.85 },
      mushroom: { x: onRight(0.85), y: down(0.6), scale: u * 1.2 },
      flowersRight: { x: onRight(0.8), y: down(0.9), scale: u * 1.2 },
      tuft: { x: onRight(0.36), y: joined(1)(onRight(0.36)) + 26 * u, scale: u * 1.2 },
    },
  }
}
