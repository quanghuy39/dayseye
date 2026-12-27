// Kiểm tra guideList.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  getExistingIntroCopy,
  getExistingUserAutoSeen,
  getIntroSteps,
  GUIDE_KEYS,
  mergeSeenIds,
  pickDraggableSceneryKey,
  pickNextFeatureGuide,
} from './guideList.js'

test('getIntroSteps bỏ qua chỗ đã dùng với tài khoản cũ, giữ đủ 3 khi xem lại', () => {
  assert.equal(getIntroSteps({}).length, 3)
  assert.deepEqual(
    getIntroSteps({ hasAnsweredAny: true }).map((s) => s.key),
    ['letter', 'dots'],
  )
  assert.deepEqual(
    getIntroSteps({ hasSentAnyLetter: true }).map((s) => s.key),
    ['ask', 'dots'],
  )
  assert.deepEqual(
    getIntroSteps({ hasAnsweredAny: true, hasSentAnyLetter: true }).map((s) => s.key),
    ['dots'],
  )
  assert.equal(getIntroSteps({ hasAnsweredAny: true, hasSentAnyLetter: true, includeUsed: true }).length, 3)
})

test('getExistingIntroCopy ghi đúng số chỗ còn lại', () => {
  assert.match(getExistingIntroCopy(1).text, /1 chỗ này/)
  assert.match(getExistingIntroCopy(2).text, /2 chỗ này/)
  assert.match(getExistingIntroCopy(3).text, /3 chỗ này/)
})

test('getExistingUserAutoSeen đánh dấu sẵn các chức năng đã mở để không báo Mới mở sai', () => {
  const seen = getExistingUserAutoSeen({
    totalDays: 65,
    hasAnsweredAny: true,
    hasSentAnyLetter: false,
    hasWaterableDay: false,
    hasDueLetter: false,
    hasBouquetCard: false,
    hasShownAnimal: true,
    hasDraggableScenery: false,
    hasRareColor: false,
    canAffordFirstAnimal: true,
    hasBoughtAnimal: false,
  })
  assert.ok(seen.includes(GUIDE_KEYS.WELCOME))
  assert.ok(seen.includes(GUIDE_KEYS.EXISTING_INTRO))
  assert.ok(seen.includes(GUIDE_KEYS.PAGE_QUESTION))
  assert.ok(!seen.includes(GUIDE_KEYS.PAGE_LETTERS))
  assert.ok(seen.includes(GUIDE_KEYS.FEAT_MEMORIES))
  assert.ok(seen.includes(GUIDE_KEYS.FEAT_POND))
  assert.ok(seen.includes(GUIDE_KEYS.FEAT_GREENHOUSE))
  assert.ok(!seen.includes(GUIDE_KEYS.FEAT_TREE))
  assert.ok(seen.includes(GUIDE_KEYS.FEAT_ANIMAL))
  assert.ok(seen.includes(GUIDE_KEYS.FEAT_SHOP))
})

test('pickNextFeatureGuide tuân thủ thứ tự ưu tiên và đợi tới khi sang Khu vườn lớn', () => {
  const base = { totalDays: 60, hasWaterableDay: true, hasDueLetter: true, homeView: 'month', isPhone: false }
  assert.equal(pickNextFeatureGuide([], base)?.id, GUIDE_KEYS.FEAT_WATER)
  assert.equal(pickNextFeatureGuide([GUIDE_KEYS.FEAT_WATER], base)?.id, GUIDE_KEYS.FEAT_DUE_LETTER)

  // Khi đang ở "Tháng này", bỏ qua ao/nhà kính và chỉ dẫn nào ở Khu vườn lớn
  const onlyGarden = { totalDays: 60, hasAnyLetter: true, homeView: 'month', isPhone: false }
  assert.equal(pickNextFeatureGuide([], onlyGarden)?.id, GUIDE_KEYS.FEAT_MEMORIES)
  assert.equal(pickNextFeatureGuide([GUIDE_KEYS.FEAT_MEMORIES], onlyGarden), null)

  // Sang Khu vườn lớn thì hiện đúng ao sen trước rồi tới nhà kính
  const onGarden = { totalDays: 60, hasAnyLetter: true, homeView: 'garden', isPhone: false }
  assert.equal(pickNextFeatureGuide([GUIDE_KEYS.FEAT_MEMORIES], onGarden)?.id, GUIDE_KEYS.FEAT_POND)
  assert.equal(pickNextFeatureGuide([GUIDE_KEYS.FEAT_MEMORIES, GUIDE_KEYS.FEAT_POND], onGarden)?.id, GUIDE_KEYS.FEAT_GREENHOUSE)

  // Cửa hàng: máy tính dùng nav-shop, điện thoại dùng shop-btn và đợi ở Khu vườn lớn
  const shopMonthPhone = { totalDays: 0, canAffordFirstAnimal: true, hasBoughtAnimal: false, homeView: 'month', isPhone: true }
  assert.equal(pickNextFeatureGuide([], shopMonthPhone), null)
  const shopGardenPhone = { ...shopMonthPhone, homeView: 'garden' }
  assert.equal(pickNextFeatureGuide([], shopGardenPhone)?.target, 'shop-btn')
  const shopDesktop = { ...shopMonthPhone, isPhone: false }
  assert.equal(pickNextFeatureGuide([], shopDesktop)?.target, 'nav-shop')
})

test('pickDraggableSceneryKey không chọn cầu vồng vào buổi tối', () => {
  assert.equal(pickDraggableSceneryKey(['rainbow'], true), null)
  assert.equal(pickDraggableSceneryKey(['rainbow'], false), 'rainbow')
  assert.equal(pickDraggableSceneryKey(['lantern'], true), 'lantern:0')
  assert.equal(pickDraggableSceneryKey(['rainbow', 'mailbox'], true), 'mailbox')
})

test('FEAT_ANIMAL_DRAG chỉ hiện ban ngày ở Khu vườn lớn khi có từ 2 con đang hiện', () => {
  const base = {
    homeView: 'garden',
    hasShownAnimal: true,
    hasTwoShownAnimals: true,
    isNight: false,
  }
  // Xếp sau FEAT_ANIMAL
  assert.equal(pickNextFeatureGuide([], base)?.id, GUIDE_KEYS.FEAT_ANIMAL)
  assert.equal(pickNextFeatureGuide([GUIDE_KEYS.FEAT_ANIMAL], base)?.id, GUIDE_KEYS.FEAT_ANIMAL_DRAG)
  // Ban đêm hoặc chỉ có 1 con thì không hiện
  assert.notEqual(
    pickNextFeatureGuide([GUIDE_KEYS.FEAT_ANIMAL], { ...base, isNight: true })?.id,
    GUIDE_KEYS.FEAT_ANIMAL_DRAG,
  )
  assert.notEqual(
    pickNextFeatureGuide([GUIDE_KEYS.FEAT_ANIMAL], { ...base, hasTwoShownAnimals: false })?.id,
    GUIDE_KEYS.FEAT_ANIMAL_DRAG,
  )
})

test('mergeSeenIds không trùng lặp và giới hạn tối đa 60 mục', () => {
  const many = Array.from({ length: 65 }, (_, i) => `g_${i}`)
  const merged = mergeSeenIds(['g_0', 'g_1'], many)
  assert.equal(merged.length, 60)
  assert.equal(new Set(merged).size, 60)
})
