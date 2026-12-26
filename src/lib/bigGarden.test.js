// Kiểm tra bigGarden.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getBigGardenLayout, getBigGardenProgress, getBigGardenWorldWidth, isInsidePondWater } from './bigGarden.js'

test('chiều rộng cảnh khu vườn lớn lướt ngang trên màn hình hẹp hoặc dọc', () => {
  assert.equal(getBigGardenWorldWidth(390, 844, 148), Math.round((844 - 148) * 1.3))
  assert.equal(getBigGardenWorldWidth(360, 640, 148), Math.round((640 - 148) * 1.3))
  assert.equal(getBigGardenWorldWidth(820, 1180, 0), Math.round(1180 * 1.3))
  assert.equal(getBigGardenWorldWidth(1180, 820, 0), 1180)
  assert.equal(getBigGardenWorldWidth(1440, 900, 0), 1440)
  assert.equal(getBigGardenWorldWidth(1920, 1080, 0), 1920)
})

test('các mốc mở khóa của khu vườn lớn (14, 30, 60, 120, 365)', () => {
  assert.deepEqual(getBigGardenProgress(0), {
    totalDays: 0, hasBush: false, hasPond: false, hasHouse: false, hasTree: false, hasMill: false,
    next: { days: 14, label: 'bụi hoa' }, remaining: 14, percent: 4,
  })
  assert.equal(getBigGardenProgress(13).hasBush, false)
  assert.equal(getBigGardenProgress(13).remaining, 1)
  assert.equal(getBigGardenProgress(14).hasBush, true)
  assert.equal(getBigGardenProgress(14).hasPond, false)
  assert.equal(getBigGardenProgress(29).remaining, 1)
  assert.equal(getBigGardenProgress(30).hasPond, true)
  assert.equal(getBigGardenProgress(59).hasHouse, false)
  assert.equal(getBigGardenProgress(60).hasHouse, true)
  assert.equal(getBigGardenProgress(119).hasTree, false)
  assert.equal(getBigGardenProgress(120).hasTree, true)
  assert.equal(getBigGardenProgress(364).hasMill, false)
  assert.equal(getBigGardenProgress(364).remaining, 1)
  const full = getBigGardenProgress(365)
  assert.equal(full.hasMill, true)
  assert.equal(full.next, null)
  assert.equal(full.remaining, 0)
  assert.equal(full.percent, 100)
})

test('giảm tổng số ngày (khi xóa bài) thì món tự ẩn lại', () => {
  assert.equal(getBigGardenProgress(60).hasHouse, true)
  assert.equal(getBigGardenProgress(59).hasHouse, false)
})

test('không có điểm đứng/đậu nào của chim, thỏ, ốc sên nằm trên mặt nước ao ở cả 5 cỡ màn hình', () => {
  const sizes = [
    { width: 1920, height: 1080, sidebarWidth: 256 },
    { width: 1440, height: 900, sidebarWidth: 256 },
    { width: 1180, height: 820, sidebarWidth: 256 },
    { width: 820, height: 1180, sidebarWidth: 256 },
    { width: 390, height: 844, sidebarWidth: 0 },
    { width: 360, height: 640, sidebarWidth: 0 },
  ]
  for (const size of sizes) {
    const bottomInset = size.width < 768 ? 148 : 0
    const worldWidth = getBigGardenWorldWidth(size.width, size.height, bottomInset)
    const layout = getBigGardenLayout({ width: worldWidth, height: size.height, sidebarWidth: size.sidebarWidth, bottomInset, totalDays: 365 })
    if (size.width <= 390) {
      const limitY = size.height - bottomInset + 10
      assert.ok(layout.snailBounds.y < limitY, `snail too low: ${layout.snailBounds.y}`)
      assert.ok(layout.rabbitAt.every((pt) => pt.y < limitY), 'rabbit too low on phone')
      assert.ok(layout.pond.y + 98 * layout.pond.scale < limitY + 12, `pond bridge too low: ${layout.pond.y + 98 * layout.pond.scale}`)
      // Hoa trên nóc nhà kính (y - 160 * scale) phải thấp hơn vùng hàng nút phía trên.
      const roofFlowerTop = layout.house.y - 160 * layout.house.scale
      assert.ok(roofFlowerTop > 180, `house roof too high at ${size.width}x${size.height}: ${roofFlowerTop}`)
    }
    for (const pt of layout.birdAt) {
      if (pt === 'seat') continue
      assert.equal(isInsidePondWater(pt.x, pt.y, layout.pond), false, `bird inside pond at ${size.width}x${size.height}`)
    }
    for (const pt of layout.rabbitAt) {
      assert.equal(isInsidePondWater(pt.x, pt.y, layout.pond), false, `rabbit inside pond at ${size.width}x${size.height}`)
    }
    // Đường nhảy giữa bất kỳ 2 điểm nào của thỏ cũng không băng qua mặt ao.
    for (let i = 0; i < layout.rabbitAt.length; i++) {
      for (let j = i + 1; j < layout.rabbitAt.length; j++) {
        const a = layout.rabbitAt[i]
        const b = layout.rabbitAt[j]
        for (let step = 0; step <= 20; step++) {
          const t = step / 20
          const x = a.x + (b.x - a.x) * t
          const y = a.y + (b.y - a.y) * t
          assert.equal(isInsidePondWater(x, y, layout.pond, 1.0), false, `rabbit jump crosses pond at ${size.width}x${size.height}`)
        }
      }
    }
    const { minX, maxX, y } = layout.snailBounds
    for (let x = minX; x <= maxX; x += 10) {
      assert.equal(isInsidePondWater(x, y, layout.pond), false, `snail inside pond at ${size.width}x${size.height} x=${x}`)
    }
    assert.ok(layout.props.length > 0, `props should exist at ${size.width}x${size.height}`)
    for (const prop of layout.props) {
      assert.equal(isInsidePondWater(prop.x, prop.y, layout.pond, 1.24), false, `prop inside pond at ${size.width}x${size.height}`)
    }
  }
})
