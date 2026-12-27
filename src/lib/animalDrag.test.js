// Kiểm tra các hàm thuần trong animalDrag.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  findNearestPartner,
  findValidPairStage,
  getBirdRabbitHopTarget,
  getValidDropPoint,
  isValidGroundSpot,
  isValidRabbitSpot,
  isWaitingForDraggedActor,
  pickDragSceneType,
} from './animalDrag.js'
import { getBigGardenLayout, isInsidePondWater, segmentHitsPond } from './bigGarden.js'

const layout1440 = getBigGardenLayout({ width: 1440, height: 900, sidebarWidth: 256, totalDays: 120 })

test('isWaitingForDraggedActor kiểm tra khoảng gấp đôi bán kính ghép (140 * k)', () => {
  const dragged = { id: 'bf1', kind: 'butterfly', x: 500, y: 500 }
  assert.equal(isWaitingForDraggedActor({ id: 'bee1', x: 630, y: 500 }, dragged, 1), true)
  assert.equal(isWaitingForDraggedActor({ id: 'bee2', x: 650, y: 500 }, dragged, 1), false)
  assert.equal(isWaitingForDraggedActor({ id: 'bee3', x: 580, y: 500 }, dragged, 0.5), false)
  assert.equal(isWaitingForDraggedActor({ id: 'bee4', x: 560, y: 500 }, dragged, 0.5), true)
  assert.equal(isWaitingForDraggedActor({ id: 'bee5', x: 510, y: 500, m: { t: 0.2 } }, dragged, 1), false)
  assert.equal(isWaitingForDraggedActor(dragged, dragged, 1), false)
})

test('findNearestPartner chọn con rảnh gần nhất trong bán kính 70 * k', () => {
  const dragged = { id: 'bf1', kind: 'butterfly', x: 500, y: 500 }
  const actors = [
    dragged,
    { id: 'busy', kind: 'bee', x: 510, y: 500, m: { t: 0.5 } },
    { id: 'scripted', kind: 'bird', x: 505, y: 505, scr: { t: 1 } },
    { id: 'far', kind: 'snail', x: 600, y: 500 },
    { id: 'near1', kind: 'bee', x: 550, y: 500 },
    { id: 'near2', kind: 'rabbit', x: 530, y: 500 },
  ]
  const found = findNearestPartner(dragged, actors, 500, 500, 1)
  assert.equal(found?.id, 'near2')
  assert.equal(findNearestPartner(dragged, actors, 100, 100, 1), null)
})

test('pickDragSceneType trả đúng cảnh cho đủ 15 cặp (cả cùng loài) của 5 loài', () => {
  const expected = [
    ['butterfly', 'butterfly', 'orbit'],
    ['butterfly', 'bee', 'orbit'],
    ['bee', 'bee', 'orbit'],
    ['butterfly', 'snail', 'bf-snail'],
    ['bird', 'rabbit', 'bird-rabbit'],
    ['rabbit', 'rabbit', 'rabbit-nose'],
    ['butterfly', 'bird', 'friendly'],
    ['butterfly', 'rabbit', 'friendly'],
    ['bee', 'snail', 'friendly'],
    ['bee', 'bird', 'friendly'],
    ['bee', 'rabbit', 'friendly'],
    ['snail', 'snail', 'friendly'],
    ['snail', 'bird', 'friendly'],
    ['snail', 'rabbit', 'friendly'],
    ['bird', 'bird', 'friendly'],
  ]
  for (const [a, b, scene] of expected) {
    assert.equal(pickDragSceneType(a, b), scene, `${a} + ${b}`)
    assert.equal(pickDragSceneType(b, a), scene, `${b} + ${a}`)
  }
})

test('getValidDropPoint đưa thỏ ra khỏi ao, nhà kính, ngoài bãi cỏ và ốc sên về đúng đường bò', () => {
  const onPond = getValidDropPoint('rabbit', layout1440.pond.x, layout1440.pond.y, layout1440)
  assert.equal(isInsidePondWater(onPond.x, onPond.y, layout1440.pond, 1.0), false)
  assert.equal(isValidRabbitSpot(onPond.x, onPond.y, layout1440), true)

  const onHouse = getValidDropPoint('rabbit', layout1440.house.x, layout1440.house.y - 60, layout1440)
  assert.equal(isValidRabbitSpot(onHouse.x, onHouse.y, layout1440), true)

  const offScreen = getValidDropPoint('rabbit', 10, 10, layout1440)
  assert.equal(isValidRabbitSpot(offScreen.x, offScreen.y, layout1440), true)

  const snailRight = getValidDropPoint('snail', 9999, 100, layout1440)
  assert.equal(snailRight.x, layout1440.snailBounds.maxX)
  assert.equal(snailRight.y, layout1440.snailBounds.y)
})

test('findValidPairStage bảo đảm cả hai con đều không nằm trên ao hoặc trong nhà kính', () => {
  const gap = 28 * layout1440.k
  const aroundPond = [
    { x: layout1440.pond.x, y: layout1440.pond.y },
    { x: layout1440.pond.x - layout1440.pond.rx, y: layout1440.pond.y },
    { x: layout1440.pond.x + layout1440.pond.rx, y: layout1440.pond.y },
    { x: layout1440.house.x, y: layout1440.house.y - 40 },
  ]
  for (const p of aroundPond) {
    const stage = findValidPairStage(p.x, p.y, gap, layout1440)
    assert.equal(isValidGroundSpot(stage.a.x, stage.a.y, layout1440), true)
    assert.equal(isValidGroundSpot(stage.b.x, stage.b.y, layout1440), true)
  }

  // Khi có ốc sên, giữ ốc sên ở đường bò và bạn đứng bên cạnh hợp lệ.
  const snailStage = findValidPairStage(500, 600, gap, layout1440, {
    anchorSnail: { x: layout1440.snailBounds.maxX, y: layout1440.snailBounds.y },
  })
  assert.equal(snailStage.a.y, layout1440.snailBounds.y)
  assert.equal(snailStage.b.y, layout1440.snailBounds.y)
})

test('getValidDropPoint cho chim chọn ghế xích đu khi thả gần ghế trống', () => {
  const seatPt = { x: layout1440.swingPivot.x, y: layout1440.swingPivot.y + layout1440.swingPivot.length - 2 }
  const picked = getValidDropPoint('bird', seatPt.x + 15, seatPt.y, layout1440, { allowSeat: true, seatPt })
  assert.equal(picked, 'seat')
  const busySeat = getValidDropPoint('bird', seatPt.x + 15, seatPt.y, layout1440, { allowSeat: false, seatPt })
  assert.notEqual(busySeat, 'seat')
})

test('getValidDropPoint bỏ qua điểm đậu nấm bị ghế gỗ che, kéo ghế đi thì chọn lại được', () => {
  const mush = layout1440.butterflyAt.find((pt) => pt.owner?.startsWith('prop:'))
  assert.ok(mush)
  const benchOnMush = { x: mush.x, y: mush.y + 16 * layout1440.k }
  const blocked = getValidDropPoint('butterfly', mush.x, mush.y, layout1440, { benchPt: benchOnMush })
  assert.notEqual(blocked.owner, mush.owner)
  const free = getValidDropPoint('butterfly', mush.x, mush.y, layout1440, { benchPt: { x: 100, y: 100 } })
  assert.equal(free.owner, mush.owner)
})

test('getBirdRabbitHopTarget chọn đường nhảy không vào ao và không ra ngoài màn hình', () => {
  const pts = [
    { x: layout1440.P(0.1), y: layout1440.groundHeight * 0.85 },
    { x: layout1440.P(0.48), y: layout1440.groundHeight * 0.84 },
    { x: layout1440.P(0.95), y: layout1440.groundHeight * 0.85 },
  ]
  for (const p of pts) {
    const start = getValidDropPoint('rabbit', p.x, p.y, layout1440)
    const t = getBirdRabbitHopTarget(start.x, start.y, layout1440)
    assert.ok(t.x >= layout1440.sidebarWidth + 40 * layout1440.k)
    assert.ok(t.x <= layout1440.sidebarWidth + layout1440.V - 40 * layout1440.k)
    assert.equal(segmentHitsPond(start, t, layout1440.pond, 1.0), false)
  }
})
