// Đổi lỗi đọc, ghi dữ liệu của Supabase thành câu tiếng Việt dễ hiểu.
import { NETWORK_ERROR } from './authErrors.js'

const MESSAGES = {
  42501: 'Phiên đăng nhập đã hết hạn. Hãy tải lại trang và đăng nhập lại.',
  23503: 'Loại hoặc cảm xúc đã chọn không còn nữa. Hãy chọn lại.',
  23514: 'Có thông tin chưa hợp lệ. Kiểm tra lại rồi thử lưu lần nữa.',
}

// Lỗi của database luôn có mã 5 ký tự hoặc bắt đầu bằng PGRST. Không có mã nghĩa là chưa tới được Supabase.
export function isNetworkError(error) {
  if (error?.code === 'MISSING_KEY') return false
  return !/^([0-9A-Z]{5}|PGRST\w*)$/.test(String(error.code ?? ''))
}

// Lỗi do dữ liệu sai thì gửi lại y như cũ vẫn sai, nên không tự thử lại.
export function canRetry(error) {
  if (error?.code === 'MISSING_KEY') return false
  return !/^(P0001|22...|23...)$/.test(String(error.code ?? ''))
}

export function getDbErrorMessage(error) {
  if (error?.code === 'MISSING_KEY') return error.message
  if (isNetworkError(error)) return NETWORK_ERROR
  if (error.code === 'P0001') return `${error.message}.` // câu tiếng Việt viết sẵn trong trigger
  if (/^PGRST30/.test(error.code)) return MESSAGES[42501]
  return MESSAGES[error.code] ?? 'Có lỗi xảy ra. Hãy thử lại sau ít phút.'
}
