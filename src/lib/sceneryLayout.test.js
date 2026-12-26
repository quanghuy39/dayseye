// Kiểm tra sceneryLayout.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getBigGardenLayout } from './bigGarden.js'
import { buildSpotValue, clampTo, fromRatio, near, okAt, resolveSceneryPositions, toRatio } from './sceneryLayout.js'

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
