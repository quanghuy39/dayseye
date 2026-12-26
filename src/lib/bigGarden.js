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

  // Điểm đứng của chim, lọc chắc chắn không rơi vào mặt nước ao.
  const rawBirdAt = [
    { x: P(0.21), y: groundHeight * 0.89 },
    { x: P(0.3), y: groundHeight * 0.79 },
    { x: P(0.42), y: groundHeight * 0.78 },
    ...(progress.hasHouse ? [{ x: house.x - 102 * house.scale, y: house.y - 134 * house.scale }, { x: house.x + 100 * house.scale, y: house.y - 134 * house.scale }] : []),
    ...(progress.hasTree ? [{ x: tree.x - 10 * tree.scale, y: tree.y - 262 * tree.scale }, 'seat'] : []),
    ...(progress.hasPond ? [{ x: pond.x - 94 * pond.scale, y: pond.y - 122 * pond.scale }] : []),
  ]
  const birdAt = rawBirdAt.filter((pt) => pt === 'seat' || !progress.hasPond || !isInsidePondWater(pt.x, pt.y, pond))

  const butterflyAt = [
    ...(progress.hasBush ? bushes.map((bush) => ({ x: bush.x - 4 * bush.scale, y: bush.y - 46 * bush.scale })) : [{ x: P(0.335), y: groundHeight * 0.6 }]),
    ...(progress.hasHouse ? [{ x: house.x - 124 * k, y: house.y - 86 * k }, { x: house.x + 121 * k, y: house.y - 92 * k }] : []),
    ...(progress.hasPond ? [{ x: pond.x + 124 * pond.scale, y: pond.y - 60 * pond.scale }] : []),
  ]

  const beeAt = [
    ...(progress.hasBush ? bushes.map((bush) => ({ x: bush.x + 22 * bush.scale, y: bush.y - 30 * bush.scale })) : [{ x: P(0.45), y: groundHeight * 0.62 }]),
    ...(progress.hasHouse ? [{ x: house.x + 92 * k, y: house.y - 68 * k }] : []),
  ]

  // Thỏ chỉ đứng bên trái và phía trên ao, để đường nhảy giữa 2 điểm bất kỳ không băng qua mặt ao.
  const rawRabbitAt = [
    { x: P(0.14), y: groundHeight * 0.84 },
    { x: P(0.27), y: groundHeight * 0.86 },
    { x: P(0.4), y: groundHeight * 0.87 },
    { x: P(0.08), y: groundHeight * 0.8 },
    { x: P(0.5), y: groundHeight * 0.78 },
    { x: P(0.605), y: groundHeight * 0.745 },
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

  // Phụ kiện cỏ, nấm, sỏi, hoa dại (có từ 0 ngày). Tránh ao sen và lối đi ở giữa.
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
