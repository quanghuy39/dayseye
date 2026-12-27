// Kiểm tra các hàm thuần trong homePairScenes.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  HOME_PAIR_RADIUS,
  PHONE_GUEST_SCALE,
  findNearestHomePartner,
  getHomePairRadius,
  isWaitingForDragged,
  pickHomePairStage,
  pickNearestDropSpot,
} from './homePairScenes.js'

const sampleSpots = [
  { key: '2026-12-01', type: 'flower', x: 340, y: 120 },
  { key: '2026-12-02', type: 'bud', x: 460, y: 120 },
  { key: '2026-12-03', type: 'leaf', x: 580, y: 120 },
  { key: '2026-12-04', type: 'sprout', x: 700, y: 130 },
  { key: 'sau-2026-12-01', type: 'ground', x: 400, y: 185 },
  { key: 'sau-2026-12-02', type: 'ground', x: 520, y: 185 },
  { key: 'sau-2026-12-03', type: 'ground', x: 640, y: 185 },
]

test('getHomePairRadius thu nhỏ theo cỡ con vật trên điện thoại', () => {
  assert.equal(getHomePairRadius(false), HOME_PAIR_RADIUS)
  assert.ok(Math.abs(getHomePairRadius(true) - HOME_PAIR_RADIUS * PHONE_GUEST_SCALE) < 0.001)
})

test('isWaitingForDragged kiểm tra bán kính đợi bằng gấp đôi bán kính ghép', () => {
  const dragged = { kind: 'butterfly', x: 400, y: 120 }
  const nearDesktop = { kind: 'bee', x: 530, y: 120 } // cách 130px <= 140px
  const farDesktop = { kind: 'bee', x: 550, y: 120 } // cách 150px > 140px
  assert.equal(isWaitingForDragged(nearDesktop, dragged, false), true)
  assert.equal(isWaitingForDragged(farDesktop, dragged, false), false)
  // Trên điện thoại: bán kính đợi = 70 * 0.68 * 2 = 95.2px
  assert.equal(isWaitingForDragged({ kind: 'bee', x: 490, y: 120 }, dragged, true), true)
  assert.equal(isWaitingForDragged({ kind: 'bee', x: 500, y: 120 }, dragged, true), false)
  // Bỏ qua con đang bay, đang kéo hoặc đang diễn cảnh
  assert.equal(isWaitingForDragged({ kind: 'bee', x: 410, y: 120, path: {} }, dragged, false), false)
  assert.equal(isWaitingForDragged(dragged, dragged, false), false)
})

test('findNearestHomePartner bỏ qua con đang bay, kéo hoặc diễn cảnh', () => {
  const dragged = { kind: 'butterfly', x: 400, y: 120 }
  const guests = [
    dragged,
    { kind: 'bee', x: 405, y: 120, path: {} },
    { kind: 'bird', x: 408, y: 120, dragging: true },
    { kind: 'rabbit', x: 410, y: 120, inScene: true },
    { kind: 'snail', x: 500, y: 120 },
    { kind: 'bee', x: 435, y: 120 },
  ]
  assert.equal(findNearestHomePartner(dragged, guests, 400, 120, false)?.kind, 'bee')
  // Ở điện thoại bán kính ~47.6px, khoảng cách 55px phải là null.
  const farPhone = [{ kind: 'bee', x: 455, y: 120 }]
  assert.equal(findNearestHomePartner(dragged, farPhone, 400, 120, true), null)
  assert.equal(findNearestHomePartner(dragged, farPhone, 400, 120, false)?.kind, 'bee')
})

test('pickNearestDropSpot ưu tiên cây cho bướm/ong và chỉ đất cho chim/thỏ/ốc sên', () => {
  const bf = pickNearestDropSpot('butterfly', 575, 110, sampleSpots, [])
  assert.equal(bf?.key, '2026-12-03')

  const beeNoPlant = pickNearestDropSpot('bee', 515, 180, sampleSpots, [
    '2026-12-01',
    '2026-12-02',
    '2026-12-03',
    '2026-12-04',
  ])
  assert.equal(beeNoPlant?.key, 'sau-2026-12-02')

  const bird = pickNearestDropSpot('bird', 340, 120, sampleSpots, ['sau-2026-12-01'])
  assert.equal(bird?.key, 'sau-2026-12-02')

  const rabbit = pickNearestDropSpot('rabbit', 640, 180, sampleSpots, [])
  assert.equal(rabbit?.key, 'sau-2026-12-03')

  const snail = pickNearestDropSpot('snail', 405, 190, sampleSpots, [])
  assert.equal(snail?.key, 'sau-2026-12-01')

  // Đầu tháng chỉ có 1 ngày viết (1 mầm, không có đất)
  const oneDay = [{ key: '2026-12-01', type: 'sprout', x: 400, y: 140 }]
  assert.equal(pickNearestDropSpot('butterfly', 500, 100, oneDay, [])?.key, '2026-12-01')
  assert.equal(pickNearestDropSpot('bird', 500, 100, oneDay, []), null)
})

test('pickHomePairStage giữ orbit không bay lên che câu hỏi và xử lý 4 kiểu còn lại', () => {
  const orbit = pickHomePairStage('orbit', 500, -40, sampleSpots, {
    isPhone: false,
    gardenWidth: 1440,
    gardenHeight: 320,
  })
  assert.ok(orbit.cy >= 76)
  assert.ok(orbit.cy <= 320 - 24)

  const bfSnail = pickHomePairStage('bf-snail', 520, 100, sampleSpots, { isPhone: false })
  assert.equal(bfSnail?.spot.key, 'sau-2026-12-02')

  const birdRabbit = pickHomePairStage('bird-rabbit', 400, 180, sampleSpots, { isPhone: false })
  assert.equal(birdRabbit?.startSpot.key, 'sau-2026-12-01')
  assert.equal(birdRabbit?.hopSpot?.key, 'sau-2026-12-02')

  // Chỉ có 1 khoảng trống trên đất -> hopSpot là null (thỏ nhún tại chỗ)
  const singleGround = [{ key: 'sau-1', type: 'ground', x: 400, y: 180 }]
  const bounceOnly = pickHomePairStage('bird-rabbit', 400, 180, singleGround, { isPhone: true })
  assert.equal(bounceOnly?.startSpot.key, 'sau-1')
  assert.equal(bounceOnly?.hopSpot, null)

  const rabbitNose = pickHomePairStage('rabbit-nose', 520, 180, sampleSpots, { isPhone: false })
  assert.ok(rabbitNose.a.x < rabbitNose.b.x)

  const friendly = pickHomePairStage('friendly', 520, 180, sampleSpots, { isPhone: true })
  assert.ok(friendly.a.x < friendly.b.x)
})
