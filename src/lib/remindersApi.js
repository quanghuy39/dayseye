// Mọi câu lệnh đọc, ghi lời nhắc, loại lời nhắc, thành tựu và lời nhắc/tháng mới trên Supabase.
import { run, supabase } from './supabase.js'
import { encryptField } from './vault.js'

export async function getNoteKinds() {
  const { data } = await run(
    supabase.from('note_kinds').select('id, name, color, position').order('position').order('id'),
  )
  return data
}

export async function createNoteKind({ name, color, position }) {
  const clean = String(name ?? '').trim()
  if (!clean || clean.length > 20) throw { code: 'P0001', message: 'Tên loại tối đa 20 ký tự' }
  const encName = await encryptField(clean)
  const { data } = await run(
    supabase.from('note_kinds').insert({ name: encName, color, position }).select('id, name, color, position').single(),
  )
  return data
}

export async function updateNoteKind(id, { name, color, position }) {
  const patch = {}
  if (name !== undefined) {
    const clean = String(name).trim()
    if (!clean || clean.length > 20) throw { code: 'P0001', message: 'Tên loại tối đa 20 ký tự' }
    patch.name = await encryptField(clean)
  }
  if (color !== undefined) patch.color = color
  if (position !== undefined) patch.position = position
  const { data } = await run(
    supabase.from('note_kinds').update(patch).eq('id', id).select('id, name, color, position').single(),
  )
  return data
}

export async function deleteNoteKind(id) {
  await run(supabase.rpc('delete_note_kind', { p_id: id }))
}

export async function getNotes() {
  const { data } = await run(
    supabase
      .from('notes')
      .select('id, kind_id, content, created_at, updated_at')
      .order('created_at', { ascending: false })
      .order('id', { ascending: false }),
  )
  return data
}

// Lưu lời nhắc. Khi thêm mới dùng id do web đặt: gặp lỗi trùng (23505) nghĩa là lần gửi trước đã lưu xong.
export async function saveNote({ id, kind_id, content, isNew }) {
  const clean = String(content ?? '').trim()
  if (!clean || clean.length > 200) throw { code: 'P0001', message: 'Lời nhắc từ 1 đến 200 ký tự' }
  const encContent = await encryptField(clean)
  if (isNew) {
    try {
      const { data } = await run(
        supabase
          .from('notes')
          .insert({ id, kind_id, content: encContent })
          .select('id, kind_id, content, created_at, updated_at')
          .single(),
      )
      return data
    } catch (error) {
      if (error.code === '23505') {
        const { data } = await run(
          supabase.from('notes').select('id, kind_id, content, created_at, updated_at').eq('id', id).single(),
        )
        return data
      }
      throw error
    }
  }
  const { data } = await run(
    supabase
      .from('notes')
      .update({ kind_id, content: encContent })
      .eq('id', id)
      .select('id, kind_id, content, created_at, updated_at')
      .single(),
  )
  return data
}

export async function deleteNote(id) {
  await run(supabase.from('notes').delete().eq('id', id))
}

export async function getAchievements() {
  const { data } = await run(
    supabase
      .from('achievements')
      .select('id, title, happened_on, detail, created_at, updated_at')
      .order('happened_on', { ascending: false })
      .order('created_at', { ascending: false }),
  )
  return data
}

export async function saveAchievement({ id, title, happened_on, detail, isNew }) {
  const cleanTitle = String(title ?? '').trim()
  const cleanDetail = String(detail ?? '').trim()
  if (!cleanTitle || cleanTitle.length > 100) throw { code: 'P0001', message: 'Tiêu đề thành tựu từ 1 đến 100 ký tự' }
  if (cleanDetail.length > 500) throw { code: 'P0001', message: 'Chi tiết tối đa 500 ký tự' }
  const [encTitle, encDetail] = await Promise.all([encryptField(cleanTitle), encryptField(cleanDetail)])
  if (isNew) {
    try {
      const { data } = await run(
        supabase
          .from('achievements')
          .insert({ id, title: encTitle, happened_on, detail: encDetail })
          .select('id, title, happened_on, detail, created_at, updated_at')
          .single(),
      )
      return data
    } catch (error) {
      if (error.code === '23505') {
        const { data } = await run(
          supabase
            .from('achievements')
            .select('id, title, happened_on, detail, created_at, updated_at')
            .eq('id', id)
            .single(),
        )
        return data
      }
      throw error
    }
  }
  const { data } = await run(
    supabase
      .from('achievements')
      .update({ title: encTitle, happened_on, detail: encDetail })
      .eq('id', id)
      .select('id, title, happened_on, detail, created_at, updated_at')
      .single(),
  )
  return data
}

export async function deleteAchievement(id) {
  await run(supabase.from('achievements').delete().eq('id', id))
}

export async function claimDailyNote() {
  const { data } = await run(supabase.rpc('claim_daily_note'))
  return Boolean(data)
}

export async function claimMonthGreeting() {
  const { data } = await run(supabase.rpc('claim_month_greeting'))
  return Boolean(data)
}
