// Khai báo đường dẫn của các trang và đổi cảnh nền theo giờ Hà Nội.
import { useEffect, useLayoutEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import GardenLoader from './components/GardenLoader.jsx'
import GuideLayer from './components/GuideLayer.jsx'
import KeyGate from './components/KeyGate.jsx'
import Layout from './components/Layout.jsx'
import { GuestOnly, RequireAuth } from './components/RouteGuards.jsx'
import { useAuth } from './lib/AuthContext.jsx'
import { getGreeting, getScene, toDay } from './lib/dates.js'
import { DueLettersProvider } from './lib/DueLettersContext.jsx'
import { GuideProvider } from './lib/GuideContext.jsx'
import { KeyProvider } from './lib/KeyContext.jsx'
import { MemoriesBadgeProvider } from './lib/MemoriesBadgeContext.jsx'
import { SceneryProvider } from './lib/SceneryContext.jsx'
import { SeedsProvider } from './lib/SeedsContext.jsx'
import { startScenePlay } from './lib/scenePlay.js'
import { useNow } from './lib/useNow.js'
import { useViewport } from './lib/useViewport.js'
import AccountPage from './pages/AccountPage.jsx'
import CalendarPage from './pages/CalendarPage.jsx'
import EntryPage from './pages/EntryPage.jsx'
import GazettePage from './pages/GazettePage.jsx'
import GreenhousePage from './pages/GreenhousePage.jsx'
import HomePage from './pages/HomePage.jsx'
import JournalPage from './pages/JournalPage.jsx'
import LetterPage from './pages/LetterPage.jsx'
import LettersPage from './pages/LettersPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import MemoriesPage from './pages/MemoriesPage.jsx'
import MoodsPage from './pages/MoodsPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import NotificationsPage from './pages/NotificationsPage.jsx'
import PondPage from './pages/PondPage.jsx'
import QuestionPage from './pages/QuestionPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ReminderPage from './pages/ReminderPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import ShopPage from './pages/ShopPage.jsx'
import TrashPage from './pages/TrashPage.jsx'
import VersionsPage from './pages/VersionsPage.jsx'
import WriteLetterPage from './pages/WriteLetterPage.jsx'
import WritePage from './pages/WritePage.jsx'

export default function App() {
  const { loading } = useAuth()
  const now = useNow()
  const scene = getScene(now)
  useViewport()
  useEffect(startScenePlay, []) // nền tương tác, nghe một lần cho mọi trang

  // Chỉ đổi một thuộc tính trên thẻ <html>, màu do index.css quyết định.
  // Nhờ vậy các trang không bị tạo lại và chữ đang gõ không mất.
  useLayoutEffect(() => {
    document.documentElement.dataset.scene = scene
  }, [scene])

  // Chỉ xảy ra lúc mới mở web, khi chưa biết đã đăng nhập hay chưa.
  if (loading) return <GardenLoader variant="fullscreen" message="Đang mở khu vườn của bạn…" />

  return (
    <KeyProvider>
      <KeyGate>
        <DueLettersProvider today={toDay(now)}>
      <MemoriesBadgeProvider today={toDay(now)}>
        <SeedsProvider>
          <SceneryProvider>
            <GuideProvider>
            <Routes>
        <Route element={<GuestOnly />}>
          <Route path="/dang-nhap" element={<LoginPage />} />
          <Route path="/dang-ky" element={<RegisterPage />} />
        </Route>

        <Route element={<RequireAuth />}>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage now={now} greeting={getGreeting(now)} scene={scene} />} />
            <Route path="/nhat-ky" element={<JournalPage />} />
            <Route path="/nhat-ky/da-xoa" element={<Navigate to="/da-xoa" replace />} />
            <Route path="/da-xoa" element={<TrashPage />} />
            <Route path="/thu" element={<LettersPage />} />
            <Route path="/lich" element={<CalendarPage />} />
            <Route path="/ky-niem" element={<MemoriesPage />} />
            <Route path="/nhac-nho" element={<ReminderPage now={now} scene={scene} />} />
            <Route path="/cua-hang" element={<ShopPage />} />
            <Route path="/thong-bao" element={<NotificationsPage />} />
            <Route path="/tai-khoan" element={<AccountPage />} />
            <Route path="/cai-dat" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          {/* Các trang này trên điện thoại có nút quay lại thay cho menu dưới. */}
          <Route element={<Layout bottomNav={false} />}>
            <Route path="/nhat-ky/:id" element={<EntryPage />} />
            <Route path="/nhat-ky/:id/ban-cu" element={<VersionsPage />} />
            <Route path="/cam-xuc" element={<MoodsPage />} />
            <Route path="/cau-hoi" element={<QuestionPage />} />
            <Route path="/thu/viet" element={<WriteLetterPage />} />
          </Route>
          <Route path="/thu/:id" element={<LetterPage />} />
          <Route path="/vuon-tam-tri" element={<GazettePage />} />
          <Route path="/vuon-tam-tri/:id" element={<GazettePage />} />
          <Route path="/nha-kinh" element={<GreenhousePage now={now} scene={scene} />} />
          <Route path="/ao-sen" element={<PondPage now={now} scene={scene} />} />
          {/* Trang viết nằm ngoài Layout vì không có sidebar và menu dưới. Hai đường dẫn chung một
              WritePage, nên lúc bài mới được tạo và địa chỉ đổi thì trang không bị tạo lại. */}
          <Route element={<WritePage />}>
            <Route path="/nhat-ky/viet" element={null} />
            <Route path="/nhat-ky/:id/sua" element={null} />
          </Route>
        </Route>
            </Routes>
            <GuideLayer />
            </GuideProvider>
          </SceneryProvider>
        </SeedsProvider>
      </MemoriesBadgeProvider>
    </DueLettersProvider>
      </KeyGate>
    </KeyProvider>
  )
}
