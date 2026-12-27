// Danh sách toàn bộ chỉ dẫn trong web và hàm thuần chọn chỉ dẫn nào được hiện (mục 2.25).
// Thêm chức năng mới sau này chỉ cần thêm một mục vào FEATURE_GUIDES.
// Không gọi Supabase để kiểm tra được bằng npm test.

export const MAX_SEEN_GUIDES = 60

// Mã đã xem của người mới và tài khoản cũ
export const GUIDE_KEYS = {
  WELCOME: 'welcome',
  EXISTING_INTRO: 'existing_intro',
  PAGE_QUESTION: 'page_question',
  PAGE_LETTERS: 'page_letters',
  FEAT_WATER: 'feat_water',
  FEAT_DUE_LETTER: 'feat_due_letter',
  FEAT_BOUQUET: 'feat_bouquet',
  FEAT_MEMORIES: 'feat_memories',
  FEAT_MEMORIES_JAR: 'feat_memories_jar',
  FEAT_LETTER_MENU: 'feat_letter_menu',
  FEAT_POND: 'feat_pond',
  FEAT_GREENHOUSE: 'feat_greenhouse',
  FEAT_TREE: 'feat_tree',
  FEAT_ANIMAL: 'feat_animal',
  FEAT_ANIMAL_DRAG: 'feat_animal_drag',
  FEAT_SCENERY: 'feat_scenery',
  FEAT_RARE: 'feat_rare',
  FEAT_SHOP: 'feat_shop',
  // Thêm ở phiên bản 30 (mục 2.25)
  FEAT_REMINDER: 'feat_reminder',
  FEAT_FLOWER_DRAG: 'feat_flower_drag',
  PAGE_REMINDER: 'page_reminder',
  FEAT_APPLE_BASKET: 'feat_apple_basket',
  FEAT_DAILY_NOTE: 'feat_daily_note',
  PAGE_TRASH: 'page_trash',
  FEAT_DAY_GROUP: 'feat_day_group',
}

// Các mã thêm ở phiên bản 30: tài khoản đang dùng KHÔNG được tự đánh dấu đã xem.
export const V30_GUIDE_IDS = new Set([
  GUIDE_KEYS.FEAT_REMINDER,
  GUIDE_KEYS.FEAT_FLOWER_DRAG,
  GUIDE_KEYS.PAGE_REMINDER,
  GUIDE_KEYS.FEAT_APPLE_BASKET,
  GUIDE_KEYS.FEAT_DAILY_NOTE,
  GUIDE_KEYS.PAGE_TRASH,
  GUIDE_KEYS.FEAT_DAY_GROUP,
])

// 5 bước cho người mới (đăng nhập lần đầu sau khi đăng ký)
export const NEW_USER_STEPS = {
  sprout: {
    id: 'new_1_sprout',
    step: 1,
    of: 5,
    target: 'today-sprout',
    title: 'Mỗi ngày là một cái cây',
    text: 'Chạm vào mầm của hôm nay để viết.',
    laterLabel: 'Để sau',
    round: 26,
    pad: 8,
  },
  moods: {
    id: 'new_2_moods',
    step: 2,
    of: 5,
    target: 'moods',
    title: 'Hôm nay bạn thấy thế nào?',
    text: 'Mỗi cảm xúc nở ra một loài hoa. Chạm chọn một bông.',
    laterLabel: 'Để sau',
    side: 'v',
    round: 22,
    pad: 8,
  },
  paper: {
    id: 'new_3_paper',
    step: 3,
    of: 5,
    target: 'paper',
    title: 'Viết vài dòng thôi cũng được',
    text: 'Chữ được tự lưu, lỡ tắt trang cũng không mất.',
    laterLabel: 'Để sau',
    side: 'v',
    round: 22,
    pad: 8,
  },
  done: {
    id: 'new_3_done',
    step: 3,
    of: 5,
    target: 'done',
    title: 'Viết xong thì bấm Hoàn thành',
    text: 'Cứ viết thoải mái, không cần vội.',
    laterLabel: 'Đã hiểu',
    soft: true,
    side: 'v',
    round: 32,
    pad: 6,
  },
  ask: {
    id: 'new_4_ask',
    step: 4,
    of: 5,
    target: 'ask',
    title: 'Hôm nào chưa biết viết gì',
    text: 'Mỗi ngày có một câu hỏi. Trả lời cũng tính là đã viết.',
    laterLabel: 'Đã hiểu',
    side: 'v',
    round: 22,
    pad: 10,
  },
  dots: {
    id: 'new_5_dots',
    step: 5,
    of: 5,
    target: 'dots',
    title: 'Bên kia đồi còn một khu vườn',
    text: 'Lướt ngang, hoặc chạm vào dấu chấm này.',
    laterLabel: 'Để sau',
    round: 30,
    pad: 6,
  },
}

// 3 chỗ của phần bổ sung (tài khoản cũ & Xem lại chỉ dẫn)
export const INTRO_STEPS = [
  {
    key: 'ask',
    target: 'ask',
    title: 'Trả lời câu hỏi cũng tính là đã viết',
    text: 'Hôm nào bận, trả lời một câu là đủ giữ chuỗi ngày.',
    side: 'v',
    round: 22,
    pad: 10,
  },
  {
    key: 'letter',
    target: 'nav-letter',
    title: 'Gửi thư cho chính bạn',
    text: 'Viết hôm nay, hẹn ngày mở. Tới ngày đó web sẽ báo.',
    round: 20,
    pad: 5,
  },
  {
    key: 'dots',
    target: 'dots',
    title: 'Bên kia đồi còn một khu vườn',
    text: 'Lướt ngang, hoặc chạm vào dấu chấm này.',
    round: 30,
    pad: 6,
  },
]

// Chỉ dẫn lần đầu mở trang Câu hỏi mỗi ngày
export const QUESTION_PAGE_STEPS = [
  {
    key: 'q-makeup',
    target: 'q-makeup',
    title: 'Lỡ một ngày vẫn trả lời bù được',
    text: 'Vòng nét đứt là ngày chưa trả lời, còn hạn trong 3 ngày. Chạm thử.',
    side: 'v',
    round: 22,
    pad: 5,
  },
  {
    key: 'q-box',
    target: 'q-box',
    title: 'Vài chữ cũng được',
    text: 'Trả lời rồi vẫn sửa lại được bất cứ lúc nào.',
    round: 26,
    pad: 8,
  },
]

// Chỉ dẫn lần đầu mở trang Thư tương lai
export const LETTER_PAGE_STEPS = [
  {
    key: 'wl',
    target: 'write-letter',
    title: 'Viết cho bạn của sau này',
    text: 'Chạm vào đây để viết lá thư đầu tiên.',
    round: 32,
    pad: 6,
  },
  {
    key: 'when',
    target: 'letter-when',
    title: 'Hẹn ngày mở thư',
    text: 'Tới ngày đó, web báo cho bạn. Chạm chọn một ngày.',
    round: 26,
    pad: 8,
  },
  {
    key: 'seal',
    target: 'letter-seal',
    title: 'Niêm phong là cất đi thật',
    text: 'Trước ngày mở, bạn không đọc và không sửa lại được.',
    soft: true,
    side: 'v',
    round: 32,
    pad: 6,
    laterLabel: 'Đã hiểu',
  },
]

// 12 chỉ dẫn chức năng mới mở, xếp theo đúng thứ tự ưu tiên mục 2.25.
// Thêm chức năng mới sau này chỉ cần thêm một mục vào mảng này.
export const FEATURE_GUIDES = [
  {
    id: GUIDE_KEYS.FEAT_WATER,
    where: 'home',
    target: 'water-can',
    title: 'Hôm qua bạn lỡ một ngày',
    text: 'Chạm vào bình tưới để viết bù và nối lại chuỗi.',
    isNew: true,
    round: 26,
    pad: 8,
    when: (ctx) => Boolean(ctx.hasWaterableDay),
  },
  {
    id: GUIDE_KEYS.FEAT_DUE_LETTER,
    where: 'home',
    target: 'due-letter',
    title: 'Lá thư bạn hẹn đã tới',
    text: 'Chạm vào đây để bóc dấu niêm phong và đọc.',
    isNew: true,
    round: 26,
    pad: 8,
    when: (ctx) => Boolean(ctx.hasDueLetter),
  },
  {
    id: GUIDE_KEYS.FEAT_BOUQUET,
    where: 'home',
    target: 'bouquet-card',
    title: 'Bó hoa của tháng đã sẵn sàng',
    text: 'Hoa của cả tháng đã gom thành bó. Chạm để mở.',
    isNew: true,
    round: 24,
    pad: 6,
    when: (ctx) => Boolean(ctx.hasBouquetCard),
  },
  {
    id: GUIDE_KEYS.FEAT_MEMORIES,
    where: 'menu',
    target: 'nav-memory',
    title: 'Hũ kỷ niệm đã mở',
    text: 'Bạn viết đủ 30 ngày rồi. Chạm vào đây để xem.',
    isNew: true,
    round: 20,
    pad: 5,
    when: (ctx) => (ctx.totalDays ?? 0) >= 30,
  },
  {
    id: GUIDE_KEYS.FEAT_LETTER_MENU,
    where: 'menu',
    target: 'nav-letter',
    title: 'Gửi thư cho chính bạn',
    text: 'Viết hôm nay, hẹn ngày mở. Tới ngày đó web sẽ báo.',
    isNew: false,
    round: 20,
    pad: 5,
    when: (ctx) => !ctx.isExistingUser && (ctx.totalDays ?? 0) >= 2 && !ctx.hasAnyLetter,
  },
  {
    id: GUIDE_KEYS.FEAT_POND,
    where: 'garden',
    target: 'pond',
    title: 'Khu vườn có ao sen rồi',
    text: 'Chạm vào ao để xuống xem. Có một chú cá vàng đang chờ.',
    isNew: true,
    round: 90,
    pad: 6,
    when: (ctx) => (ctx.totalDays ?? 0) >= 30,
  },
  {
    id: GUIDE_KEYS.FEAT_GREENHOUSE,
    where: 'garden',
    target: 'house',
    title: 'Nhà kính xây xong rồi',
    text: 'Bó hoa mỗi tháng nằm trong đó. Chạm để vào xem.',
    isNew: true,
    round: 32,
    pad: 6,
    when: (ctx) => (ctx.totalDays ?? 0) >= 60,
  },
  {
    id: GUIDE_KEYS.FEAT_TREE,
    where: 'garden',
    target: 'tree',
    title: 'Cây lớn có xích đu rồi',
    text: 'Chạm vào cây, hoặc kéo thử xích đu.',
    isNew: true,
    round: 36,
    pad: 6,
    when: (ctx) => (ctx.totalDays ?? 0) >= 120,
  },
  {
    id: GUIDE_KEYS.FEAT_ANIMAL,
    where: 'garden',
    target: 'animal',
    title: 'Có bạn nhỏ ghé vườn',
    text: 'Chạm thử vào bạn ấy xem.',
    isNew: true,
    round: 28,
    pad: 8,
    when: (ctx) => Boolean(ctx.hasShownAnimal),
  },
  {
    id: GUIDE_KEYS.FEAT_ANIMAL_DRAG,
    where: 'garden',
    target: 'animal',
    title: 'Kéo hai bạn lại gần nhau',
    text: 'Kéo con này lại gần con khác để chúng chơi với nhau.',
    isNew: true,
    round: 28,
    pad: 8,
    on: 'drag',
    when: (ctx) => Boolean(ctx.hasTwoShownAnimals && !ctx.isNight),
  },
  {
    id: GUIDE_KEYS.FEAT_SCENERY,
    where: 'garden',
    target: 'scenery',
    title: 'Cảnh vật này dời được',
    text: (ctx) => (ctx.isTouch ? 'Giữ ngón tay một chút rồi kéo tới chỗ bạn thích.' : 'Nhấn giữ rồi kéo tới chỗ bạn thích.'),
    isNew: true,
    round: 24,
    pad: 8,
    on: 'drag',
    when: (ctx) => Boolean(ctx.hasDraggableScenery),
  },
  {
    id: GUIDE_KEYS.FEAT_RARE,
    where: 'garden',
    target: 'mine-btn',
    title: 'Có màu hiếm mới mở',
    text: 'Mở “Khu vườn của tôi” để đổi màu cho con vật.',
    isNew: true,
    round: 30,
    pad: 6,
    when: (ctx) => Boolean(ctx.hasRareColor),
  },
  {
    id: GUIDE_KEYS.FEAT_SHOP,
    where: 'shop-entry',
    target: (ctx) => (ctx.isPhone ? 'shop-btn' : 'nav-shop'),
    title: 'Bạn đủ hạt rồi',
    text: 'Vào đây rủ thêm bạn về vườn.',
    isNew: true,
    round: 24,
    pad: 6,
    when: (ctx) => Boolean(ctx.canAffordFirstAnimal && !ctx.hasBoughtAnimal),
  },
  {
    id: GUIDE_KEYS.FEAT_REMINDER,
    where: 'menu',
    target: (ctx) => (ctx.isPhone ? 'mobile-account' : 'nav-reminder'),
    title: 'Cây nhắc nhở đã lớn',
    text: (ctx) =>
      ctx.isPhone
        ? 'Chạm ảnh của bạn, rồi chọn Cây nhắc nhở.'
        : 'Cây nhắc nhở đã lớn. Chạm vào đây để treo lời nhắc đầu tiên.',
    isNew: true,
    round: 22,
    pad: 6,
    when: (ctx) => (ctx.totalDays ?? 0) >= 5,
  },
  {
    id: GUIDE_KEYS.FEAT_FLOWER_DRAG,
    where: 'home',
    target: 'flower-cluster',
    title: 'Kéo được từng bông',
    text: 'Kéo thử một bông xem. Đừng kéo xa quá, bạn ấy dỗi đấy.',
    isNew: true,
    on: 'drag',
    round: 28,
    pad: 10,
    when: (ctx) => Boolean(ctx.hasClusterDay),
  },
]

// Chỉ dẫn lần đầu mở trang Cây nhắc nhở đã mở khóa (mục 2.25, v30)
export const REMINDER_PAGE_STEPS = [
  {
    key: 'add',
    target: 'reminder-add',
    title: 'Treo một lời lên cây',
    text: 'Lời động viên, lời cảm ơn, điều cần nhớ, gì cũng được.',
    soft: true,
    laterLabel: 'Đã hiểu',
    round: 24,
    pad: 6,
  },
  {
    key: 'note',
    target: 'reminder-note',
    title: 'Giấy không ghi chữ',
    text: 'Chạm vào để đọc.',
    round: 22,
    pad: 8,
  },
  {
    key: 'sign',
    target: 'reminder-sign',
    title: 'Mọi thứ nằm dưới lòng đất',
    text: 'Chạm tấm biển để xuống xem danh sách.',
    round: 22,
    pad: 8,
  },
]

export const APPLE_BASKET_GUIDE = {
  id: GUIDE_KEYS.FEAT_APPLE_BASKET,
  target: 'reminder-basket',
  title: 'Rổ táo đã mở',
  text: 'Mỗi quả là một điều bạn tự hào. Chạm để vào trong.',
  isNew: true,
  round: 28,
  pad: 8,
}

export const DAILY_NOTE_GUIDE = {
  id: GUIDE_KEYS.FEAT_DAILY_NOTE,
  target: 'reminder-daily-toggle',
  title: 'Mỗi ngày một lời nhắc',
  text: 'Lần đầu mở web trong ngày, một lời sẽ hiện ra. Tắt hoặc bật ở đây.',
  isNew: true,
  soft: true,
  laterLabel: 'Đã hiểu',
  round: 26,
  pad: 6,
}

// Chỉ dẫn lần đầu mở trang Đã xóa gần đây khi có ít nhất 1 tờ (mục 2.25, v30)
export const TRASH_PAGE_STEPS = [
  {
    key: 'first',
    target: 'trash-first',
    title: 'Chạm một tờ để mở to',
    text: 'Khôi phục hoặc xóa hẳn nằm trong đó.',
    round: 20,
    pad: 6,
  },
  {
    key: 'more',
    target: 'trash-more',
    title: 'Xem các tờ khác',
    text: 'Lướt lên xuống, hoặc bấm đây, để xem các tờ khác.',
    round: 22,
    pad: 6,
  },
  {
    key: 'basket',
    target: 'trash-basket',
    title: 'Kéo giỏ ra hứng lá',
    text: 'Đầy rồi thì chạm thử.',
    round: 26,
    pad: 8,
  },
]

export const DAY_GROUP_GUIDE = {
  id: GUIDE_KEYS.FEAT_DAY_GROUP,
  target: 'day-group',
  title: 'Gom theo ngày',
  text: 'Các bài cùng ngày nằm chung một khối.',
  soft: true,
  laterLabel: 'Đã hiểu',
  round: 20,
  pad: 6,
}

// Chỉ dẫn phụ khi lần đầu vào trang Kỷ niệm sau khi mở khóa hũ
export const MEMORIES_JAR_GUIDE = {
  id: GUIDE_KEYS.FEAT_MEMORIES_JAR,
  target: 'memories-jar',
  title: 'Chạm vào hũ',
  text: 'Một tờ giấy bay ra, là một ngày cũ của bạn.',
  isNew: true,
  round: 44,
  pad: 8,
}

// Trả về danh sách các bước của hộp bổ sung cho tài khoản cũ (hoặc cả 3 khi Xem lại).
export function getIntroSteps({ hasAnsweredAny = false, hasSentAnyLetter = false, includeUsed = false } = {}) {
  if (includeUsed) return [...INTRO_STEPS]
  return INTRO_STEPS.filter((step) => {
    if (step.key === 'ask' && hasAnsweredAny) return false
    if (step.key === 'letter' && hasSentAnyLetter) return false
    return true
  })
}

// Câu mô tả hộp bổ sung ghi đúng số chỗ còn lại.
export function getExistingIntroCopy(stepCount) {
  const countText = stepCount === 1 ? '1 chỗ này' : `${stepCount} chỗ này`
  return {
    title: 'Có vài chỗ có thể bạn chưa để ý',
    text: `Xem nhanh ${countText} nhé? Hộp này chỉ hiện một lần.`,
  }
}

// Tính danh sách các mã đã xem sẵn cho tài khoản cũ (seen_guides === null) để không báo "Mới mở" sai.
// Các mã thêm ở phiên bản 30 (V30_GUIDE_IDS) KHÔNG tự đánh dấu đã xem để tài khoản đang dùng vẫn thấy.
export function getExistingUserAutoSeen(ctx = {}) {
  const ids = [GUIDE_KEYS.WELCOME, GUIDE_KEYS.EXISTING_INTRO]
  if (ctx.hasAnsweredAny) ids.push(GUIDE_KEYS.PAGE_QUESTION)
  if (ctx.hasSentAnyLetter) ids.push(GUIDE_KEYS.PAGE_LETTERS)
  for (const guide of FEATURE_GUIDES) {
    if (V30_GUIDE_IDS.has(guide.id)) continue
    if (guide.when(ctx)) ids.push(guide.id)
  }
  if ((ctx.totalDays ?? 0) >= 30) ids.push(GUIDE_KEYS.FEAT_MEMORIES_JAR)
  return mergeSeenIds([], ids)
}

// Gộp danh sách mã đã xem không trùng, giữ tối đa MAX_SEEN_GUIDES mục.
export function mergeSeenIds(current = [], added = []) {
  const set = new Set(Array.isArray(current) ? current : [])
  for (const id of added) {
    if (typeof id === 'string' && id.trim()) set.add(id.trim())
  }
  const arr = [...set]
  return arr.length > MAX_SEEN_GUIDES ? arr.slice(arr.length - MAX_SEEN_GUIDES) : arr
}

// Chọn đúng 1 chỉ dẫn chức năng mới theo thứ tự ưu tiên, phù hợp cảnh đang xem (`month` hoặc `garden`).
export function pickNextFeatureGuide(seen = [], ctx = {}) {
  const seenSet = new Set(Array.isArray(seen) ? seen : [])
  const onGarden = ctx.homeView === 'garden'

  for (const guide of FEATURE_GUIDES) {
    if (seenSet.has(guide.id)) continue
    if (!guide.when(ctx)) continue

    // Đang ở "Tháng này" thì chỉ dẫn của Khu vườn lớn đợi tới khi người dùng sang đó.
    if (guide.where === 'garden' && !onGarden) continue
    // Trên điện thoại, nút Cửa hàng nằm ở Khu vườn lớn nên cũng đợi khi sang đó.
    if (guide.where === 'shop-entry' && ctx.isPhone && !onGarden) continue
    // Các chỉ dẫn riêng của "Tháng này" chỉ hiện khi đang ở "Tháng này".
    if (guide.where === 'home' && onGarden) continue

    const target = typeof guide.target === 'function' ? guide.target(ctx) : guide.target
    const text = typeof guide.text === 'function' ? guide.text(ctx) : guide.text
    return { ...guide, target, text }
  }
  return null
}

// Chọn món cảnh vật kéo được để chỉ dẫn (buổi tối không chọn cầu vồng).
export function pickDraggableSceneryKey(enabledKinds = [], isNight = false) {
  const preferred = ['mailbox', 'jar', 'bench', 'basket', 'pinwheel', 'lantern', 'balloon', 'rainbow']
  const set = new Set(enabledKinds)
  for (const kind of preferred) {
    if (!set.has(kind)) continue
    if (kind === 'rainbow' && isNight) continue
    return kind === 'lantern' ? 'lantern:0' : kind
  }
  return null
}
