// Hàm thuần tính vị trí hợp lệ, kéo và quy đổi tỉ lệ cho 8 cảnh vật ở Khu vườn lớn (mục 2.20, quy tắc 26).
// Không gọi Supabase để kiểm tra được bằng npm test.
//
// Khóa cảnh vật khi kéo/vẽ:
//   - Đơn: 'jar', 'mailbox', 'rainbow', 'bench', 'pinwheel', 'basket', 'balloon'
//   - 4 đèn lồng kéo riêng: 'lantern:0', 'lantern:1', 'lantern:2', 'lantern:3'

export const SKY_SCENERY = new Set(['balloon', 'rainbow'])
export const LANTERN_COUNT = 4

export function isSkyScenery(key) {
  return SKY_SCENERY.has(key)
}

// Kẹp tọa độ (x, y) trong vùng hợp lệ của từng cảnh vật.
export function clampTo(key, x, y, layout) {
  const { sidebarWidth: L = 0, V, horizon: b, groundHeight: H, k, bottomInset = 0 } = layout
  const cx = Math.max(L + 40 * k, Math.min(L + V - 40 * k, x))
  if (key === 'rainbow') return [cx, b + 46]
  if (key === 'balloon') {
    const minY = bottomInset > 0 ? Math.max(195, H * 0.25) : 172 + 66 * k
    return [cx, Math.max(minY, Math.min(b - 20, y))]
  }
  return [cx, Math.max(b + 80 * k, Math.min(H * 0.965, y))]
}

// Kiểm tra điểm (x, y) có hợp lệ (không đè ao, cầu gỗ, nhà kính, gốc cây hoặc món cỏ khác).
export function okAt(key, x, y, layout, others = {}) {
  const { k, progress, pond, house, tree } = layout
  if (key === 'rainbow') return true
  if (key === 'balloon') {
    return !(progress?.hasHouse && Math.abs(x - house.x) < 150 * k)
  }

  if (progress?.hasPond && pond) {
    // Nới vùng cấm ra ngoài cả viền đá và hai bụi lau quanh ao (x ≈ ±186 * 1.08 * k).
    const dx = (x - pond.x) / (258 * k)
    const dy = (y - pond.y - 6 * k) / (112 * k)
    if (dx * dx + dy * dy < 1) return false
    if (Math.abs(x - pond.x - 28 * k) < 88 * k && y > pond.y) return false
    if (x > pond.x - 165 * k && x < pond.x + 88 * k && y < pond.y && y > pond.y - 162 * k) return false
  }
  if (progress?.hasHouse && house) {
    if (Math.abs(x - house.x) < 200 * k && y < house.y + 14 * k) return false
  }
  if (progress?.hasTree && tree) {
    if (Math.abs(x - tree.x) < 34 * k && y < tree.y + 14 * k) return false
  }

  return !Object.entries(others).some(([otherKey, pt]) => {
    if (!pt || otherKey === key || isSkyScenery(otherKey)) return false
    return Math.hypot(pt.x - x, (pt.y - y) * 1.6) < 46 * k
  })
}

// Nếu điểm thả không hợp lệ thì tìm điểm trống gần nhất theo vòng tròn nở dần.
export function near(key, x, y, layout, others = {}) {
  const [cx, cy] = clampTo(key, x, y, layout)
  if (okAt(key, cx, cy, layout, others)) return [cx, cy]
  for (let d = 8; d < 700; d += 8) {
    for (let a = 0; a < 24; a++) {
      const ang = (a * Math.PI) / 12
      const [qx, qy] = clampTo(key, cx + Math.cos(ang) * d, cy + Math.sin(ang) * d, layout)
      if (okAt(key, qx, qy, layout, others)) return [qx, qy]
    }
  }
  return [cx, cy]
}

function roundRatio(value) {
  return Math.round(Math.max(0, Math.min(1, value)) * 10000) / 10000
}

// Chuyển tọa độ pixel sang tỉ lệ lưu vào characters.spot (quy tắc 26).
export function toRatio(x, y, layout) {
  const { sidebarWidth: L = 0, V, groundHeight: H } = layout
  return {
    x: roundRatio((x - L) / Math.max(1, V)),
    y: roundRatio(y / Math.max(1, H)),
  }
}

// Chuyển tỉ lệ từ DB về tọa độ pixel theo kích thước màn hình hiện tại.
export function fromRatio(ratio, layout) {
  if (!ratio || typeof ratio.x !== 'number' || typeof ratio.y !== 'number') return null
  if (!Number.isFinite(ratio.x) || !Number.isFinite(ratio.y)) return null
  const { sidebarWidth: L = 0, V, groundHeight: H } = layout
  return {
    x: L + ratio.x * V,
    y: ratio.y * H,
  }
}

// Lấy tọa độ mặc định của từng khóa cảnh vật từ layout.scenery.
export function getDefaultPositions(layout) {
  const s = layout.scenery
  if (!s) return {}
  return {
    rainbow: { x: s.rainbow.x, y: s.rainbow.y, scale: s.rainbow.scale },
    balloon: { x: s.balloon.x, y: s.balloon.y, scale: s.balloon.scale },
    bench: { x: s.bench.x, y: s.bench.y, scale: s.bench.scale },
    basket: { x: s.basket.x, y: s.basket.y, scale: s.basket.scale },
    pinwheel: { x: s.pinwheel.x, y: s.pinwheel.y, scale: s.pinwheel.scale },
    jar: { x: s.jar.x, y: s.jar.y, scale: s.jar.scale },
    mailbox: { x: s.mailbox.x, y: s.mailbox.y, scale: s.mailbox.scale },
    ...Object.fromEntries(
      (s.lanterns ?? []).map((pt, idx) => [`lantern:${idx}`, { x: pt.x, y: pt.y, scale: pt.scale }]),
    ),
  }
}

// Kết hợp vị trí mặc định với cột spot trong bảng characters.
// Ở cỡ màn hình khác mà rơi vào chỗ không hợp lệ thì chỉ dịch khi vẽ bằng near(), KHÔNG ghi đè DB.
export function resolveSceneryPositions(layout, spotsByKind = {}, enabledKinds = []) {
  const defaults = getDefaultPositions(layout)
  const enabled = new Set(enabledKinds)
  const resolved = {}

  for (const [key, def] of Object.entries(defaults)) {
    const kind = key.startsWith('lantern:') ? 'lantern' : key
    if (!enabled.has(kind)) continue

    let raw = def
    const saved = spotsByKind[kind]
    if (kind === 'lantern') {
      const idx = Number(key.split(':')[1])
      const pt = Array.isArray(saved) ? fromRatio(saved[idx], layout) : null
      if (pt) raw = { ...def, ...pt }
    } else {
      const pt = fromRatio(saved, layout)
      if (pt) raw = { ...def, ...pt }
    }

    const [nx, ny] = saved ? near(key, raw.x, raw.y, layout, resolved) : [def.x, def.y]
    resolved[key] = { x: nx, y: ny, scale: def.scale }
  }
  return resolved
}

// Tạo giá trị lưu vào characters.spot cho một lần kéo xong.
export function buildSpotValue(key, x, y, layout, currentPositions = {}) {
  if (key.startsWith('lantern:')) {
    const idx = Number(key.split(':')[1])
    const defaults = layout.scenery?.lanterns ?? []
    const arr = Array.from({ length: LANTERN_COUNT }, (_, i) => {
      if (i === idx) return toRatio(x, y, layout)
      const pt = currentPositions[`lantern:${i}`] ?? defaults[i] ?? { x: layout.sidebarWidth + layout.V * 0.4, y: layout.groundHeight * 0.85 }
      return toRatio(pt.x, pt.y, layout)
    })
    return arr
  }
  return toRatio(x, y, layout)
}
