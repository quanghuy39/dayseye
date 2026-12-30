// Quản lý trạng thái chìa mã hóa của người đang đăng nhập:
// tự mở bằng chìa trên máy (IndexedDB), mật khẩu vừa đăng nhập (kể cả bản đang chờ),
// hoặc yêu cầu bật khóa / mở khóa; hỗ trợ đổi mật khẩu an toàn, tạo mã mới, nhắc 90 ngày và mở lại bài cũ.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import {
  exportDataKeyBytes,
  generateDataKeyBytes,
  importDataKey,
  PBKDF2_ITERATIONS,
  unwrapKeyWithPassword,
  unwrapKeyWithRecovery,
  wrapKeyWithPassword,
  wrapKeyWithRecovery,
} from './crypto.js'
import { addDays, toDay } from './dates.js'
import { getDbErrorMessage } from './dbErrors.js'
import {
  clearPendingLoginPassword,
  loadLocalKey,
  peekPendingLoginPassword,
  saveLocalKey,
  takePendingLoginPassword,
} from './keyStore.js'
import { lockAllPlainRows, reencryptArchivedRows } from './lockMigration.js'
import { clearCache } from './pageCache.js'
import { supabase } from './supabase.js'
import { clearVault, setVaultKeys } from './vault.js'

const KeyContext = createContext(null)

const REMIND_SNOOZE_PREFIX = 'dayseye-recovery-snooze-'
const REMIND_AFTER_DAYS = 90
const SNOOZE_DAYS = 7

export function useKeys() {
  return useContext(KeyContext)
}

function getSnoozeUntil(userId) {
  try {
    return localStorage.getItem(`${REMIND_SNOOZE_PREFIX}${userId}`) || ''
  } catch {
    return ''
  }
}

function setSnoozeUntil(userId, day) {
  try {
    localStorage.setItem(`${REMIND_SNOOZE_PREFIX}${userId}`, day)
  } catch {
    // Bỏ qua nếu localStorage bị chặn
  }
}

function isReminderDue(keyRow, userId, today) {
  if (!keyRow || !userId || !keyRow.locked_at) return false
  const snooze = getSnoozeUntil(userId)
  if (snooze && today < snooze) return false
  const base = keyRow.recovery_checked_at || keyRow.created_at
  if (!base) return false
  const baseDay = toDay(new Date(base))
  const dueDay = addDays(baseDay, REMIND_AFTER_DAYS)
  return today >= dueDay
}

export function KeyProvider({ children }) {
  const { user, loading: authLoading } = useAuth()
  // status: 'idle' (chưa đăng nhập) | 'loading' | 'setup' | 'unlock' | 'locking' | 'ready' | 'error'
  const [status, setStatus] = useState('idle')
  const [loadError, setLoadError] = useState('')
  const [keyRow, setKeyRow] = useState(null) // dòng active trong user_keys
  const [archivedRows, setArchivedRows] = useState([]) // các dòng archived trong user_keys
  // unlockReason: 'other_device' (đăng nhập sẵn từ trước, vừa bật khóa ở máy khác)
  // | 'password_reset' (vừa đăng nhập bằng mật khẩu nhưng không mở được chìa -> đã đặt lại mật khẩu)
  const [unlockReason, setUnlockReason] = useState('other_device')
  const [setupHasPassword, setSetupHasPassword] = useState(false)
  const [archivedDataVersion, setArchivedDataVersion] = useState(0)
  const [snoozeTick, setSnoozeTick] = useState(0)
  // Giữ tạm mật khẩu vừa đăng nhập trong phiên mở khóa (chỉ trong RAM, xóa ngay sau khi dùng xong).
  const loginPwRef = useRef(null)
  const loadedUserIdRef = useRef(null)

  const activateKey = useCallback(async (uid, row, rawBytes, archivedList) => {
    const pair = await saveLocalKey(uid, row.key_id, rawBytes)
    setVaultKeys({
      userId: uid,
      keyId: row.key_id,
      keyPair: pair,
      archivedIds: archivedList.map((r) => r.key_id),
      hasKey: true,
    })
    setKeyRow(row)
    setArchivedRows(archivedList)
    if (row.locked_at) {
      setStatus('ready')
    } else {
      setStatus('locking')
    }
    return pair
  }, [])

  // Tải user_keys và tự động mở khóa theo thứ tự: IndexedDB -> mật khẩu vừa đăng nhập -> hỏi người dùng.
  const initForUser = useCallback(
    async (targetUser) => {
      if (!targetUser) {
        clearVault()
        clearPendingLoginPassword()
        loginPwRef.current = null
        loadedUserIdRef.current = null
        setKeyRow(null)
        setArchivedRows([])
        setStatus('idle')
        setLoadError('')
        return
      }

      setStatus('loading')
      setLoadError('')

      const { data: rows, error } = await supabase
        .from('user_keys')
        .select('*')
        .eq('user_id', targetUser.id)
        .order('created_at', { ascending: false })

      if (error) {
        setLoadError(getDbErrorMessage(error))
        setStatus('error')
        return
      }

      const active = (rows ?? []).find((r) => r.status === 'active') ?? null
      const archived = (rows ?? []).filter((r) => r.status === 'archived')
      setArchivedRows(archived)

      // Lấy mật khẩu tạm vừa gõ ở trang Đăng nhập / Đăng ký (nếu có).
      const pendingPw = takePendingLoginPassword(targetUser.email) ?? loginPwRef.current
      if (pendingPw) loginPwRef.current = pendingPw

      // 1. Chưa có chìa active -> vào màn bật khóa lần đầu.
      if (!active) {
        clearVault()
        setKeyRow(null)
        setSetupHasPassword(Boolean(pendingPw))
        setStatus('setup')
        return
      }

      setKeyRow(active)

      // 2. Thử mở bằng chìa đã lưu trên máy (IndexedDB).
      const localPair = await loadLocalKey(targetUser.id, active.key_id)
      if (localPair) {
        const rawBytes = await exportDataKeyBytes(localPair.aesKey)
        let currentRow = active

        // Nếu người dùng vừa đăng nhập bằng mật khẩu (vd sau khi đặt lại mật khẩu),
        // kiểm tra xem pw_wrapped trên DB có còn khớp không; không khớp thì khóa lại bằng mật khẩu đang dùng.
        if (pendingPw) {
          let matchesCurrentPw = false
          try {
            await unwrapKeyWithPassword(active.pw_wrapped, active.pw_salt, active.pw_iterations, pendingPw)
            matchesCurrentPw = true
          } catch {
            matchesCurrentPw = false
          }
          if (!matchesCurrentPw) {
            try {
              const wrapped = await wrapKeyWithPassword(rawBytes, pendingPw, PBKDF2_ITERATIONS)
              const { data: updated } = await supabase.rpc('update_password_wrap', {
                p_key_id: active.key_id,
                p_expected_updated_at: active.updated_at,
                p_pw_wrapped: wrapped.wrapped,
                p_pw_salt: wrapped.salt,
                p_pw_iterations: wrapped.iterations,
              })
              if (updated) currentRow = updated
            } catch {
              // Nếu cập nhật mạng lỗi thì vẫn cho vào web bằng chìa trên máy; lần sau thử lại.
            }
          }
          loginPwRef.current = null
        }

        await activateKey(targetUser.id, currentRow, rawBytes, archived)
        return
      }

      // 3. Thử mở bằng mật khẩu vừa đăng nhập (thử cả bản chính và bản đang chờ).
      if (pendingPw) {
        try {
          const rawBytes = await unwrapKeyWithPassword(
            active.pw_wrapped,
            active.pw_salt,
            active.pw_iterations,
            pendingPw,
          )
          loginPwRef.current = null
          await activateKey(targetUser.id, active, rawBytes, archived)
          return
        } catch {
          // Thử tiếp bản đang chờ (nếu lần đổi mật khẩu trước bị tắt giữa chừng)
          if (active.pw_pending_wrapped && active.pw_pending_salt && active.pw_pending_iterations) {
            try {
              const rawBytes = await unwrapKeyWithPassword(
                active.pw_pending_wrapped,
                active.pw_pending_salt,
                active.pw_pending_iterations,
                pendingPw,
              )
              let currentRow = active
              try {
                const { data: committed } = await supabase.rpc('commit_pending_password_wrap', {
                  p_key_id: active.key_id,
                  p_expected_updated_at: active.updated_at,
                })
                if (committed) currentRow = committed
              } catch {
                // Vẫn vào được bằng rawBytes vừa mở
              }
              loginPwRef.current = null
              await activateKey(targetUser.id, currentRow, rawBytes, archived)
              return
            } catch {
              // Bản đang chờ cũng không khớp -> mật khẩu đã được đặt lại trên máy khác
            }
          }
        }
        // Vừa đăng nhập thành công bằng mật khẩu mới nhưng mật khẩu mới không mở được chìa -> đã đặt lại mật khẩu!
        setUnlockReason('password_reset')
        setStatus('unlock')
        return
      }

      // 4. Máy đang đăng nhập sẵn từ trước nhưng chưa có chìa (bật khóa ở máy khác).
      setUnlockReason('other_device')
      setStatus('unlock')
    },
    [activateKey],
  )

  useEffect(() => {
    if (authLoading) return
    const uid = user?.id ?? null
    if (uid === loadedUserIdRef.current && status !== 'idle') return
    loadedUserIdRef.current = uid
    initForUser(user)
  }, [authLoading, user, initForUser, status])

  // Xác nhận mật khẩu hiện tại ở Bước 1 bật khóa (khi người dùng đang đăng nhập sẵn).
  const verifySetupPassword = useCallback(
    async (password) => {
      if (!user?.email) return 'Chưa đăng nhập.'
      const { error } = await supabase.auth.signInWithPassword({ email: user.email, password })
      if (error) return 'Mật khẩu chưa đúng.'
      loginPwRef.current = password
      setSetupHasPassword(true)
      return ''
    },
    [user],
  )

  // Hoàn tất bật khóa lần đầu (sau khi người dùng đã nhập lại đúng mã khôi phục).
  // Nếu máy khác vừa tạo chìa active cùng lúc -> bỏ chìa mới, tải chìa đã có và mở bằng mật khẩu đang dùng.
  const completeSetup = useCallback(
    async ({ keyId, rawBytes, recoveryCode }) => {
      if (!user) throw new Error('Chưa đăng nhập')
      const pw = loginPwRef.current ?? peekPendingLoginPassword(user.email)
      if (!pw) throw new Error('Thiếu mật khẩu để khóa chìa. Hãy nhập lại mật khẩu.')

      const pwWrap = await wrapKeyWithPassword(rawBytes, pw, PBKDF2_ITERATIONS)
      const recWrap = await wrapKeyWithRecovery(rawBytes, recoveryCode)

      const { data: created, error } = await supabase.rpc('create_user_key', {
        p_key_id: keyId,
        p_pw_wrapped: pwWrap.wrapped,
        p_pw_salt: pwWrap.salt,
        p_pw_iterations: pwWrap.iterations,
        p_recovery_wrapped: recWrap.wrapped,
        p_recovery_salt: recWrap.salt,
      })

      if (error) {
        // Hai máy bật khóa cùng lúc: máy sau bỏ chìa của nó, lấy chìa đã có và mở bằng mật khẩu!
        if (/đã có chìa/i.test(error.message ?? '')) {
          const { data: existingRows, error: fetchErr } = await supabase
            .from('user_keys')
            .select('*')
            .eq('user_id', user.id)
          if (fetchErr) throw new Error(getDbErrorMessage(fetchErr))
          const existing = (existingRows ?? []).find((r) => r.status === 'active')
          const archived = (existingRows ?? []).filter((r) => r.status === 'archived')
          if (!existing) throw new Error(getDbErrorMessage(error))
          const existingRaw = await unwrapKeyWithPassword(
            existing.pw_wrapped,
            existing.pw_salt,
            existing.pw_iterations,
            pw,
          )
          loginPwRef.current = null
          clearPendingLoginPassword()
          await activateKey(user.id, existing, existingRaw, archived)
          return
        }
        throw new Error(getDbErrorMessage(error))
      }

      loginPwRef.current = null
      clearPendingLoginPassword()
      await activateKey(user.id, created, rawBytes, archivedRows)
    },
    [user, archivedRows, activateKey],
  )

  // Mở khóa bằng mật khẩu (mật khẩu đang dùng hoặc mật khẩu cũ trước khi đặt lại) hoặc mã khôi phục.
  const unlockWithSecret = useCallback(
    async ({ password, recoveryCode }) => {
      if (!user || !keyRow) throw new Error('Không tìm thấy chìa để mở.')

      let rawBytes = null
      let matchedPending = false

      if (password) {
        try {
          rawBytes = await unwrapKeyWithPassword(keyRow.pw_wrapped, keyRow.pw_salt, keyRow.pw_iterations, password)
        } catch {
          if (keyRow.pw_pending_wrapped && keyRow.pw_pending_salt && keyRow.pw_pending_iterations) {
            try {
              rawBytes = await unwrapKeyWithPassword(
                keyRow.pw_pending_wrapped,
                keyRow.pw_pending_salt,
                keyRow.pw_pending_iterations,
                password,
              )
              matchedPending = true
            } catch {
              rawBytes = null
            }
          }
        }
      }

      if (!rawBytes && recoveryCode) {
        try {
          rawBytes = await unwrapKeyWithRecovery(keyRow.recovery_wrapped, keyRow.recovery_salt, recoveryCode)
        } catch {
          rawBytes = null
        }
      }

      if (!rawBytes) {
        return false
      }

      let currentRow = keyRow
      // Nếu vừa mở bằng mật khẩu đang chờ thì hoàn tất chuyển thành bản chính.
      if (matchedPending) {
        try {
          const { data: committed } = await supabase.rpc('commit_pending_password_wrap', {
            p_key_id: keyRow.key_id,
            p_expected_updated_at: keyRow.updated_at,
          })
          if (committed) currentRow = committed
        } catch {
          // Bỏ qua nếu mạng lỗi
        }
      }

      // Nếu người dùng vừa đăng nhập bằng mật khẩu mới (đã đặt lại mật khẩu), khóa lại DEK bằng mật khẩu mới đó.
      const newLoginPw = loginPwRef.current
      if (newLoginPw) {
        try {
          const wrapped = await wrapKeyWithPassword(rawBytes, newLoginPw, PBKDF2_ITERATIONS)
          const { data: updated } = await supabase.rpc('update_password_wrap', {
            p_key_id: currentRow.key_id,
            p_expected_updated_at: currentRow.updated_at,
            p_pw_wrapped: wrapped.wrapped,
            p_pw_salt: wrapped.salt,
            p_pw_iterations: wrapped.iterations,
          })
          if (updated) currentRow = updated
        } catch {
          // Vẫn mở khóa vào web bình thường
        }
        loginPwRef.current = null
      }

      clearPendingLoginPassword()
      await activateKey(user.id, currentRow, rawBytes, archivedRows)
      return true
    },
    [user, keyRow, archivedRows, activateKey],
  )

  // Chạy bước khóa bài cũ (sau khi tạo chìa hoặc tiếp tục nếu bị tắt giữa chừng).
  const runLockOldData = useCallback(
    async ({ onProgress, signal } = {}) => {
      const result = await lockAllPlainRows({ onProgress, signal })
      if (result.done && user) {
        const { data: refreshed } = await supabase
          .from('user_keys')
          .select('*')
          .eq('user_id', user.id)
          .eq('status', 'active')
          .maybeSingle()
        if (refreshed) setKeyRow(refreshed)
        clearCache()
      }
      return result
    },
    [user],
  )

  const finishLockScreen = useCallback(() => {
    setStatus('ready')
  }, [])

  // Đổi mật khẩu an toàn 2 bước: ghi vào bản đang chờ -> gọi updateUser -> chuyển thành bản chính.
  const changePasswordWithKey = useCallback(
    async (currentPassword, newPassword) => {
      if (!user || !keyRow) {
        const { error } = await supabase.auth.updateUser({
          password: newPassword,
          current_password: currentPassword,
        })
        return { error }
      }

      const localPair = await loadLocalKey(user.id, keyRow.key_id)
      if (!localPair) {
        return { error: { message: 'Không tìm thấy chìa trên máy này. Hãy tải lại trang.' } }
      }
      const rawBytes = await exportDataKeyBytes(localPair.aesKey)
      const wrapped = await wrapKeyWithPassword(rawBytes, newPassword, PBKDF2_ITERATIONS)

      // Bước 1: ghi bản mới vào cột đang chờ (kiểm tra key_id và updated_at).
      const { data: pendingRow, error: pendErr } = await supabase.rpc('set_pending_password_wrap', {
        p_key_id: keyRow.key_id,
        p_expected_updated_at: keyRow.updated_at,
        p_pw_wrapped: wrapped.wrapped,
        p_pw_salt: wrapped.salt,
        p_pw_iterations: wrapped.iterations,
      })
      if (pendErr) {
        return { error: { message: getDbErrorMessage(pendErr) } }
      }
      setKeyRow(pendingRow)

      // Bước 2: đổi mật khẩu thật trên Supabase Auth.
      const { error: authErr } = await supabase.auth.updateUser({
        password: newPassword,
        current_password: currentPassword,
      })

      if (authErr) {
        // Thất bại -> xóa bản đang chờ (nếu mạng lỗi không xóa được thì cũng không ảnh hưởng bản chính).
        try {
          const { data: cleared } = await supabase.rpc('clear_pending_password_wrap', {
            p_key_id: pendingRow.key_id,
            p_expected_updated_at: pendingRow.updated_at,
          })
          if (cleared) setKeyRow(cleared)
        } catch {
          // Bỏ qua
        }
        return { error: authErr }
      }

      // Bước 3: thành công -> chuyển bản đang chờ thành bản chính.
      try {
        const { data: committed } = await supabase.rpc('commit_pending_password_wrap', {
          p_key_id: pendingRow.key_id,
          p_expected_updated_at: pendingRow.updated_at,
        })
        if (committed) setKeyRow(committed)
      } catch {
        // Nếu tắt web ngay trước bước này, lần đăng nhập sau vẫn tự mở bằng pw_pending_wrapped và commit!
      }
      return { error: null }
    },
    [user, keyRow],
  )

  // Kiểm tra mã khôi phục hiện tại có đúng không; đúng thì ghi recovery_checked_at.
  const verifyRecoveryCode = useCallback(
    async (code) => {
      if (!keyRow) return false
      try {
        await unwrapKeyWithRecovery(keyRow.recovery_wrapped, keyRow.recovery_salt, code)
      } catch {
        return false
      }
      const { data: updated } = await supabase.rpc('mark_recovery_checked', { p_key_id: keyRow.key_id })
      if (updated) setKeyRow(updated)
      return true
    },
    [keyRow],
  )

  // Tạo mã khôi phục mới: chỉ gọi sau khi người dùng đã nhập lại đúng mã mới.
  const rotateRecoveryCode = useCallback(
    async (newCode) => {
      if (!user || !keyRow) throw new Error('Chưa mở khóa nhật ký')
      const localPair = await loadLocalKey(user.id, keyRow.key_id)
      if (!localPair) throw new Error('Không tìm thấy chìa trên máy này')
      const rawBytes = await exportDataKeyBytes(localPair.aesKey)
      const recWrap = await wrapKeyWithRecovery(rawBytes, newCode)
      const { data: updated, error } = await supabase.rpc('update_recovery_wrap', {
        p_key_id: keyRow.key_id,
        p_expected_updated_at: keyRow.updated_at,
        p_recovery_wrapped: recWrap.wrapped,
        p_recovery_salt: recWrap.salt,
      })
      if (error) throw new Error(getDbErrorMessage(error))
      setKeyRow(updated)
      return updated
    },
    [user, keyRow],
  )

  // Bắt đầu nhật ký mới khi mất hết mật khẩu cũ, mã cũ và máy cũ.
  const startFreshJournal = useCallback(
    async (newRecoveryCode) => {
      if (!user) throw new Error('Chưa đăng nhập')
      const pw = loginPwRef.current ?? peekPendingLoginPassword(user.email)
      if (!pw) throw new Error('Thiếu mật khẩu hiện tại. Hãy đăng nhập lại trước khi bắt đầu mới.')

      const { keyId, rawBytes } = generateDataKeyBytes()
      const pwWrap = await wrapKeyWithPassword(rawBytes, pw, PBKDF2_ITERATIONS)
      const recWrap = await wrapKeyWithRecovery(rawBytes, newRecoveryCode)

      const { data: created, error } = await supabase.rpc('start_fresh_key', {
        p_new_key_id: keyId,
        p_pw_wrapped: pwWrap.wrapped,
        p_pw_salt: pwWrap.salt,
        p_pw_iterations: pwWrap.iterations,
        p_recovery_wrapped: recWrap.wrapped,
        p_recovery_salt: recWrap.salt,
      })
      if (error) throw new Error(getDbErrorMessage(error))

      // Lấy lại danh sách chìa archived mới nhất
      const { data: allKeys } = await supabase
        .from('user_keys')
        .select('*')
        .eq('user_id', user.id)
      const nextArchived = (allKeys ?? []).filter((r) => r.status === 'archived')

      loginPwRef.current = null
      clearPendingLoginPassword()
      clearCache()
      await activateKey(user.id, created, rawBytes, nextArchived)
      setArchivedDataVersion((v) => v + 1)
    },
    [user, activateKey],
  )

  // Nhập mã khôi phục cũ để mở lại các bài đang khóa bằng chìa archived.
  const unlockArchivedWithOldCode = useCallback(
    async (oldCode, onProgress) => {
      if (!user || archivedRows.length === 0) return { ok: false, message: 'Không có chìa cũ nào để mở.' }
      let matchedRow = null
      let oldRawBytes = null
      for (const row of archivedRows) {
        try {
          oldRawBytes = await unwrapKeyWithRecovery(row.recovery_wrapped, row.recovery_salt, oldCode)
          matchedRow = row
          break
        } catch {
          // Thử chìa archived tiếp theo
        }
      }
      if (!matchedRow || !oldRawBytes) {
        return { ok: false, message: 'Mã chưa đúng. Kiểm tra lại từng nhóm.' }
      }
      const oldKeyPair = await importDataKey(oldRawBytes)
      const res = await reencryptArchivedRows({
        oldKeyId: matchedRow.key_id,
        oldKeyPair,
        onProgress,
      })
      clearCache()
      setArchivedDataVersion((v) => v + 1)
      return { ok: true, count: res.done }
    },
    [user, archivedRows],
  )

  const snoozeRecoveryReminder = useCallback(
    (today) => {
      if (!user) return
      setSnoozeUntil(user.id, addDays(today, SNOOZE_DAYS))
      setSnoozeTick((t) => t + 1)
    },
    [user],
  )

  const checkReminderDue = useCallback(
    (today) => {
      void snoozeTick
      return status === 'ready' && isReminderDue(keyRow, user?.id, today)
    },
    [status, keyRow, user?.id, snoozeTick],
  )

  const retryLoad = useCallback(() => {
    if (user) initForUser(user)
  }, [user, initForUser])

  return (
    <KeyContext
      value={{
        status,
        loadError,
        keyRow,
        archivedRows,
        unlockReason,
        setupHasPassword,
        archivedDataVersion,
        retryLoad,
        verifySetupPassword,
        completeSetup,
        unlockWithSecret,
        runLockOldData,
        finishLockScreen,
        changePasswordWithKey,
        verifyRecoveryCode,
        rotateRecoveryCode,
        startFreshJournal,
        unlockArchivedWithOldCode,
        snoozeRecoveryReminder,
        checkReminderDue,
      }}
    >
      {children}
    </KeyContext>
  )
}
