// Danh mục 8 cảnh vật mở bằng điều kiện (mục 2.20) và hàm kiểm tra điều kiện.
// Hàm thuần không gọi Supabase để kiểm tra được bằng npm test.

export const SCENERY_LIST = [
  {
    kind: 'jar',
    label: 'Chum nước',
    storyName: 'chum nước',
    condition: 'Tưới cây được 2 ngày',
    hidden: false,
    max: 2,
    progressKey: 'wateredDays',
  },
  {
    kind: 'mailbox',
    label: 'Hòm thư',
    storyName: 'hòm thư',
    condition: 'Mở lá thư tương lai đầu tiên',
    hidden: false,
    max: 1,
    progressKey: 'opened_letters',
  },
  {
    kind: 'rainbow',
    label: 'Cầu vồng',
    storyName: 'cầu vồng',
    condition: 'Có 5 cảm xúc khác nhau trong một tháng',
    hidden: false,
    max: 5,
    progressKey: 'max_month_moods',
  },
  {
    kind: 'bench',
    label: 'Ghế gỗ',
    storyName: 'ghế gỗ',
    condition: 'Trả lời 30 câu hỏi',
    hidden: false,
    max: 30,
    progressKey: 'answers_count',
  },
  {
    kind: 'pinwheel',
    label: 'Chong chóng',
    storyName: 'chong chóng',
    condition: 'Chạm hoa 50 lần',
    hidden: true,
    max: 50,
    progressKey: 'flower_taps',
  },
  {
    kind: 'basket',
    label: 'Giỏ táo',
    storyName: 'giỏ táo',
    condition: 'Làm rụng 10 quả táo ở cây lớn',
    hidden: true,
    max: 10,
    progressKey: 'apple_drops',
  },
  {
    kind: 'lantern',
    label: 'Đèn lồng',
    storyName: '4 đèn lồng',
    condition: 'Viết bài từ 22:00 đến 4:59 trong 3 đêm',
    hidden: true,
    max: 3,
    progressKey: 'night_days',
  },
  {
    kind: 'balloon',
    label: 'Khinh khí cầu',
    storyName: 'khinh khí cầu',
    condition: 'Viết bài từ 5:00 đến 6:59 trong 3 ngày',
    hidden: true,
    max: 3,
    progressKey: 'morning_days',
  },
]

export const SCENERY_BY_KIND = Object.fromEntries(SCENERY_LIST.map((item) => [item.kind, item]))
export const SCENERY_KINDS = new Set(SCENERY_LIST.map((item) => item.kind))

export function getSceneryProgressValue(item, { wateredDays = 0, progress = {} } = {}) {
  if (item.progressKey === 'wateredDays') {
    const val = Array.isArray(wateredDays) ? wateredDays.length : Number(wateredDays) || 0
    return Math.max(0, val)
  }
  return Math.max(0, Number(progress?.[item.progressKey]) || 0)
}

export function getEligibleScenery({ wateredDays = 0, progress = {} } = {}) {
  return SCENERY_LIST.filter(
    (item) => getSceneryProgressValue(item, { wateredDays, progress }) >= item.max,
  ).map((item) => item.kind)
}
