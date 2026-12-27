// Khung chung của các trang: sidebar (từ 768px), nội dung, menu dưới (dưới 768px).
// bottomNav={false} thì bỏ menu dưới.
import { Outlet, useLocation } from 'react-router'
import BottomNav from './BottomNav.jsx'
import Sidebar from './Sidebar.jsx'

export default function Layout({ bottomNav = true }) {
  const { pathname, search } = useLocation()
  // Đang ở bên trong rổ táo (/nhac-nho?xem=ro-tao) thì ẩn cả sidebar và menu dưới.
  const hideChrome = pathname === '/nhac-nho' && new URLSearchParams(search).get('xem') === 'ro-tao'
  return (
    <>
      {!hideChrome && <Sidebar />}
      {/* Outlet là chỗ React Router đặt trang đang mở. */}
      <Outlet />
      {!hideChrome && bottomNav && <BottomNav />}
    </>
  )
}
