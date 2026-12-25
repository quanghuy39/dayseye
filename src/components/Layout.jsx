// Khung chung của các trang: sidebar (từ 768px), nội dung, menu dưới (dưới 768px).
// bottomNav={false} thì bỏ menu dưới.
import { Outlet } from 'react-router'
import BottomNav from './BottomNav.jsx'
import Sidebar from './Sidebar.jsx'

export default function Layout({ bottomNav = true }) {
  return (
    <>
      <Sidebar />
      {/* Outlet là chỗ React Router đặt trang đang mở. */}
      <Outlet />
      {bottomNav && <BottomNav />}
    </>
  )
}
