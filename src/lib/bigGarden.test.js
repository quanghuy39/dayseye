// Kiểm tra bigGarden.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { filterRabbitPointsNearBench, getAppleRollTarget, getBigGardenLayout, getBigGardenProgress, getBigGardenWorldWidth, getRabbitPath, isInsidePondWater, isPerchOccluded, segmentHitsPond } from './bigGarden.js'
import { okAt } from './sceneryLayout.js'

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

test('thỏ đi vòng qua ao ở 5 cỡ màn hình khi tới ghế và quay về', () => {
  const sizes = [
    { width: 1920, height: 1080, sidebarWidth: 256 },
    { width: 1440, height: 900, sidebarWidth: 256 },
    { width: 1180, height: 820, sidebarWidth: 256 },
    { width: 820, height: 1180, sidebarWidth: 256 },
    { width: 390, height: 844, sidebarWidth: 0 },
  ]
  for (const size of sizes) {
    const bottomInset = size.width < 768 ? 148 : 0
    const worldWidth = getBigGardenWorldWidth(size.width, size.height, bottomInset)
    const layout = getBigGardenLayout({ width: worldWidth, height: size.height, sidebarWidth: size.sidebarWidth, bottomInset, totalDays: 365 })
    const stepX = Math.max(40, Math.round(layout.V / 10))
    const stepY = Math.max(30, Math.round((layout.groundHeight - layout.horizon) / 7))

    for (let x = layout.sidebarWidth + 40 * layout.k; x <= layout.sidebarWidth + layout.V - 40 * layout.k; x += stepX) {
      for (let y = layout.horizon + 80 * layout.k; y <= layout.groundHeight * 0.965; y += stepY) {
        if (!okAt('bench', x, y, layout)) continue
        const benchPt = { x, y: y - 18 * layout.k }
        for (const start of layout.rabbitAt) {
          for (const [from, to, label] of [[start, benchPt, 'đi'], [benchPt, start, 'về']]) {
            const path = getRabbitPath(from, to, layout)
            assert.ok(path.length >= 1)
            let prev = from
            for (const wp of path) {
              assert.equal(
                segmentHitsPond(prev, wp, layout.pond, 1.0),
                false,
                `thỏ băng qua ao (${label}) tại ${size.width}x${size.height} từ (${prev.x.toFixed(0)},${prev.y.toFixed(0)}) tới (${wp.x.toFixed(0)},${wp.y.toFixed(0)})`,
              )
              prev = wp
            }
          }
        }
      }
    }
  }
})

test('giỏ táo sát mép phải hoặc sát ao thì táo lăn vào trong và không rơi xuống nước', () => {
  const sizes = [
    { width: 1920, height: 1080, sidebarWidth: 256 },
    { width: 1440, height: 900, sidebarWidth: 256 },
    { width: 1180, height: 820, sidebarWidth: 256 },
    { width: 820, height: 1180, sidebarWidth: 256 },
    { width: 390, height: 844, sidebarWidth: 0 },
  ]
  for (const size of sizes) {
    const bottomInset = size.width < 768 ? 148 : 0
    const worldWidth = getBigGardenWorldWidth(size.width, size.height, bottomInset)
    const layout = getBigGardenLayout({ width: worldWidth, height: size.height, sidebarWidth: size.sidebarWidth, bottomInset, totalDays: 365 })
    const rightEdge = { x: layout.sidebarWidth + layout.V - 40 * layout.k, y: layout.groundHeight * 0.85 }
    const targetRight = getAppleRollTarget(rightEdge, layout)
    assert.equal(targetRight.dir, -1, `táo phải lăn sang trái ở mép phải (${size.width}x${size.height})`)
    assert.ok(targetRight.x <= layout.sidebarWidth + layout.V - 26 * layout.k)
    assert.equal(isInsidePondWater(targetRight.x, targetRight.y, layout.pond, 1.0), false)

    const nearPondLeft = { x: layout.pond.x - layout.pond.rx - 18 * layout.k, y: layout.pond.y }
    const targetPond = getAppleRollTarget(nearPondLeft, layout)
    assert.equal(targetPond.dir, -1, `táo sát bờ trái ao phải lăn sang trái (${size.width}x${size.height})`)
    assert.equal(isInsidePondWater(targetPond.x, targetPond.y, layout.pond, 1.0), false)
  }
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

test('điểm đậu chỉ thuộc đồ vật đang thật sự mở và đủ chỗ cho 3 bướm + 3 ong', () => {
  const milestones = [4, 14, 30, 60, 120]
  for (const totalDays of milestones) {
    const layout = getBigGardenLayout({ width: 1440, height: 900, sidebarWidth: 256, totalDays })
    assert.ok(layout.butterflyAt.length >= 6, `butterflyAt thiếu chỗ ở mốc ${totalDays}`)
    assert.ok(layout.beeAt.length >= 6, `beeAt thiếu chỗ ở mốc ${totalDays}`)

    for (const pt of [...layout.butterflyAt, ...layout.beeAt]) {
      assert.ok(pt.owner, `thiếu owner ở mốc ${totalDays}`)
      if (totalDays < 14) assert.ok(!pt.owner.startsWith('bush:'), `không được đậu bụi hoa ở mốc ${totalDays}`)
      if (totalDays < 30) assert.notEqual(pt.owner, 'pond', `không được đậu ao ở mốc ${totalDays}`)
      if (totalDays < 60) assert.notEqual(pt.owner, 'house', `không được đậu nhà kính đang xây ở mốc ${totalDays}`)
    }
    for (const pt of layout.birdAt) {
      if (pt === 'seat') {
        assert.ok(totalDays >= 120, `không được có ghế xích đu ở mốc ${totalDays}`)
        continue
      }
      assert.ok(pt.owner, `chim thiếu owner ở mốc ${totalDays}`)
      if (totalDays < 60) assert.notEqual(pt.owner, 'house')
      if (totalDays < 120) assert.notEqual(pt.owner, 'tree')
    }
  }
})

test('filterRabbitPointsNearBench loại điểm sát ghế cả ở chỗ mặc định và sau khi kéo', () => {
  const layout = getBigGardenLayout({ width: 1440, height: 900, sidebarWidth: 256, totalDays: 120 })
  const target = layout.rabbitAt[0]
  const filtered = filterRabbitPointsNearBench(layout.rabbitAt, { x: target.x + 10, y: target.y + 5 }, layout.k)
  assert.ok(!filtered.includes(target))
  assert.ok(filtered.length > 0)
})

test('isPerchOccluded loại điểm đậu bị nhà kính, cây lớn, ao hoặc ghế gỗ che và vẫn đủ chỗ cho 3 bướm + 3 ong', () => {
  const full = getBigGardenLayout({ width: 1440, height: 900, sidebarWidth: 256, totalDays: 365 })
  assert.ok(full.butterflyAt.length >= 6)
  assert.ok(full.beeAt.length >= 6)
  for (const pt of [...full.butterflyAt, ...full.beeAt]) {
    if (pt.owner?.startsWith('prop:') || pt.owner?.startsWith('tuft:')) {
      assert.equal(isPerchOccluded(pt, full), false, `điểm ${pt.owner} đang bị che ở mốc 365`)
    }
  }
  const behindHouse = { x: full.house.x + 100 * full.house.scale, y: full.house.y - 60 * full.house.scale }
  assert.equal(isPerchOccluded(behindHouse, full), true)
  const behindTree = { x: full.tree.x - 10, y: full.tree.y - 100 }
  assert.equal(isPerchOccluded(behindTree, full), true)
  const underBench = { x: 500, y: 700 }
  assert.equal(isPerchOccluded(underBench, full, { x: 500, y: 716 }), true)
})
