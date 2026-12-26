// Phần dùng chung khi mua và bán đồ ở Cửa hàng, Ao sen và hộp "Khu vườn của tôi".
// Giữ mã UUID khi lỗi mạng để bấm lại không trừ hạt hai lần; database từ chối thì hiện đúng lý do.
import { getDbErrorMessage } from './dbErrors.js'
import { supabase } from './supabase.js'

// Lỗi do database từ chối (có mã lỗi PostgreSQL/PostgREST) thì không phải lỗi mạng.
export function isDatabaseRejection(err) {
  return Boolean(err && typeof err.code === 'string' && err.code.length > 0)
}

// Mua một món đồ bằng RPC buy_item.
// pendingIdsRef: ref giữ { [key]: uuid } để đóng hộp/bảng rồi mở lại vẫn gửi đúng mã cũ.
// onRecover(id): gọi khi lỗi mạng để kiểm tra xem máy chủ đã ghi món đó chưa; trả về { ok, item?, total?, message? } hoặc null.
export async function buyShopItem({
  pendingIdsRef,
  key,
  kind,
  isShown = true,
  x = null,
  onRecover,
}) {
  const id = pendingIdsRef.current[key] ?? crypto.randomUUID()
  pendingIdsRef.current[key] = id

  try {
    const { data, error } = await supabase.rpc('buy_item', {
      p_id: id,
      p_kind: kind,
      p_is_shown: isShown,
      p_x: x,
    })
    if (error) throw error
    delete pendingIdsRef.current[key]
    return {
      ok: true,
      id,
      total: data.total,
      item: data.item,
      alreadyBought: Boolean(data.already_bought),
      error: '',
    }
  } catch (err) {
    if (isDatabaseRejection(err)) {
      delete pendingIdsRef.current[key]
      return { ok: false, id, error: getDbErrorMessage(err) }
    }
    if (onRecover) {
      try {
        const recovered = await onRecover(id)
        if (recovered?.ok) {
          delete pendingIdsRef.current[key]
          return {
            ok: true,
            id,
            total: recovered.total,
            item: recovered.item ?? null,
            alreadyBought: true,
            error: '',
          }
        }
      } catch {
        // Vẫn mất mạng: giữ nguyên mã trong pendingIdsRef cho lần bấm sau.
      }
    }
    return { ok: false, id, error: 'Chưa mua được, bấm lại để thử.' }
  }
}

// Bán một món đồ bằng RPC sell_item.
export async function sellShopItem(id) {
  const { data, error } = await supabase.rpc('sell_item', { p_id: id })
  if (error) throw error
  return { total: data.total, sold: Boolean(data.sold), refund: data.refund ?? 0 }
}
