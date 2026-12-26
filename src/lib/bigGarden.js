// Hàm thuần tính mốc mở khóa và vị trí từng món, điểm đậu/đứng nhân vật cho Khu vườn lớn.
// Xem mục 2.15 của bản thiết kế. Không gọi Supabase để kiểm tra được bằng npm test.

export const BIG_GARDEN_STEPS = [
  { days: 14, label: 'bụi hoa' },
  { days: 30, label: 'ao sen' },
  { days: 60, label: 'nhà kính' },
  { days: 120, label: 'cây lớn có xích đu' },
  { days: 365, label: 'cối xay gió' },
]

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

// Tính bố cục theo kích thước khung màn hình. Dựa theo garden() trong khu-vuon-nha-kinh.html.
export function getBigGardenLayout({ width, height, sidebarWidth = 0, totalDays = 0 }) {
  const progress = getBigGardenProgress(totalDays)
  const V = Math.max(300, width - sidebarWidth)
  const wide = V >= 640
  const b = height * (wide ? 0.44 : 0.36)
  const k = Math.min(1.15, V / (wide ? 1080 : 470))
  const P = (ratio) => sidebarWidth + V * ratio

  const sun = {
    x: P(wide ? 0.87 : 0.84),
    y: b - height * 0.12,
    rOuter: 95 * k + 40,
    rInner: 70 * k + 26,
    rCore: 46 * k + 18,
  }

  const house = { x: P(wide ? 0.5 : 0.66), y: height * (wide ? 0.69 : 0.49), scale: 1.12 * k }
  const pondCenter = { x: P(wide ? 0.77 : 0.5), y: height * (wide ? 0.84 : 0.69) }
  const pondScale = (wide ? 1.08 : 0.8) * k
  const pond = {
    x: pondCenter.x,
    y: pondCenter.y,
    scale: pondScale,
    rx: 170 * pondScale,
    ry: 55 * pondScale,
  }

  const treeScale = (wide ? 1.1 : 0.85) * k
  const tree = { x: P(0.17), y: height * (wide ? 0.75 : 0.56), scale: treeScale }
  const swingPivot = { x: tree.x + 67 * treeScale, y: tree.y - 138 * treeScale, length: 92 * treeScale }
  const mill = { x: P(wide ? 0.31 : 0.4), y: b + (wide ? 2 : 8), scale: (wide ? 1.05 : 0.72) * k + 0.1 }

  const bushes = wide
    ? [
        { x: P(0.06), y: height * 0.93, scale: 1.15 * k },
        { x: P(0.33), y: height * 0.72, scale: 0.95 * k },
        { x: P(0.95), y: height * 0.66, scale: 0.8 * k },
      ]
    : [
        { x: P(0.09), y: height * 0.77, scale: 0.95 * k },
        { x: P(0.28), y: height * 0.58, scale: 0.82 * k },
        { x: P(0.91), y: height * 0.59, scale: 0.72 * k },
      ]

  // Điểm đứng của chim, lọc chắc chắn không rơi vào mặt nước ao.
  const rawBirdAt = [
    ...(wide ? [{ x: P(0.21), y: height * 0.89 }, { x: P(0.36), y: height * 0.92 }] : [{ x: P(0.84), y: height * 0.78 }, { x: P(0.2), y: height * 0.79 }]),
    ...(progress.hasHouse ? [{ x: house.x - 102 * house.scale, y: house.y - 134 * house.scale }] : []),
    ...(progress.hasTree ? [{ x: tree.x - 10 * tree.scale, y: tree.y - 262 * tree.scale }, 'seat'] : []),
    ...(progress.hasPond ? [{ x: pond.x - 94 * pond.scale, y: pond.y - 122 * pond.scale }] : []),
  ]
  const birdAt = rawBirdAt.filter((pt) => pt === 'seat' || !progress.hasPond || !isInsidePondWater(pt.x, pt.y, pond))

  const butterflyAt = [
    ...(progress.hasBush ? bushes.map((bush) => ({ x: bush.x - 4 * bush.scale, y: bush.y - 46 * bush.scale })) : [{ x: P(0.335), y: height * 0.6 }]),
    ...(progress.hasHouse ? [{ x: house.x - 124 * k, y: house.y - 86 * k }, { x: house.x + 121 * k, y: house.y - 92 * k }] : []),
    ...(progress.hasPond ? [{ x: pond.x + 124 * pond.scale, y: pond.y - 60 * pond.scale }] : []),
  ]

  const beeAt = [
    ...(progress.hasBush ? bushes.map((bush) => ({ x: bush.x + 22 * bush.scale, y: bush.y - 30 * bush.scale })) : [{ x: P(0.45), y: height * 0.62 }]),
    ...(progress.hasHouse ? [{ x: house.x + 92 * k, y: house.y - 68 * k }] : []),
  ]

  const rawRabbitAt = wide
    ? [{ x: P(0.14), y: height * 0.84 }, { x: P(0.27), y: height * 0.84 }, { x: P(0.4), y: height * 0.86 }, { x: P(0.08), y: height * 0.8 }]
    : [{ x: P(0.84), y: height * 0.56 }, { x: P(0.18), y: height * 0.62 }, { x: P(0.76), y: height * 0.78 }]
  const rabbitAt = rawRabbitAt.filter((pt) => !progress.hasPond || !isInsidePondWater(pt.x, pt.y, pond))

  // Giới hạn bò của ốc sên nằm trên bãi cỏ, cách xa ao sen, cầu gỗ và 2 dấu chấm ở đáy màn hình.
  const snailY = wide ? height * 0.94 : height * 0.58
  const snailMinX = P(wide ? 0.34 : 0.12)
  const snailMaxX = wide ? Math.min(P(0.6), pond.x - pond.rx - 22) : P(0.42)
  const snailBounds = {
    y: snailY,
    minX: snailMinX,
    maxX: Math.max(snailMinX + 40, snailMaxX),
  }

  // Phụ kiện cỏ, nấm, sỏi, hoa dại (có từ 0 ngày). Tránh ao sen và lối đi ở giữa.
  const rawProps = wide
    ? [
        { kind: 'grass', x: P(0.04), y: height * 0.56, scale: 0.9 * k },
        { kind: 'flower', x: P(0.16), y: height * 0.64, scale: 0.95 * k },
        { kind: 'pebbles', x: P(0.26), y: height * 0.95, scale: 0.95 * k },
        { kind: 'mushroom', x: P(0.11), y: height * 0.78, scale: 0.88 * k },
        { kind: 'grass', x: P(0.47), y: height * 0.95, scale: 0.85 * k },
        { kind: 'grass', x: P(0.6), y: height * 0.58, scale: 0.85 * k },
        { kind: 'flower', x: P(0.64), y: height * 0.91, scale: 0.95 * k },
        { kind: 'mushroom', x: P(0.89), y: height * 0.94, scale: 0.9 * k },
        { kind: 'pebbles', x: P(0.92), y: height * 0.74, scale: 0.85 * k },
        { kind: 'grass', x: P(0.74), y: height * 0.6, scale: 0.82 * k },
      ]
    : [
        { kind: 'grass', x: P(0.08), y: height * 0.46, scale: 0.72 * k },
        { kind: 'flower', x: P(0.2), y: height * 0.49, scale: 0.78 * k },
        { kind: 'mushroom', x: P(0.88), y: height * 0.48, scale: 0.74 * k },
        { kind: 'pebbles', x: P(0.14), y: height * 0.72, scale: 0.76 * k },
        { kind: 'grass', x: P(0.88), y: height * 0.73, scale: 0.74 * k },
      ]
  const props = rawProps.filter((prop) => {
    if (progress.hasPond && isInsidePondWater(prop.x, prop.y, pond, 1.24)) return false
    const onPath = Math.abs(prop.x - P(0.39)) < 38 * k && prop.y > house.y
    return !onPath
  })

  return {
    width,
    height,
    sidebarWidth,
    V,
    wide,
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
    birdAt,
    butterflyAt,
    beeAt,
    rabbitAt,
    snailBounds,
    props,
    progress,
  }
}
