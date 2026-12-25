// Giữ thông tin đăng nhập dùng chung cho cả web. Trang nào cần thì gọi useAuth().
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase.js'

const AuthContext = createContext(null)

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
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
      setLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  // Đổi người dùng thì lấy tên hiển thị của người đó.
  useEffect(() => {
    if (!user) return
    let ignore = false // tránh nhận kết quả đến muộn của người dùng trước
    supabase
      .from('profiles')
      .select('id, display_name')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!ignore && data) setProfile(data)
      })
    return () => {
      ignore = true
    }
  }, [user])

  // Trong lúc chờ hồ sơ, dùng tạm tên đã nhập khi đăng ký.
  const displayName =
    profile && profile.id === user?.id ? profile.display_name : (user?.user_metadata.display_name ?? '')

  // Chỉ đăng xuất trên thiết bị này, các thiết bị khác vẫn giữ đăng nhập.
  async function signOut() {
    setSigningOut(true)
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) setSigningOut(false)
    return error
  }

  return <AuthContext value={{ user, displayName, loading, signingOut, signOut }}>{children}</AuthContext>
}
