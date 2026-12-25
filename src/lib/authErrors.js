// Đổi lỗi đăng nhập, đăng ký, đổi mật khẩu của Supabase thành câu tiếng Việt dễ hiểu.
export const NETWORK_ERROR = 'Không kết nối được. Kiểm tra mạng rồi thử lại.'

const MESSAGES = {
  invalid_credentials: 'Email hoặc mật khẩu chưa đúng. Kiểm tra rồi thử lại.',
  user_already_exists: 'Email này đã đăng ký. Hãy đăng nhập.',
  email_exists: 'Email này đã đăng ký. Hãy đăng nhập.',
  current_password_invalid: 'Mật khẩu hiện tại chưa đúng.',
  same_password: 'Mật khẩu mới phải khác mật khẩu hiện tại.',
  weak_password: 'Mật khẩu cần ít nhất 8 ký tự.',
  email_address_invalid: 'Email này không dùng được. Hãy kiểm tra lại.',
  over_request_rate_limit: 'Bạn đã thử quá nhiều lần. Đợi vài phút rồi thử lại.',
}

export function getAuthErrorMessage(error) {
  if (error.name === 'AuthRetryableFetchError') return NETWORK_ERROR
  if (error.status === 429) return MESSAGES.over_request_rate_limit
  return MESSAGES[error.code] ?? 'Có lỗi xảy ra. Hãy thử lại sau ít phút.'
}
