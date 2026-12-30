// Kết nối tới Supabase. Mọi nơi cần đọc, ghi dữ liệu đều dùng biến supabase ở đây.
import { createClient } from '@supabase/supabase-js'
import { openData } from './vault.js'

// Hai giá trị này công khai được. Quyền truy cập do database kiểm soát.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Thiếu cấu hình thì main.jsx hiện thông báo thay vì trang trắng.
export const isConfigured = Boolean(url && key)
export const supabase = isConfigured ? createClient(url, key) : null

// Chạy một câu lệnh, có lỗi thì ném ra (throw) để nơi gọi xử lý.
// Quá 15 giây không có trả lời thì coi như mất mạng, để trang không chờ mãi.
export async function run(query) {
  const { data, error, count } = await query.abortSignal(AbortSignal.timeout(15000))
  if (error) throw error
  const opened = await openData(data)
  return { data: opened, count }
}
