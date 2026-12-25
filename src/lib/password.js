// Quy tắc của mật khẩu mới, dùng chung cho trang đăng ký và trang Tài khoản.
// Trả về lỗi theo tên ô, không có lỗi thì trả về {}.
export function checkNewPassword(password, confirm) {
  const errors = {}
  if (password.length < 8) errors.password = 'Mật khẩu cần ít nhất 8 ký tự.'
  else if (password.length > 72) errors.password = 'Mật khẩu dài nhất 72 ký tự.'
  if (confirm !== password) errors.confirm = 'Mật khẩu nhập lại không khớp.'
  return errors
}
