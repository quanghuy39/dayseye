// API đọc số bình tưới hòa hôi chưa dùng và gọi RPC rescue_day (mục 2.26).
import { supabase } from './supabase.js'

export const STREAK_CAN_KIND = 'streak_can'
export const STREAK_CAN_PRICE = 20

// Đọc các bình chưa dùng của người đang đăng nhập (used_day trống).
export async function getUnusedStreakCans() {
  const { data, error } = await supabase
    .from('garden_items')
    .select('id, kind, used_day, created_at')
    .eq('kind', STREAK_CAN_KIND)
    .is('used_day', null)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

// Cứu một ngày bị lỡ. allowBuy = false chỉ dùng bình có sẵn, không bao giờ tự mua.
export async function rescueDay(day, allowBuy = false) {
  const { data, error } = await supabase.rpc('rescue_day', {
    p_day: day,
    p_allow_buy: allowBuy,
  })
  if (error) throw error
  return {
    total: typeof data?.total === 'number' ? data.total : null,
    cansLeft: typeof data?.cans_left === 'number' ? data.cans_left : null,
    usedDay: data?.used_day ?? day,
    already: Boolean(data?.already),
  }
}
