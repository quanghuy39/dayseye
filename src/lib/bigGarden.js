// Hàm thuần tính mốc mở khóa, chiều rộng cảnh lướt ngang và vị trí từng món, điểm đậu/đứng nhân vật cho Khu vườn lớn.
// Xem mục 2.15 của bản thiết kế. Không gọi Supabase để kiểm tra được bằng npm test.

export const BIG_GARDEN_STEPS = [
  { days: 14, label: 'bụi hoa' },
  { days: 30, label: 'ao sen' },
  { days: 60, label: 'nhà kính' },
  { days: 120, label: 'cây lớn có xích đu' },
  { days: 365, label: 'cối xay gió' },
]

// Màn hình hẹp hơn 1000px và rộng chưa tới 1,15 lần groundHeight (điện thoại, iPad dọc)
// thì cảnh rộng bằng 1,3 lần groundHeight để mọi hình nhỏ lại cùng tỉ lệ khi trừ menu dưới.
export function getBigGardenWorldWidth(viewportWidth, viewportHeight, bottomInset = 0) {
  const groundHeight = Math.max(320, viewportHeight - bottomInset)
  if (viewportWidth < 1000 && viewportWidth < groundHeight * 1.15) {
    return Math.round(groundHeight * 1.3)
  }
  return viewportWidth
}

export function getBigGardenProgress(totalDays) {
  const days = Math.max(0, totalDays ?? 0)
  const next = BIG_GARDEN_STEPS.find((step) => step.days > days) ?? null
  const prev = [...BIG_GARDEN_STEPS].reverse().find((step) => step.days <= days)?.days ?? 0
  const remaining = next ? next.days - days : 0
  const percent = next ? Math.round(((days - prev) / (next.days - prev)) * 100) : 100

  return {
    totalDays: days,
    hasBush: days >= 14,
    hasPond: days >= 30,
    hasHouse: days >= 60,
    hasTree: days >= 120,
    hasMill: days >= 365,
    next,
    remaining,
    percent: Math.max(4, Math.min(100, percent)),
  }
}

// Kiểm tra điểm (x, y) có nằm trên mặt nước ao sen (elip hơi nở ra chút để an toàn) hay không.
export function isInsidePondWater(x, y, pond, padding = 1.04) {
  if (!pond) return false
  const dx = (x - pond.x) / (pond.rx * padding)
  const dy = (y - pond.y) / (pond.ry * padding)
  return dx * dx + dy * dy < 1
}

// Kiểm tra đoạn thẳng a -> b có đi vào mặt nước ao sen (elip nở theo padding) hay không.
export function segmentHitsPond(a, b, pond, padding = 1.06) {
  if (!pond) return false
  const rx = pond.rx * padding
  const ry = pond.ry * padding
  const ax = (a.x - pond.x) / rx
  const ay = (a.y - pond.y) / ry
  const bx = (b.x - pond.x) / rx
  const by = (b.y - pond.y) / ry
  const dx = bx - ax
  const dy = by - ay
  const lenSq = dx * dx + dy * dy
  const t = lenSq === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / lenSq))
  const cx = ax + dx * t
  const cy = ay + dy * t
  return cx * cx + cy * cy < 1
}

// Kiểm tra một điểm đậu trên hoa dại, nấm, bụi cỏ có bị nhà kính, cây lớn, ao/thác hoặc ghế gỗ che mất hay không.
export function isPerchOccluded(pt, { progress, house, tree, pond, k = 1 }, benchPt = null) {
  if (!pt || pt === 'seat') return false
  if (progress?.hasHouse && house) {
    if (Math.abs(pt.x - house.x) < 165 * house.scale && pt.y > house.y - 165 * house.scale && pt.y < house.y + 12 * house.scale) {
      return true
    }
  }
  if (progress?.hasTree && tree) {
    if (Math.abs(pt.x - tree.x) < 110 * tree.scale && pt.y > tree.y - 255 * tree.scale && pt.y < tree.y + 14 * tree.scale) {
      return true
    }
  }
  if (progress?.hasPond && pond) {
    if (isInsidePondWater(pt.x, pt.y, pond, 1.16)) return true
    if (pt.x > pond.x - 150 * pond.scale && pt.x < pond.x - 10 * pond.scale && pt.y > pond.y - 135 * pond.scale && pt.y < pond.y) {
      return true
    }
  }
  if (benchPt) {
    if (Math.abs(pt.x - benchPt.x) < 52 * k && Math.abs(pt.y - (benchPt.y - 16 * k)) < 34 * k) {
      return true
    }
  }
  return false
}

// Lọc bỏ các điểm đứng sát ghế gỗ để thỏ khác không tụ tập quanh ghế (kể cả sau khi kéo ghế).
export function filterRabbitPointsNearBench(rabbitAt, benchPt, k = 1) {
  if (!benchPt || !rabbitAt?.length) return rabbitAt ?? []
  const filtered = rabbitAt.filter(
    (pt) => Math.hypot(pt.x - benchPt.x, (pt.y - benchPt.y) * 1.3) >= 72 * k,
  )
  return filtered.length > 0 ? filtered : rabbitAt
}

// Tính đường đi của thỏ từ `from` tới `to`. Nếu đoạn thẳng cắt mặt nước ao thì đi vòng qua 1 hoặc 2 điểm ngoài mép ao.
export function getRabbitPath(from, to, layout) {
  const pond = layout?.pond
  if (!layout?.progress?.hasPond || !pond || !segmentHitsPond(from, to, pond, 1.06)) {
    return [to]
  }
  const { sidebarWidth = 0, V = layout.width - sidebarWidth, horizon = 0, groundHeight = layout.height, k = 1 } = layout
  const minX = sidebarWidth + 20 * k
  const maxX = sidebarWidth + V - 20 * k
  const minY = horizon + 40 * k
  const maxY = groundHeight * 0.965
  const clampPt = (x, y) => ({
    x: Math.max(minX, Math.min(maxX, x)),
    y: Math.max(minY, Math.min(maxY, y)),
  })
  const padX = pond.rx * 1.18
  const padY = pond.ry * 1.38
  const sideX = pond.rx * 1.12
  const waypoints = [
    clampPt(pond.x - sideX, pond.y - padY), // TL
    clampPt(pond.x, pond.y - padY),         // T
    clampPt(pond.x + sideX, pond.y - padY), // TR
    clampPt(pond.x - sideX, pond.y + padY), // BL
    clampPt(pond.x, pond.y + padY),         // B
    clampPt(pond.x + sideX, pond.y + padY), // BR
    clampPt(pond.x - padX, pond.y),         // L
    clampPt(pond.x + padX, pond.y),         // R
  ]
  const clear = (p, q) => !segmentHitsPond(p, q, pond, 1.04)
  const dist = (p, q) => Math.hypot(q.x - p.x, q.y - p.y)

  let best = null
  let bestLen = Infinity
  // Thử đường 1 điểm trung gian
  for (const w of waypoints) {
    if (clear(from, w) && clear(w, to)) {
      const len = dist(from, w) + dist(w, to)
      if (len < bestLen) {
        bestLen = len
        best = [w, to]
      }
    }
  }
  if (best) return best

  // Nếu không được, thử đường 2 điểm trung gian
  for (let i = 0; i < waypoints.length; i++) {
    const w1 = waypoints[i]
    if (!clear(from, w1)) continue
    for (let j = 0; j < waypoints.length; j++) {
      if (i === j) continue
      const w2 = waypoints[j]
      if (clear(w1, w2) && clear(w2, to)) {
        const len = dist(from, w1) + dist(w1, w2) + dist(w2, to)
        if (len < bestLen) {
          bestLen = len
          best = [w1, w2, to]
        }
      }
    }
  }
  return best ?? [to]
}

// Tính điểm dừng của quả táo khi lăn từ giỏ táo: thiếu chỗ bên phải thì lăn sang trái, và không lăn xuống nước ao.
export function getAppleRollTarget(pt, layout) {
  const { sidebarWidth = 0, V = layout.width - sidebarWidth, k = 1, pond, progress, horizon = 0, groundHeight = layout.height } = layout
  const minX = sidebarWidth + 26 * k
  const maxX = sidebarWidth + V - 26 * k
  const baseDist = 52 * k
  const baseY = Math.min(groundHeight * 0.965, pt.y + 10)
  const ok = (x, y) => x >= minX && x <= maxX && y >= horizon + 20 * k && (!progress?.hasPond || !isInsidePondWater(x, y, pond, 1.08))

  for (const dist of [baseDist, baseDist * 0.65, baseDist * 0.35]) {
    for (const dir of [1, -1]) {
      const x = pt.x + dir * dist
      if (ok(x, baseY)) return { dir, x, y: baseY }
    }
  }
  // Trường hợp hiếm cả hai bên đều sát ao: dịch nhẹ lên trên mép cỏ
  const fallbackDir = pt.x > sidebarWidth + V * 0.5 ? -1 : 1
  const fallbackX = Math.max(minX, Math.min(maxX, pt.x + fallbackDir * 24 * k))
  const fallbackY = Math.max(horizon + 20 * k, baseY - 26 * k)
  return { dir: fallbackDir, x: fallbackX, y: fallbackY }
}

// Luôn dùng bố cục laptop. Trên điện thoại và iPad dọc, `width` là chiều rộng cảnh lướt ngang (1,3 × chiều cao).
// `bottomInset` là phần đáy bị menu dưới và 2 dấu chấm che (trên điện thoại). Cỏ và lối đi vẫn kéo dài xuống tận `height`.
export function getBigGardenLayout({ width, height, sidebarWidth = 0, bottomInset = 0, totalDays = 0, viewportWidth = width }) {
  const progress = getBigGardenProgress(totalDays)
  const V = Math.max(300, width - sidebarWidth)
  const groundHeight = Math.max(320, height - bottomInset)
  const b = groundHeight * 0.44
  // Trên điện thoại (có bottomInset), giảm thêm tỉ lệ theo groundHeight.
  // Trên laptop màn hình thấp (bottomInset === 0), k không vượt quá (groundHeight * 0.69 - 180) / 335 để nóc nhà kính và chim không nằm dưới hàng nút.
  const k = Math.min(
    1.15,
    V / 1080,
    bottomInset > 0 ? groundHeight / 1120 : Math.max(0.42, (groundHeight * 0.69 - 180) / 335),
  )
  const P = (ratio) => sidebarWidth + V * ratio

  const sun = {
    x: P(0.87),
    y: b - groundHeight * 0.12,
    rOuter: 95 * k + 40,
    rInner: 70 * k + 26,
    rCore: 46 * k + 18,
  }

  // Bầu trời đứng yên theo màn hình, không trôi theo khi lướt ngang (HomeSky.jsx).
  const isPanning = bottomInset > 0 || viewportWidth < width
  const sky = {
    sun: isPanning ? { ...sun, x: sidebarWidth + (viewportWidth - sidebarWidth) * 0.27, y: b - groundHeight * 0.05 } : sun,
    cloud: isPanning ? { x: sidebarWidth + (viewportWidth - sidebarWidth) * 0.72, y: groundHeight * 0.31 } : { x: P(0.52), y: height * 0.12 - 20 },
  }

  const house = { x: P(0.5), y: groundHeight * 0.69, scale: 1.12 * k }
  const pondCenter = { x: P(0.77), y: groundHeight * 0.84 }
  const pondScale = 1.08 * k
  const pond = {
    x: pondCenter.x,
    y: pondCenter.y,
    scale: pondScale,
    rx: 170 * pondScale,
    ry: 55 * pondScale,
  }

  const treeScale = 1.1 * k
  const tree = { x: P(0.17), y: groundHeight * 0.75, scale: treeScale }
  const swingPivot = { x: tree.x + 67 * treeScale, y: tree.y - 138 * treeScale, length: 92 * treeScale }
  const mill = { x: P(0.31), y: b + 2, scale: 1.05 * k + 0.1 }

  const bushes = [
    { x: P(0.06), y: groundHeight * 0.93, scale: 1.15 * k },
    { x: P(0.33), y: groundHeight * 0.72, scale: 0.95 * k },
    { x: P(0.95), y: groundHeight * 0.66, scale: 0.8 * k },
  ]

  // Phụ kiện cỏ, nấm, sỏi, hoa dại (có từ 0 ngày). Tránh ao sen và lối đi ở giữa.
  // Tính trước điểm đậu để bướm và ong đậu đúng lên hình đang thật sự được vẽ.
  const rawProps = [
    { kind: 'grass', x: P(0.04), y: groundHeight * 0.56, scale: 0.9 * k },
    { kind: 'flower', x: P(0.16), y: groundHeight * 0.64, scale: 0.95 * k },
    { kind: 'pebbles', x: P(0.26), y: groundHeight * 0.95, scale: 0.95 * k },
    { kind: 'mushroom', x: P(0.11), y: groundHeight * 0.78, scale: 0.88 * k },
    { kind: 'grass', x: P(0.47), y: groundHeight * 0.95, scale: 0.85 * k },
    { kind: 'grass', x: P(0.6), y: groundHeight * 0.58, scale: 0.85 * k },
    { kind: 'flower', x: P(0.64), y: groundHeight * 0.91, scale: 0.95 * k },
    { kind: 'mushroom', x: P(0.89), y: groundHeight * 0.94, scale: 0.9 * k },
    { kind: 'pebbles', x: P(0.92), y: groundHeight * 0.74, scale: 0.85 * k },
    { kind: 'grass', x: P(0.74), y: groundHeight * 0.6, scale: 0.82 * k },
  ]
  const props = rawProps.filter((prop) => {
    if (progress.hasPond && isInsidePondWater(prop.x, prop.y, pond, 1.24)) return false
    const onPath = Math.abs(prop.x - P(0.39)) < 38 * k && prop.y > house.y
    return !onPath
  })

  // Điểm đậu trên đỉnh các hình đang vẽ trong mảng props (khớp GardenProps.jsx và BigGardenArt.jsx).
  // Bỏ các điểm bị nhà kính, cây lớn hoặc ao/thác che khi các món đó đã mở.
  const propPerches = props
    .flatMap((prop, i) => {
      if (prop.kind === 'flower') {
        // Wildflower: bông cao nhất ở (3, -20), mép trên ~ -22.
        return [{ x: prop.x + 3 * prop.scale, y: prop.y - 22 * prop.scale, owner: `prop:${i}` }]
      }
      if (prop.kind === 'mushroom') {
        // Mushroom: đỉnh mũ nấm ở (0, -27).
        return [{ x: prop.x, y: prop.y - 27 * prop.scale, owner: `prop:${i}` }]
      }
      if (prop.kind === 'grass') {
        // InteractiveGrassTuft: ngọn cỏ cao nhất ở (-5, -28), khớp data-tuft="t{i}".
        return [{ x: prop.x - 4 * prop.scale, y: prop.y - 28 * prop.scale, owner: `tuft:t${i}` }]
      }
      return []
    })
    .filter((pt) => !isPerchOccluded(pt, { progress, house, tree, pond, k }))

  // Điểm đứng của chim, lọc chắc chắn không rơi vào mặt nước ao.
  const rawBirdAt = [
    { x: P(0.21), y: groundHeight * 0.89, owner: 'ground' },
    { x: P(0.3), y: groundHeight * 0.79, owner: 'ground' },
    { x: P(0.42), y: groundHeight * 0.78, owner: 'ground' },
    ...(progress.hasHouse
      ? [
          { x: house.x - 102 * house.scale, y: house.y - 134 * house.scale, owner: 'house' },
          { x: house.x + 100 * house.scale, y: house.y - 134 * house.scale, owner: 'house' },
        ]
      : []),
    ...(progress.hasTree ? [{ x: tree.x - 10 * tree.scale, y: tree.y - 262 * tree.scale, owner: 'tree' }, 'seat'] : []),
    ...(progress.hasPond ? [{ x: pond.x - 94 * pond.scale, y: pond.y - 122 * pond.scale, owner: 'pond' }] : []),
  ]
  const birdAt = rawBirdAt.filter((pt) => pt === 'seat' || !progress.hasPond || !isInsidePondWater(pt.x, pt.y, pond))

  // Điểm đậu bướm và ong: luôn có đủ chỗ từ props đang vẽ, cộng thêm các đồ vật đã mở khóa.
  const butterflyAt = [
    ...propPerches,
    ...(progress.hasBush ? bushes.map((bush, i) => ({ x: bush.x - 14 * bush.scale, y: bush.y - 46 * bush.scale, owner: `bush:${i}` })) : []),
    ...(progress.hasHouse
      ? [
          { x: house.x - 124 * k, y: house.y - 86 * k, owner: 'house' },
          { x: house.x + 121 * k, y: house.y - 92 * k, owner: 'house' },
        ]
      : []),
    ...(progress.hasPond ? [{ x: pond.x + 124 * pond.scale, y: pond.y - 60 * pond.scale, owner: 'pond' }] : []),
  ]

  const beeAt = [
    ...propPerches,
    ...(progress.hasBush ? bushes.map((bush, i) => ({ x: bush.x + 22 * bush.scale, y: bush.y - 30 * bush.scale, owner: `bush:${i}` })) : []),
    ...(progress.hasHouse
      ? [
          { x: house.x + 92 * k, y: house.y - 68 * k, owner: 'house' },
          { x: house.x - 96 * k, y: house.y - 64 * k, owner: 'house' },
        ]
      : []),
    ...(progress.hasPond ? [{ x: pond.x - 138 * pond.scale, y: pond.y - 42 * pond.scale, owner: 'pond' }] : []),
  ]

  // Thỏ chỉ đứng bên trái và phía trên ao, để đường nhảy giữa 2 điểm bất kỳ không băng qua mặt ao.
  const rawRabbitAt = [
    { x: P(0.14), y: groundHeight * 0.84, owner: 'ground' },
    { x: P(0.27), y: groundHeight * 0.86, owner: 'ground' },
    { x: P(0.4), y: groundHeight * 0.87, owner: 'ground' },
    { x: P(0.08), y: groundHeight * 0.8, owner: 'ground' },
    { x: P(0.5), y: groundHeight * 0.78, owner: 'ground' },
    { x: P(0.605), y: groundHeight * 0.745, owner: 'ground' },
  ]
  const rabbitAt = rawRabbitAt.filter((pt) => !progress.hasPond || !isInsidePondWater(pt.x, pt.y, pond))

  // Giới hạn bò của ốc sên nằm trên bãi cỏ phía trước, cách xa ao sen và nằm trên menu dưới.
  const snailMinX = P(0.22)
  const snailMaxX = Math.min(P(0.54), pond.x - pond.rx - 22)
  const snailBounds = {
    y: groundHeight * 0.925,
    minX: snailMinX,
    maxX: Math.max(snailMinX + 40, snailMaxX),
  }

  // Vị trí 8 cảnh vật (mục 2.20), khớp tỉ lệ bản thử giai đoạn 10.
  const scenery = {
    rainbow: { x: P(0.67), y: b + 46, scale: 3.6 * k },
    balloon: {
      x: P(bottomInset > 0 ? 0.32 : 0.3),
      y: bottomInset > 0 ? groundHeight * 0.35 : Math.max(groundHeight * 0.285, 172 + 66 * k),
      scale: 0.95 * k,
    },
    bench: { x: P(0.085), y: groundHeight * 0.775, scale: 1.05 * k },
    basket: { x: P(0.213), y: groundHeight * 0.775, scale: 0.9 * k },
    pinwheel: { x: P(0.912), y: groundHeight * 0.672, scale: 1.05 * k },
    jar: { x: P(0.125), y: groundHeight * 0.945, scale: 0.95 * k },
    mailbox: { x: P(0.29), y: groundHeight * 0.9, scale: 0.95 * k },
    lanterns: [
      { x: P(0.427), y: groundHeight * 0.79, scale: 0.95 * k },
      { x: P(0.53), y: groundHeight * 0.775, scale: 0.95 * k },
      { x: P(0.352), y: groundHeight * 0.885, scale: 0.95 * k },
      { x: P(0.468), y: groundHeight * 0.915, scale: 0.95 * k },
    ],
  }

  return {
    sky,
    width,
    height,
    groundHeight,
    sidebarWidth,
    bottomInset,
    V,
    wide: true,
    horizon: b,
    k,
    P,
    sun,
    house,
    pond,
    tree,
    swingPivot,
    mill,
    bushes,
    scenery,
    birdAt,
    butterflyAt,
    beeAt,
    rabbitAt,
    snailBounds,
    props,
    progress,
  }
}
