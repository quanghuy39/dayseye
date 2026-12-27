// Mọi câu lệnh đọc, ghi lời nhắc, loại lời nhắc, thành tựu và lời nhắc/tháng mới trên Supabase.
import { run, supabase } from './supabase.js'

export async function getNoteKinds() {
  const { data } = await run(
    supabase.from('note_kinds').select('id, name, color, position').order('position').order('id'),
  )
  return data
}

export async function createNoteKind({ name, color, position }) {
  const { data } = await run(
    supabase.from('note_kinds').insert({ name, color, position }).select('id, name, color, position').single(),
  )
  return data
}

export async function updateNoteKind(id, { name, color, position }) {
  const patch = {}
  if (name !== undefined) patch.name = name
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
  if (isNew) {
    try {
      const { data } = await run(
        supabase.from('notes').insert({ id, kind_id, content }).select('id, kind_id, content, created_at, updated_at').single(),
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
    supabase.from('notes').update({ kind_id, content }).eq('id', id).select('id, kind_id, content, created_at, updated_at').single(),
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
  if (isNew) {
    try {
      const { data } = await run(
        supabase
          .from('achievements')
          .insert({ id, title, happened_on, detail: detail ?? '' })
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
      .update({ title, happened_on, detail: detail ?? '' })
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
