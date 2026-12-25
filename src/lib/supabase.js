// Kết nối tới Supabase. Mọi nơi cần đọc, ghi dữ liệu đều dùng biến supabase ở đây.
import { createClient } from '@supabase/supabase-js'

// Hai giá trị này công khai được. Quyền truy cập do database kiểm soát.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Thiếu cấu hình thì main.jsx hiện thông báo thay vì trang trắng.
export const isConfigured = Boolean(url && key)
export const supabase = isConfigured ? createClient(url, key) : null
