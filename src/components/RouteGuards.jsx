// Kiểm soát trang nào mở được khi đã hoặc chưa đăng nhập.
// Đây chỉ là phần chuyển trang. Dữ liệu được bảo vệ bằng phân quyền ở database.
import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../lib/AuthContext.jsx'

// Các trang cần đăng nhập. Chưa đăng nhập thì chuyển đi và nhớ trang định mở.
export function RequireAuth() {
  const { user, signingOut } = useAuth()
  const location = useLocation()

  if (user) return <Outlet />
  // Tự bấm đăng xuất thì không nhớ trang cũ, lần đăng nhập sau vào trang chủ.
  const from = signingOut ? '/' : location.pathname + location.search
  return <Navigate to="/dang-nhap" replace state={{ from }} />
}

// Trang đăng nhập, đăng ký. Đăng nhập xong thì quay lại trang định mở.
export function GuestOnly() {
  const { user } = useAuth()
  const location = useLocation()

  if (user) return <Navigate to={location.state?.from ?? '/'} replace />
  return <Outlet />
}
