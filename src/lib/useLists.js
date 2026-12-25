// Hook lấy danh sách loại nhật ký và cảm xúc của người đang đăng nhập.
// Lần sau mở trang khác thì hiện ngay danh sách đã lấy, rồi mới cập nhật lại từ Supabase.
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import { getDbErrorMessage } from './dbErrors.js'
import { supabase } from './supabase.js'

let cache = { userId: null, lists: null }

async function loadLists() {
  // done và drafts là số bài đã hoàn thành và số bản nháp thuộc loại hoặc cảm xúc đó.
  const counts = 'done:entries(count), drafts:entries(count)'
  const [categories, moods] = await Promise.all([
    supabase
      .from('categories')
      .select(`id, name, color, is_default, ${counts}`)
      .eq('done.status', 'done')
      .eq('drafts.status', 'draft')
      .order('is_default', { ascending: false }) // "Cá nhân" luôn đứng đầu
      .order('name'),
    supabase
      .from('moods')
      .select(`id, name, flower, color, face, position, is_hidden, ${counts}`)
      .eq('done.status', 'done')
      .eq('drafts.status', 'draft')
      .order('position')
      .order('id'),
  ])
  const error = categories.error ?? moods.error
  if (error) throw error

  const readCounts = (row) => ({ ...row, done: row.done[0].count, drafts: row.drafts[0].count })
  return { categories: categories.data.map(readCounts), moods: moods.data.map(readCounts) }
}

// lists là null khi chưa lấy được lần nào.
export function useLists() {
  const { user } = useAuth()
  const [lists, setLists] = useState(cache.userId === user.id ? cache.lists : null)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    try {
      const newLists = await loadLists()
      cache = { userId: user.id, lists: newLists }
      setLists(newLists)
      setError('')
      return newLists
    } catch (loadError) {
      setError(getDbErrorMessage(loadError))
      return null
    }
  }, [user.id])

  useEffect(() => {
    reload()
  }, [reload])

  return { lists, error, reload }
}
