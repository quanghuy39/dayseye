// Khung chung của các trang: sidebar (từ 768px), nội dung, menu dưới (dưới 768px).
import { Outlet } from 'react-router'
import BottomNav from './BottomNav.jsx'
import Sidebar from './Sidebar.jsx'

export default function Layout() {
  return (
    <>
      <Sidebar />
      {/* Outlet là chỗ React Router đặt trang đang mở. */}
      <Outlet />
      <BottomNav />
    </>
  )
}
