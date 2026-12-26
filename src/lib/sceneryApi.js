// Gọi Supabase RPC lấy tiến độ 8 cảnh vật (trừ số ngày tưới tính ở garden.js).
import { supabase } from './supabase.js'

export async function getSpecialProgress() {
  const { data, error } = await supabase.rpc('get_special_progress')
  if (error) throw error
  return data ?? {}
}
