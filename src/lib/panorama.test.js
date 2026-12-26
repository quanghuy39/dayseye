// Kiểm tra panorama.js và giai đoạn xây nhà kính. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { PHONE_HILLS, WIDE_HILLS } from './hillPaths.js'
import { getBigGardenLayout, getBigGardenProgress, getBigGardenWorldWidth } from './bigGarden.js'
import { getHillY } from './hills.js'
import { buildPanorama, getPan } from './panorama.js'

const SIZES = [
  [390, 844],
  [820, 1180],
  [1536, 695],
]

function parsePoints(d) {
  const pts = []
  const matches = d.matchAll(/[ML](-?[\d.]+)\s+(-?[\d.]+)/g)
  for (const m of matches) pts.push([Number(m[1]), Number(m[2])])
  return pts
}

function samplePathY(pts, targetX) {
  // Bỏ điểm đầu (chân màn hình) để chỉ xét mép trên của đồi.
  const top = pts.slice(1)
  let best = top[0]
  for (const pt of top) {
    if (Math.abs(pt[0] - targetX) < Math.abs(best[0] - targetX)) best = pt
  }
  return best[1]
}

function parseWaterBounds(d) {
  // Đọc bờ trái và bờ phải của đa giác suối.
  const pts = parsePoints(d)
  const byY = new Map()
  for (const [x, y] of pts) {
    const cur = byY.get(y)
    if (!cur) byY.set(y, { min: x, max: x })
    else {
      cur.min = Math.min(cur.min, x)
      cur.max = Math.max(cur.max, x)
    }
  }
  return (targetY) => {
    let bestY = null
    for (const y of byY.keys()) {
      if (bestY === null || Math.abs(y - targetY) < Math.abs(bestY - targetY)) bestY = y
    }
    return bestY !== null ? byY.get(bestY) : null
  }
}

function gardenCurveY(points, x) {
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

function getGardenHeightCss(vw, vh) {
  // Khớp với biến --garden-height trong src/index.css
  if (vw < 768) return Math.max(vh * 0.488, 400)
  if (vw < 1024) return Math.max(vh * 0.413, 340)
  if (vw < 1280) return Math.max(vh * 0.478, 340)
  return Math.max(vh * 0.436, 340)
}

function buildForSize(vw, vh, totalDays = 230) {
  const isPhone = vw < 768
  const sidebarWidth = isPhone ? 0 : 256
  const bottomInset = isPhone ? 148 : 0
  const width = getBigGardenWorldWidth(vw, vh, bottomInset)
  const garden = getBigGardenLayout({ width, height: vh, sidebarWidth, bottomInset, viewportWidth: vw, totalDays })
  const monthHeight = getGardenHeightCss(vw, vh)
  const month = { top: vh - monthHeight, height: monthHeight, isPhone }
  const result = buildPanorama({ width: vw, height: vh, month, garden, scroll: 0 })
  return { vw, vh, isPhone, month, garden, result, pan: getPan(vw) }
}

test('mép đồi dải nối trùng với hai cảnh ở hai đầu (<= 1px) và không gãy khúc', () => {
  for (const [vw, vh] of SIZES) {
    const { isPhone, month, garden, result, pan } = buildForSize(vw, vh)
    const hills = isPhone ? PHONE_HILLS : WIDE_HILLS
    const view = isPhone ? [390, 412] : [1180, 392]
    const monthY = (index, x) => month.top + (getHillY(hills[index], (x / vw) * view[0]) / view[1]) * month.height
    const gardenCurves = [
      [[0, garden.horizon + 18], [garden.width * 0.35, garden.horizon - 34], [garden.width * 0.65, garden.horizon + 6], [garden.width, garden.horizon - 6]],
      [[0, garden.horizon + 66], [garden.width * 0.4, garden.horizon + 14], [garden.width * 0.72, garden.horizon + 56], [garden.width, garden.horizon + 40]],
      [[0, garden.groundHeight * 0.8], [garden.width * 0.45, garden.groundHeight * 0.72], [garden.width, garden.groundHeight * 0.81]],
    ]

    for (const [key, index] of [['middle', 1], ['near', 2]]) {
      const pts = parsePoints(result[key])
      // Trùng ở đầu trái (x = vw)
      const leftD = Math.abs(samplePathY(pts, vw) - monthY(index, vw))
      assert.ok(leftD <= 1, `${key} left mismatch at ${vw}x${vh}: ${leftD.toFixed(2)}px`)

      // Trùng ở đầu phải (x = pan)
      const rightD = Math.abs(samplePathY(pts, pan) - gardenCurveY(gardenCurves[index], 0))
      assert.ok(rightD <= 1, `${key} right mismatch at ${vw}x${vh}: ${rightD.toFixed(2)}px`)

      // Không gãy khúc bất thường giữa hai điểm liền nhau trên mép đồi
      const topPts = pts.slice(1)
      for (let i = 1; i < topPts.length; i++) {
        const dx = Math.abs(topPts[i][0] - topPts[i - 1][0])
        const dy = Math.abs(topPts[i][1] - topPts[i - 1][1])
        if (dx > 0) {
          assert.ok(dy <= 22, `${key} kink at ${vw}x${vh} x=${topPts[i][0]}: dy=${dy.toFixed(1)}`)
        }
      }
    }
  }
})

test('mọi tên data-hill và data-hill-prop trong PanoramaHills.jsx đều có số liệu trong panorama.js', () => {
  const source = fs.readFileSync(new URL('../components/PanoramaHills.jsx', import.meta.url), 'utf8')
  const hillNames = [...source.matchAll(/data-hill="([^"]+)"/g)].map((m) => m[1])
  const propNames = [...source.matchAll(/<At\s+name="([^"]+)"/g)].map((m) => m[1])
  // Bao gồm cả mảng đá stone0..stone6
  for (const m of source.matchAll(/'(stone\d+)'/g)) propNames.push(m[1])

  assert.ok(hillNames.length > 0)
  assert.ok(propNames.length > 0)

  const { result } = buildForSize(1536, 695)
  for (const name of hillNames) {
    assert.equal(typeof result[name], 'string', `missing data-hill=${name}`)
    assert.ok(result[name].length > 10, `empty data-hill=${name}`)
  }
  for (const name of propNames) {
    const p = result.props[name]
    assert.ok(p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.scale), `missing data-hill-prop=${name}`)
  }
})

test('suối, cầu, cây không lọt vào màn hình lúc đứng yên; bụi hoa không nằm trong nước', () => {
  for (const [vw, vh] of SIZES) {
    const { result, pan } = buildForSize(vw, vh)
    const waterPts = parsePoints(result.water)
    const bankPts = parsePoints(result.bank)
    const minWaterX = Math.min(...waterPts.map((p) => p[0]))
    const maxWaterX = Math.max(...waterPts.map((p) => p[0]))
    const minBankX = Math.min(...bankPts.map((p) => p[0]))
    const maxBankX = Math.max(...bankPts.map((p) => p[0]))

    // Suối, cầu, cây phải nằm hẳn trong khoảng (vw, pan) — không lọt vào [0, vw] hoặc [pan, pan+vw].
    assert.ok(minBankX >= vw && maxBankX <= pan, `bank outside gap at ${vw}x${vh}: [${minBankX}, ${maxBankX}] vs (${vw}, ${pan})`)
    assert.ok(minWaterX >= vw && maxWaterX <= pan, `water outside gap at ${vw}x${vh}`)
    assert.ok(result.props.bridge.x > vw && result.props.bridge.x < pan, `bridge outside gap at ${vw}x${vh}`)
    assert.ok(result.props.tree.x > vw && result.props.tree.x < pan, `tree outside gap at ${vw}x${vh}`)

    // Bụi hoa trái/phải không nằm trong lòng nước suối.
    const waterAt = parseWaterBounds(result.water)
    const leftBounds = waterAt(result.props.bushLeft.y)
    const rightBounds = waterAt(result.props.bushRight.y)
    assert.ok(result.props.bushLeft.x < leftBounds.min, `bushLeft inside water at ${vw}x${vh}`)
    assert.ok(result.props.bushRight.x > rightBounds.max, `bushRight inside water at ${vw}x${vh}`)
  }
})

test('bụi hoa bên trái ẩn (scale = 0) hoặc không chạm cây non sproutFront', () => {
  const BUSH_HALF_WIDTH = 58
  const SPROUT_HALF_WIDTH = 26
  for (const [vw, vh] of SIZES) {
    const { result } = buildForSize(vw, vh)
    const { bushLeft, sproutFront } = result.props
    if (bushLeft.scale === 0) continue
    const minGap = BUSH_HALF_WIDTH * bushLeft.scale + SPROUT_HALF_WIDTH * sproutFront.scale
    const actualGap = Math.abs(bushLeft.x - sproutFront.x)
    assert.ok(
      actualGap > minGap,
      `bushLeft overlaps sproutFront at ${vw}x${vh}: gap=${actualGap.toFixed(1)} <= minGap=${minGap.toFixed(1)}`,
    )
  }
})

test('iPad dọc: budFront, sproutFront, sproutNear không chạm bờ suối và sproutNear không bị lampLeft che', () => {
  const ipadSizes = [
    [768, 1024],
    [810, 1080],
    [820, 1180],
    [834, 1194],
  ]
  for (const [vw, vh] of ipadSizes) {
    const { result } = buildForSize(vw, vh)
    const bankAt = parseWaterBounds(result.bank)
    for (const [name, halfWidth] of [['budFront', 18], ['sproutFront', 16], ['sproutNear', 16]]) {
      const p = result.props[name]
      const bounds = bankAt(p.y)
      assert.ok(bounds, `missing bank bounds at ${name}.y for ${vw}x${vh}`)
      assert.ok(
        p.x + halfWidth * p.scale < bounds.min,
        `${name} chạm bờ suối ở ${vw}x${vh}: right=${(p.x + halfWidth * p.scale).toFixed(1)} >= bankMin=${bounds.min.toFixed(1)}`,
      )
    }
    const { sproutNear, lampLeft } = result.props
    const sproutRight = sproutNear.x + 16 * sproutNear.scale
    const lampLeftEdge = lampLeft.x - 18 * lampLeft.scale
    assert.ok(
      sproutRight < lampLeftEdge,
      `sproutNear bị lampLeft che ở ${vw}x${vh}: sproutRight=${sproutRight.toFixed(1)} >= lampLeftEdge=${lampLeftEdge.toFixed(1)}`,
    )
  }
})

test('nhà kính đang xây đúng giai đoạn theo tổng số ngày viết', () => {
  const cases = [
    [0, 1, false],
    [19, 1, false],
    [20, 2, false],
    [39, 2, false],
    [40, 3, false],
    [59, 3, false],
    [60, null, true],
  ]
  for (const [days, expectedStep, expectedHasHouse] of cases) {
    const progress = getBigGardenProgress(days)
    assert.equal(progress.hasHouse, expectedHasHouse, `hasHouse mismatch at ${days} days`)
    if (!progress.hasHouse) {
      const step = Math.min(3, Math.floor(progress.totalDays / 20) + 1)
      assert.equal(step, expectedStep, `step mismatch at ${days} days`)
    }
  }
})
