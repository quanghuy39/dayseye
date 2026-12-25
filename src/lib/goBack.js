// Quay lại trang trước. Nếu mở thẳng bằng link, không có trang trước, thì sang trang fallback.
export function goBack(navigate, fallback) {
  // React Router ghi số thứ tự trang vào history.state.idx, trang đầu tiên là 0.
  if (window.history.state?.idx > 0) navigate(-1)
  else navigate(fallback, { replace: true })
}
