// Bộ đếm chạm hoa và rụng táo (mục 2.20):
// Nghe một chỗ ở document (cùng cấp với scenePlay.js), không gắn listener vào từng bông hoa.
// Gom số chưa gửi theo userId trong localStorage, gửi mỗi 5 giây khi có thay đổi và khi rời trang.
// Mỗi lần gọi add_taps nhận tối đa 50. Lỗi mạng thì giữ lại để lần sau gửi tiếp.
import { supabase } from './supabase.js'
import { takeTapBatch } from './tapMath.js'

const FLUSH_INTERVAL_MS = 5000
const DRAG_THRESHOLD_PX = 8
const STORAGE_PREFIX = 'dayseye:taps:'

export { takeTapBatch }

function readPending(storage, key) {
  try {
    const raw = storage.getItem(key)
    if (!raw) return { flowers: 0, apples: 0 }
    const parsed = JSON.parse(raw)
    return {
      flowers: Math.max(0, Number(parsed?.flowers) || 0),
      apples: Math.max(0, Number(parsed?.apples) || 0),
    }
  } catch {
    return { flowers: 0, apples: 0 }
  }
}

function writePending(storage, key, pending) {
  try {
    if (pending.flowers === 0 && pending.apples === 0) storage.removeItem(key)
    else storage.setItem(key, JSON.stringify(pending))
  } catch {
    // Trình duyệt chặn lưu tạm thì vẫn giữ trong bộ nhớ khi tab đang mở.
  }
}

let activeRecordApple = null

// Gọi từ bigGardenMotion.js khi người dùng chạm cây làm rụng táo (táo từ giỏ hoặc cảnh cặp KHÔNG gọi).
export function recordAppleDrop() {
  activeRecordApple?.()
}

// Kiểm tra phần tử tại điểm nhấn có phải hoa được tính chạm hay không (bỏ qua nụ, cây lá, mầm).
function isCountableFlower(element) {
  if (!element || !element.closest) return false
  if (element.closest('[data-flower-tap="1"]')) return true
  if (element.closest('[data-play="flower"], [data-play="asker"]')) return true
  if (element.closest('[data-toy="bush"]')) return true
  if (element.closest('[data-bouquet-flower]')) return true
  if (element.closest('[data-pond-lotus]')) return true
  return false
}

export function startTapCounter(userId, { onFlushed } = {}) {
  if (!userId) return () => {}
  const key = `${STORAGE_PREFIX}${userId}`
  let pending = readPending(localStorage, key)
  let timer = 0
  let flushing = false
  let downPos = null
  let stopped = false

  function save() {
    writePending(localStorage, key, pending)
  }

  function scheduleFlush() {
    if (stopped || timer) return
    timer = setTimeout(() => {
      timer = 0
      flush()
    }, FLUSH_INTERVAL_MS)
  }

  async function flush() {
    if (flushing || (pending.flowers === 0 && pending.apples === 0)) return
    flushing = true
    const { send, rest } = takeTapBatch(pending)
    try {
      const { error } = await supabase.rpc('add_taps', {
        p_flowers: send.flowers,
        p_apples: send.apples,
      })
      if (error) throw error
      // Trừ đúng phần đã gửi (giữ lại mọi lần chạm mới phát sinh trong lúc đang gửi).
      pending = {
        flowers: Math.max(0, pending.flowers - send.flowers),
        apples: Math.max(0, pending.apples - send.apples),
      }
      save()
      onFlushed?.(send)
      if (pending.flowers > 0 || pending.apples > 0 || rest.flowers > 0 || rest.apples > 0) {
        scheduleFlush()
      }
    } catch {
      // Lỗi mạng thì giữ nguyên pending cho lần sau.
      save()
    } finally {
      flushing = false
    }
  }

  function addFlower() {
    pending = { ...pending, flowers: pending.flowers + 1 }
    save()
    scheduleFlush()
  }

  function addApple() {
    pending = { ...pending, apples: pending.apples + 1 }
    save()
    scheduleFlush()
  }

  activeRecordApple = addApple

  function onPointerDown(event) {
    downPos = { x: event.clientX, y: event.clientY, target: event.target }
  }

  function onPointerUp(event) {
    if (!downPos) return
    const dist = Math.hypot(event.clientX - downPos.x, event.clientY - downPos.y)
    const startTarget = downPos.target
    downPos = null
    // Kéo hoa (di chuyển > 8px) thì KHÔNG đếm.
    if (dist > DRAG_THRESHOLD_PX) return

    // Tìm theo startTarget và cả elementsFromPoint (cho hoa trang trí nằm ở lớp nền sau).
    if (isCountableFlower(startTarget)) {
      addFlower()
      return
    }
    const stack = document.elementsFromPoint?.(event.clientX, event.clientY) ?? []
    for (const el of stack) {
      if (el === document.body || el === document.documentElement) continue
      if (el.closest?.('[data-play="flower"], [data-play="asker"]')) {
        addFlower()
        return
      }
      if (el.closest?.('button, a, input, textarea, dialog, [contenteditable="true"]')) break
    }
  }

  function onVisibility() {
    if (document.visibilityState === 'hidden') flush()
  }

  function onPageHide() {
    flush()
  }

  document.addEventListener('pointerdown', onPointerDown, true)
  document.addEventListener('pointerup', onPointerUp, true)
  document.addEventListener('visibilitychange', onVisibility)
  window.addEventListener('pagehide', onPageHide)

  // Nếu còn số chưa gửi từ phiên trước thì gửi bù.
  if (pending.flowers > 0 || pending.apples > 0) scheduleFlush()

  return () => {
    stopped = true
    clearTimeout(timer)
    if (activeRecordApple === addApple) activeRecordApple = null
    document.removeEventListener('pointerdown', onPointerDown, true)
    document.removeEventListener('pointerup', onPointerUp, true)
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('pagehide', onPageHide)
    flush()
  }
}
