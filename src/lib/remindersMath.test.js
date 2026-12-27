// Kiểm tra các hàm thuần trong remindersMath.js. Chạy bằng: npm test
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  getReminderUnlockState,
  packApples,
  pickDailyNote,
  pickNextSameKindNote,
  pickTreeNotes,
} from './remindersMath.js'

test('getReminderUnlockState: chưa tải xong không báo sai là khóa', () => {
  const loading = getReminderUnlockState({ writtenCount: null, longestStreak: null })
  assert.equal(loading.loading, true)
  assert.equal(loading.treeOpen, null)
  assert.equal(loading.basketOpen, null)
})

test('getReminderUnlockState: mốc mở 5 ngày, chuỗi 7 ngày, 5 lời nhắc và giữ mãi', () => {
  const locked = getReminderUnlockState({ writtenCount: 3, longestStreak: 5, currentStreak: 5, notesCount: 0, achievementsCount: 0 })
  assert.equal(locked.loading, false)
  assert.equal(locked.treeOpen, false)
  assert.equal(locked.basketOpen, false)
  assert.equal(locked.daysRemaining, 2)
  assert.equal(locked.streakDisplay, 5)

  const openKeep = getReminderUnlockState({
    writtenCount: 2,
    longestStreak: 1,
    currentStreak: 1,
    notesCount: 1,
    achievementsCount: 1,
    dailyNoteUnlocked: true,
  })
  assert.equal(openKeep.treeOpen, true)
  assert.equal(openKeep.basketOpen, true)
  assert.equal(openKeep.dailyOpen, true)
})

test('pickTreeNotes: tối đa 12 tờ, loại lâu không viết vẫn có ít nhất một tờ', () => {
  const kinds = [{ id: 'k1' }, { id: 'k2' }, { id: 'k3' }]
  const notes = [
    ...Array.from({ length: 14 }, (_, i) => ({ id: `n${i}`, kind_id: 'k1', content: `Lời ${i}` })),
    { id: 'old-k3', kind_id: 'k3', content: 'Cũ nhưng thuộc k3' },
  ]
  const picked = pickTreeNotes(notes, kinds)
  assert.equal(picked.length, 12)
  assert.ok(picked.some((n) => n.id === 'old-k3'))
  assert.ok(picked.some((n) => n.kind_id === 'k1'))
})

test('pickNextSameKindNote: rút ngẫu nhiên không lặp lời vừa xem', () => {
  const notes = [
    { id: '1', kind_id: 'k1' },
    { id: '2', kind_id: 'k1' },
    { id: '3', kind_id: 'k2' },
  ]
  assert.equal(pickNextSameKindNote(notes, 'k1', '1', () => 0).id, '2')
  assert.equal(pickNextSameKindNote(notes, 'k2', '3', () => 0).id, '3')
  assert.equal(pickNextSameKindNote(notes, 'k9', null), null)
})

test('pickDailyNote: trả null khi rỗng và chọn đúng phần tử', () => {
  assert.equal(pickDailyNote([]), null)
  assert.equal(pickDailyNote([{ id: 'a' }, { id: 'b' }], () => 0.9).id, 'b')
})

test('packApples: xếp 0, 1, 9, 50 quả trên laptop và điện thoại', () => {
  const laptopGeom = { by: 848, hb: 83, U: 6.5, ph: false }
  const phoneGeom = { by: 778, hb: 150, U: 3.2, ph: true }

  for (const n of [0, 1, 9, 50]) {
    const pl = packApples(laptopGeom, n)
    assert.ok(pl.size >= 78)
    assert.ok(pl.cap >= 1)
    const pp = packApples(phoneGeom, n)
    assert.ok(pp.size >= 54)
    assert.ok(pp.cap >= 1)
  }
})
