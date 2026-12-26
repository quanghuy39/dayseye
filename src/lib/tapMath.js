// Hàm thuần tách lượt gửi chạm hoa và táo rụng (tối đa 50 mỗi lần gọi add_taps).
export const MAX_TAP_BATCH = 50

export function takeTapBatch(pending, max = MAX_TAP_BATCH) {
  const flowers = Math.min(max, Math.max(0, Number(pending?.flowers) || 0))
  const apples = Math.min(max, Math.max(0, Number(pending?.apples) || 0))
  const rest = {
    flowers: Math.max(0, (Number(pending?.flowers) || 0) - flowers),
    apples: Math.max(0, (Number(pending?.apples) || 0) - apples),
  }
  return { send: { flowers, apples }, rest }
}
