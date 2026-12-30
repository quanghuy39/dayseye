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
import { getDbErrorMessage, isNetworkError } from './dbErrors.js'
import {
  clearPendingLoginPassword,
  isPendingFromRegister,
  loadLocalKey,
  peekPendingLoginPassword,
  saveLocalKey,
  takePendingLoginPassword,
} from './keyStore.js'
import { lockAllPlainRows, promoteReencryptedArchivedDrafts, reencryptArchivedRows } from './lockMigration.js'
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
  const [isNewAccount, setIsNewAccount] = useState(false)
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
      // Nếu lần mở lại bài cũ trước bị mất mạng sau khi khóa lại nháp nhưng trước khi chuyển sang bài nháp,
      // tự chuyển nốt ở lần đăng nhập này mà không bắt nhập lại mã cũ.
      if (archivedList.length > 0) {
        promoteReencryptedArchivedDrafts().catch(() => {})
      }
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
      const fromRegister = isPendingFromRegister()
      const pendingPw = takePendingLoginPassword(targetUser.email) ?? loginPwRef.current
      if (pendingPw) loginPwRef.current = pendingPw

      // 1. Chưa có chìa active -> vào màn bật khóa lần đầu.
      if (!active) {
        clearVault()
        setKeyRow(null)
        setSetupHasPassword(Boolean(pendingPw))
        setIsNewAccount(fromRegister)
        setStatus('setup')
        return
      }

      setKeyRow(active)

      // 2. Thử mở bằng chìa đã lưu trên máy (IndexedDB).
      const localPair = await loadLocalKey(targetUser.id, active.key_id)
      if (localPair) {
        const rawBytes = await exportDataKeyBytes(localPair.aesKey)
        let currentRow = active

        // Nếu người dùng vừa đăng nhập bằng mật khẩu (vd sau đổi mật khẩu bị mất mạng hoặc đặt lại mật khẩu),
        // kiểm tra bản chính & bản đang chờ rồi đồng bộ lại bản chính cho khớp mật khẩu thật.
        if (pendingPw) {
          let matchesMain = false
          try {
            await unwrapKeyWithPassword(active.pw_wrapped, active.pw_salt, active.pw_iterations, pendingPw)
            matchesMain = true
          } catch {
            matchesMain = false
          }

          if (matchesMain) {
            if (active.pw_pending_wrapped) {
              try {
                const { data: cleared } = await supabase.rpc('clear_pending_password_wrap', {
                  p_key_id: active.key_id,
                  p_expected_updated_at: active.updated_at,
                })
                if (cleared) currentRow = cleared
              } catch {
                // Bỏ qua nếu mạng lỗi
              }
            }
          } else {
            let matchesPending = false
            if (active.pw_pending_wrapped && active.pw_pending_salt && active.pw_pending_iterations) {
              try {
                await unwrapKeyWithPassword(
                  active.pw_pending_wrapped,
                  active.pw_pending_salt,
                  active.pw_pending_iterations,
                  pendingPw,
                )
                matchesPending = true
              } catch {
                matchesPending = false
              }
            }
            if (matchesPending) {
              try {
                const { data: committed } = await supabase.rpc('commit_pending_password_wrap', {
                  p_key_id: active.key_id,
                  p_expected_updated_at: active.updated_at,
                })
                if (committed) currentRow = committed
              } catch {
                // Bỏ qua
              }
            } else {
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
          let currentRow = active
          if (active.pw_pending_wrapped) {
            try {
              const { data: cleared } = await supabase.rpc('clear_pending_password_wrap', {
                p_key_id: active.key_id,
                p_expected_updated_at: active.updated_at,
              })
              if (cleared) currentRow = cleared
            } catch {
              // Bỏ qua
            }
          }
          loginPwRef.current = null
          await activateKey(targetUser.id, currentRow, rawBytes, archived)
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

  // Xác nhận mật khẩu hiện tại ở Bước 1 bật khóa (khi người dùng đang đăng nhập sẵn)
  // hoặc ở màn "Tôi không mở được" (4b).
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
  // - Cùng key_id (mất trả lời mạng): đi tiếp như thường.
  // - Khác key_id (máy khác đã tạo chìa trước): bỏ chìa máy này, mở bằng chìa đã có và hiện màn cảnh báo hai máy.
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
          if (existing.key_id === keyId) {
            await activateKey(user.id, existing, existingRaw, archived)
            return
          }
          // Khác key_id: máy khác đã tạo chìa trước -> lưu chìa thật nhưng dừng ở màn cảnh báo hai máy!
          const pair = await saveLocalKey(user.id, existing.key_id, existingRaw)
          setVaultKeys({
            userId: user.id,
            keyId: existing.key_id,
            keyPair: pair,
            archivedIds: archived.map((r) => r.key_id),
            hasKey: true,
          })
          setKeyRow(existing)
          setArchivedRows(archived)
          setStatus('other_device_setup')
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

  const acknowledgeOtherDeviceSetup = useCallback(() => {
    setStatus(keyRow?.locked_at ? 'ready' : 'locking')
  }, [keyRow])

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
        // Chỉ xóa bản đang chờ khi Supabase CHẮC CHẮN từ chối (có mã lỗi HTTP < 500 rõ ràng, như sai mật khẩu hiện tại).
        const definitelyRejected = Boolean(authErr.status && authErr.status < 500 && authErr.code)
        if (definitelyRejected) {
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
        // Lỗi mạng hoặc không rõ kết quả: GIỮ bản đang chờ để lần đăng nhập sau mở được bằng mật khẩu nào thật sự có hiệu lực.
        return {
          error: {
            code: 'UNKNOWN_PASSWORD_CHANGE',
            message:
              'Chưa biết đã đổi được chưa. Hãy thử đăng nhập bằng mật khẩu mới, không được thì dùng mật khẩu cũ.',
          },
        }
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
  // Lỗi mạng: tải lại user_keys, thử mở recovery_wrapped bằng mã mới để biết đã lưu chưa.
  const recheckRotatedCode = useCallback(
    async (newCode) => {
      if (!user) return { status: 'unknown', message: 'Chưa đăng nhập.' }
      const { data: latest, error } = await supabase
        .from('user_keys')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .maybeSingle()
      if (error || !latest) {
        return {
          status: 'unknown',
          message:
            'Chưa kiểm tra được vì vẫn mất kết nối. Hãy giữ CẢ mã cũ và mã mới, rồi bấm Kiểm tra lại khi có mạng.',
        }
      }
      setKeyRow(latest)
      try {
        await unwrapKeyWithRecovery(latest.recovery_wrapped, latest.recovery_salt, newCode)
        return { status: 'saved' }
      } catch {
        return { status: 'not_saved' }
      }
    },
    [user],
  )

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
      if (error) {
        if (isNetworkError(error)) {
          const check = await recheckRotatedCode(newCode)
          if (check.status === 'saved') return { status: 'ok' }
          if (check.status === 'unknown') {
            return {
              status: 'unknown',
              message:
                'Chưa biết đã lưu được mã mới chưa vì mất mạng. Hãy giữ CẢ mã cũ và mã mới, rồi bấm “Kiểm tra lại”.',
            }
          }
        }
        throw new Error(getDbErrorMessage(error))
      }
      setKeyRow(updated)
      return { status: 'ok', row: updated }
    },
    [user, keyRow, recheckRotatedCode],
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
        isNewAccount,
        archivedDataVersion,
        retryLoad,
        verifySetupPassword,
        completeSetup,
        acknowledgeOtherDeviceSetup,
        unlockWithSecret,
        runLockOldData,
        finishLockScreen,
        changePasswordWithKey,
        verifyRecoveryCode,
        rotateRecoveryCode,
        recheckRotatedCode,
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
