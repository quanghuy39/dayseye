// Kiểm tra sceneryLayout.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getBigGardenLayout, getBigGardenWorldWidth } from './bigGarden.js'
import { buildSpotValue, clampTo, fromRatio, getDefaultPositions, near, okAt, resolveSceneryPositions, toRatio } from './sceneryLayout.js'

const layout = getBigGardenLayout({ width: 1440, height: 900, sidebarWidth: 256, bottomInset: 0, totalDays: 365 })

test('chuyển đổi tỉ lệ toRatio/fromRatio không phụ thuộc sidebarWidth', () => {
  const ratio = toRatio(layout.sidebarWidth + layout.V * 0.35, layout.groundHeight * 0.82, layout)
  assert.equal(ratio.x, 0.35)
  assert.equal(ratio.y, 0.82)

  const px = fromRatio(ratio, layout)
  assert.ok(Math.abs(px.x - (layout.sidebarWidth + layout.V * 0.35)) < 1)
  assert.ok(Math.abs(px.y - layout.groundHeight * 0.82) < 1)
})

test('clampTo giữ cầu vồng ngang và khinh khí cầu trên trời', () => {
  const [rx, ry] = clampTo('rainbow', 50, 100, layout)
  assert.ok(rx >= layout.sidebarWidth + 40 * layout.k)
  assert.equal(ry, layout.horizon + 46)

  const [, by] = clampTo('balloon', layout.sidebarWidth + 200, 999, layout)
  assert.ok(by <= layout.horizon - 20)
})

test('thả cảnh vật vào ao sen hoặc nhà kính thì bị chặn và near dịch sang chỗ trống', () => {
  assert.equal(okAt('jar', layout.pond.x, layout.pond.y, layout), false)
  assert.equal(okAt('jar', layout.house.x, layout.house.y - 40, layout), false)
  assert.equal(okAt('balloon', layout.house.x, layout.horizon - 40, layout), false)

  const [nx, ny] = near('jar', layout.pond.x, layout.pond.y, layout)
  assert.equal(okAt('jar', nx, ny, layout), true)
})

test('buildSpotValue tạo object cho món đơn và mảng 4 phần tử cho đèn lồng', () => {
  const single = buildSpotValue('bench', layout.sidebarWidth + layout.V * 0.2, layout.groundHeight * 0.88, layout)
  assert.equal(typeof single, 'object')
  assert.equal(Array.isArray(single), false)
  assert.ok(JSON.stringify(single).length <= 400)

  const lanterns = buildSpotValue('lantern:2', layout.sidebarWidth + layout.V * 0.33, layout.groundHeight * 0.9, layout)
  assert.equal(Array.isArray(lanterns), true)
  assert.equal(lanterns.length, 4)
  assert.equal(lanterns[2].x, 0.33)
  assert.ok(JSON.stringify(lanterns).length <= 400)
})

test('resolveSceneryPositions tự dịch món bị rơi vào ao khi đổi cỡ màn hình mà không sửa spot gốc', () => {
  const spots = { jar: { x: 0.77, y: 0.84 } } // ngay giữa ao
  const resolved = resolveSceneryPositions(layout, spots, ['jar'])
  assert.equal(okAt('jar', resolved.jar.x, resolved.jar.y, layout), true)
  assert.deepEqual(spots.jar, { x: 0.77, y: 0.84 })
})

test('okAt chặn cả viền đá và bụi lau sát ao sen', () => {
  const { pond, k } = layout
  // Viền đá trái/phải và bụi lau (±186 * 1.08 ≈ 201 * k)
  assert.equal(okAt('mailbox', pond.x - 210 * k, pond.y, layout), false)
  assert.equal(okAt('mailbox', pond.x + 210 * k, pond.y, layout), false)
  assert.equal(okAt('jar', pond.x - 190 * k, pond.y + 18 * k, layout), false)
  assert.equal(okAt('jar', pond.x + 190 * k, pond.y + 18 * k, layout), false)
  // Phía trên/dưới viền đá
  assert.equal(okAt('bench', pond.x, pond.y - 95 * k, layout), false)
  assert.equal(okAt('bench', pond.x, pond.y + 98 * k, layout), false)
})

test('mọi vị trí mặc định của 8 cảnh vật đều hợp lệ ở cả 7 cỡ màn hình', () => {
  const sizes = [
    [1440, 900],
    [1180, 820],
    [820, 1180],
    [390, 844],
    [1920, 1080],
    [1536, 695],
    [1280, 620],
  ]
  for (const [vw, vh] of sizes) {
    const sidebarWidth = vw >= 768 ? 256 : 0
    const bottomInset = vw >= 768 ? 0 : 148
    const width = getBigGardenWorldWidth(vw, vh, bottomInset)
    const curLayout = getBigGardenLayout({ width, height: vh, sidebarWidth, bottomInset, totalDays: 365 })
    const defaults = getDefaultPositions(curLayout)
    for (const [key, pt] of Object.entries(defaults)) {
      assert.equal(okAt(key, pt.x, pt.y, curLayout), true, `default ${key} invalid at ${vw}x${vh}`)
    }
  }
})

test('không thả được cảnh vật lên chỗ nhà kính đang xây (chưa đủ 60 ngày)', () => {
  const siteLayout = getBigGardenLayout({ width: 1440, height: 900, sidebarWidth: 256, bottomInset: 0, totalDays: 12 })
  assert.equal(siteLayout.progress.hasHouse, false)
  assert.equal(okAt('jar', siteLayout.house.x, siteLayout.house.y, siteLayout), false)
  assert.equal(okAt('bench', siteLayout.house.x + 80 * siteLayout.k, siteLayout.house.y - 20 * siteLayout.k, siteLayout), false)
  // Khinh khí cầu bay trên trời nên không vướng công trường thấp.
  assert.equal(okAt('balloon', siteLayout.house.x, siteLayout.horizon - 40, siteLayout), true)
})
