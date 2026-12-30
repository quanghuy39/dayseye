// Giữ thông tin đăng nhập dùng chung cho cả web. Trang nào cần thì gọi useAuth().
import { createContext, useContext, useEffect, useState } from 'react'
import { getDbErrorMessage } from './dbErrors.js'
import { clearEntrySearchCache } from './entries.js'
import { clearLocalKeysForUser, clearPendingLoginPassword } from './keyStore.js'
import { clearCache } from './pageCache.js'
import { supabase } from './supabase.js'
import { clearVault } from './vault.js'

const PROFILE_COLUMNS =
  'id, display_name, avatar_kind, avatar_flower, avatar_color, avatar_background, avatar_photo, show_characters, table_bouquet, pinned_notes, seen_guides, daily_note_on, daily_note_unlocked, daily_note_day, month_greeted, saved_gazette_ids'

const AuthContext = createContext(null)

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // Hồ sơ đã tải. id là chủ của hồ sơ, data trống nghĩa là tải không được.
  const [loaded, setLoaded] = useState({ id: null, data: null })
  const [loadCount, setLoadCount] = useState(0) // tăng lên thì tải lại hồ sơ
  const [signingOut, setSigningOut] = useState(false)
  const [loading, setLoading] = useState(true) // chỉ đúng ở lần mở web đầu tiên

  // Supabase gọi hàm này lúc mở web, đăng nhập, đăng xuất, quay lại tab và khi làm mới khóa.
  // Không gọi supabase bên trong hàm này vì có thể bị treo.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const newUser = session?.user ?? null
      // Vẫn là người cũ thì giữ nguyên, để trang không vẽ lại và không mất chữ đang gõ.
      setUser((oldUser) => (oldUser?.id === newUser?.id ? oldUser : newUser))
      if (newUser) setSigningOut(false)
      else clearCache()
      setLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  // Đổi người dùng thì lấy tên và ảnh đại diện của người đó.
  useEffect(() => {
    if (!user) return
    let ignore = false // tránh nhận kết quả đến muộn của người dùng trước
    supabase
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!ignore) setLoaded({ id: user.id, data })
      })
    return () => {
      ignore = true
    }
  }, [user, loadCount])

  // Đang chờ hồ sơ thì để trống tên, để không nháy tên cũ. Tải không được thì dùng tên đã nhập khi đăng ký.
  let profileState = 'loading'
  if (user && loaded.id === user.id) profileState = loaded.data ? 'ready' : 'error'
  const signUpName = profileState === 'error' ? (user.user_metadata.display_name ?? '') : ''
  const profile = profileState === 'ready' ? loaded.data : { display_name: signUpName, avatar_kind: 'initial' }

  function reloadProfile() {
    setLoaded({ id: null, data: null })
    setLoadCount((count) => count + 1)
  }

  // Ghi các cột trong changes. Lưu xong thì tên và ảnh đổi ngay ở mọi chỗ.
  // Trả về câu báo lỗi, hoặc chuỗi trống khi thành công.
  async function saveProfile(changes) {
    const { data, error } = await supabase
      .from('profiles')
      .update(changes)
      .eq('id', user.id)
      .select(PROFILE_COLUMNS)
      .single()
    if (error) return getDbErrorMessage(error)
    setLoaded({ id: user.id, data })
    return ''
  }

  // Chỉ đăng xuất trên thiết bị này, các thiết bị khác vẫn giữ đăng nhập.
  // Tự bấm đăng xuất: xóa chìa trên máy này (IndexedDB).
  async function signOut() {
    setSigningOut(true)
    const uid = user?.id
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) {
      setSigningOut(false)
    } else {
      if (uid) await clearLocalKeysForUser(uid)
      clearVault()
      clearEntrySearchCache()
      clearPendingLoginPassword()
      clearCache()
    }
    return error
  }

  return (
    <AuthContext
      value={{ user, loading, signingOut, signOut, profile, profileState, reloadProfile, saveProfile }}
    >
      {children}
    </AuthContext>
  )
}
