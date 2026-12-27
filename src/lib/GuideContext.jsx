// Quản lý toàn bộ trạng thái chỉ dẫn trong web (mục 2.25): người mới, tài khoản cũ,
// từng trang, chức năng mới mở và xem lại. Không chặn việc viết/lưu khi mất mạng.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from './AuthContext.jsx'
import {
  APPLE_BASKET_GUIDE,
  DAILY_NOTE_GUIDE,
  DAY_GROUP_GUIDE,
  getExistingIntroCopy,
  getExistingUserAutoSeen,
  getIntroSteps,
  GUIDE_KEYS,
  LETTER_PAGE_STEPS,
  MEMORIES_JAR_GUIDE,
  mergeSeenIds,
  NEW_USER_STEPS,
  pickNextFeatureGuide,
  QUESTION_PAGE_STEPS,
  REMINDER_PAGE_STEPS,
  TRASH_PAGE_STEPS,
} from './guideList.js'
import { supabase } from './supabase.js'

const GuideContext = createContext(null)
const SESSION_KEY = 'dayseye-guide-feature-shown'
const REPLAY_KEY = 'dayseye-guide-replay-pages'

function readSessionFlag() {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === '1'
  } catch {
    return false
  }
}

function writeSessionFlag() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1')
  } catch {
    // Bỏ qua nếu trình duyệt chặn sessionStorage.
  }
}

function readReplayPages() {
  try {
    const raw = window.localStorage.getItem(REPLAY_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeReplayPages(pages) {
  try {
    if (pages.length === 0) window.localStorage.removeItem(REPLAY_KEY)
    else window.localStorage.setItem(REPLAY_KEY, JSON.stringify(pages))
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage.
  }
}

function removeReplayPage(pageKey) {
  const current = readReplayPages()
  if (!current.includes(pageKey)) return
  writeReplayPages(current.filter((key) => key !== pageKey))
}

function isUserTyping() {
  const el = document.activeElement
  return Boolean(el && (el.matches?.('input, textarea') || el.isContentEditable))
}

export function useGuide() {
  return useContext(GuideContext)
}

export function GuideProvider({ children }) {
  const { user, profile, profileState, saveProfile } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  // Danh sách đã xem trong bộ nhớ để phản hồi tức thì và không lặp lại khi lưu DB bị lỗi.
  const [localSeen, setLocalSeen] = useState(null) // null = chưa xác định, Array = đã có
  const [userId, setUserId] = useState(null)
  const pendingSaveRef = useRef(new Set())
  const savingRef = useRef(false)
  const sessionFeatureShownRef = useRef(readSessionFlag())

  // Đồng bộ seen_guides từ profile mỗi khi đổi user hoặc profile mới tải xong.
  useEffect(() => {
    if (!user) {
      setUserId(null)
      setLocalSeen(null)
      pendingSaveRef.current.clear()
      return
    }
    if (profileState !== 'ready') return
    if (userId !== user.id) {
      setUserId(user.id)
      setLocalSeen(profile.seen_guides === null ? null : (Array.isArray(profile.seen_guides) ? profile.seen_guides : []))
      return
    }
    // Khi quay lại tab / tải lại hồ sơ từ máy khác, gộp thêm các mã mới từ DB.
    if (Array.isArray(profile.seen_guides)) {
      setLocalSeen((prev) => {
        if (prev === null) return profile.seen_guides
        const pending = [...pendingSaveRef.current]
        return mergeSeenIds(profile.seen_guides, [...prev, ...pending])
      })
    }
  }, [user, userId, profileState, profile.seen_guides])

  // Gộp với giá trị mới nhất trên DB rồi lưu để hai máy không ghi đè nhau.
  const flushSeen = useCallback(async (forceReplace = null) => {
    if (!user || savingRef.current) return
    if (!forceReplace && pendingSaveRef.current.size === 0) return
    savingRef.current = true
    let shouldRetry = false
    try {
      let nextIds
      if (Array.isArray(forceReplace)) {
        nextIds = mergeSeenIds([], forceReplace)
      } else {
        const toAdd = [...pendingSaveRef.current]
        const { data, error: readErr } = await supabase
          .from('profiles')
          .select('seen_guides')
          .eq('id', user.id)
          .maybeSingle()
        // Đọc cột bị lỗi thì dừng ngay, không ghi đè dữ liệu trên DB.
        if (readErr) return
        const serverIds = Array.isArray(data?.seen_guides) ? data.seen_guides : []
        nextIds = mergeSeenIds(serverIds, toAdd)
      }
      const err = await saveProfile({ seen_guides: nextIds })
      if (!err && !forceReplace) {
        for (const id of nextIds) pendingSaveRef.current.delete(id)
        if (pendingSaveRef.current.size > 0) shouldRetry = true
      }
      if (!err) setLocalSeen(nextIds)
    } catch {
      // Lưu lỗi thì vẫn giữ trong bộ nhớ phiên này và thử lại lần sau, không báo lỗi che màn hình.
    } finally {
      savingRef.current = false
      if (shouldRetry) void flushSeen()
    }
  }, [user, saveProfile])

  const markSeen = useCallback((ids, { replace = false } = {}) => {
    const list = Array.isArray(ids) ? ids : [ids]
    if (replace) {
      const next = mergeSeenIds([], list)
      setLocalSeen(next)
      pendingSaveRef.current.clear()
      void flushSeen(next)
      return
    }
    setLocalSeen((prev) => mergeSeenIds(prev ?? [], list))
    for (const id of list) {
      if (typeof id === 'string' && id.trim()) pendingSaveRef.current.add(id.trim())
    }
    void flushSeen()
  }, [flushSeen])

  // Thử lưu lại các mã còn kẹt khi có mạng lại.
  useEffect(() => {
    const onOnline = () => void flushSeen()
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
  }, [flushSeen])

  // Trạng thái chỉ dẫn đang chạy:
  //   mode: null | 'new-welcome' | 'new-tour' | 'new-done' | 'existing-dialog' | 'intro-tour' | 'question-tour' | 'letter-tour' | 'feature'
  const [guideState, setGuideState] = useState({ mode: null, stepIndex: 0, steps: [], active: null, dialog: null })
  const isNewUserTourActive = guideState.mode === 'new-tour'

  // Đóng hẳn chỉ dẫn đang hiện.
  const clearGuide = useCallback(() => {
    setGuideState({ mode: null, stepIndex: 0, steps: [], active: null, dialog: null })
  }, [])

  // Mọi bước của chuỗi 5 bước người mới đều đi qua đây để luôn có đủ onQuit, onLater, onAction.
  const advanceNewTour = useCallback((nextKey, { forceStart = false } = {}) => {
    setGuideState((prev) => {
      if (!forceStart && prev.mode !== 'new-tour') return prev
      if (nextKey === 'done-dialog') {
        return {
          mode: 'new-done',
          stepIndex: 5,
          steps: [],
          active: null,
          dialog: {
            kind: 'new-done',
            title: 'Vậy là đủ để bắt đầu rồi',
            text: 'Khu vườn này lớn dần theo số ngày bạn viết. Khi có thứ gì mới mở ra, mình sẽ chỉ cho bạn.',
            confirmLabel: 'Vào vườn',
          },
        }
      }
      const step = NEW_USER_STEPS[nextKey]
      if (!step) return prev
      const config = {
        sprout: {
          stepIndex: 0,
          onAction: () => advanceNewTour('moods'),
          onLater: () => advanceNewTour('ask'),
        },
        moods: {
          stepIndex: 1,
          onAction: () => advanceNewTour('paper'),
          onLater: () => advanceNewTour('paper'),
        },
        paper: {
          stepIndex: 2,
          onAction: () => advanceNewTour('done'),
          onLater: () => advanceNewTour('done'),
        },
        done: {
          stepIndex: 2,
          // Bấm "Đã hiểu" chỉ tắt viền sáng, vẫn giữ mode 'new-tour' để sau khi đóng hộp hoa nở đi tiếp bước 4, 5.
          onLater: () => setGuideState((cur) => (cur.mode === 'new-tour' ? { ...cur, active: null } : cur)),
          onAction: undefined,
        },
        ask: {
          stepIndex: 3,
          onAction: () => advanceNewTour('dots'),
          onLater: () => advanceNewTour('dots'),
        },
        dots: {
          stepIndex: 4,
          onAction: () => advanceNewTour('done-dialog'),
          onLater: () => advanceNewTour('done-dialog'),
        },
      }[nextKey] ?? { stepIndex: prev.stepIndex, onLater: clearGuide }

      return {
        mode: 'new-tour',
        stepIndex: config.stepIndex,
        steps: [],
        dialog: null,
        active: {
          ...step,
          mode: 'new-tour',
          onQuit: clearGuide,
          onTimeout: clearGuide,
          onLater: config.onLater,
          onAction: config.onAction,
        },
      }
    })
  }, [clearGuide])

  // Bắt đầu chuỗi 5 bước cho người mới.
  const startNewUserTour = useCallback(() => {
    writeSessionFlag()
    sessionFeatureShownRef.current = true
    markSeen([GUIDE_KEYS.WELCOME])
    advanceNewTour('sprout', { forceStart: true })
  }, [markSeen, advanceNewTour])

  // Bỏ qua hộp chào người mới.
  const skipNewWelcome = useCallback(() => {
    writeSessionFlag()
    sessionFeatureShownRef.current = true
    markSeen([GUIDE_KEYS.WELCOME])
    clearGuide()
  }, [markSeen, clearGuide])

  // Khi rời trang bất ngờ giữa chừng thì dọn sạch chỉ dẫn đang hiện (không để kẹt màn hình tối).
  // Nếu chuyển đúng sang trang tiếp theo của chuỗi (/nhat-ky/viet hoặc /thu/viet) thì tự bật bước kế tiếp.
  useEffect(() => {
    const { mode, active } = guideState
    if (!mode) return
    const p = location.pathname
    if (mode === 'question-tour' && p !== '/cau-hoi') clearGuide()
    else if (mode === 'letter-tour' && p !== '/thu' && p !== '/thu/viet') clearGuide()
    else if (mode === 'intro-tour' && p !== '/') clearGuide()
    else if (mode === 'reminder-tour' && p !== '/nhac-nho') clearGuide()
    else if (mode === 'trash-tour' && p !== '/da-xoa') clearGuide()
    else if (mode === 'feature' && p !== '/' && p !== '/ky-niem' && p !== '/nhac-nho' && p !== '/nhat-ky') clearGuide()
    else if (mode === 'new-tour' && p !== '/' && p !== '/nhat-ky/viet' && !p.endsWith('/sua')) clearGuide()
    else if (mode === 'new-tour' && p === '/nhat-ky/viet' && active?.target === 'today-sprout') {
      advanceNewTour('moods')
    }
  }, [location.pathname, guideState.mode, guideState.active?.target, clearGuide, advanceNewTour])

  // Khi đang ở bước hai dấu chấm (new-tour hoặc intro-tour) và đã sang khu vườn (?xem=vuon).
  useEffect(() => {
    const viewParam = new URLSearchParams(location.search).get('xem')
    if (
      viewParam === 'vuon' &&
      (guideState.mode === 'new-tour' || guideState.mode === 'intro-tour') &&
      guideState.active?.target === 'dots'
    ) {
      guideState.active.onAction?.()
    }
  }, [location.search, guideState.mode, guideState.active])

  // Chạy chuỗi bước đơn giản (bổ sung tài khoản cũ, Xem lại, Câu hỏi, Thư).
  const runStepTour = useCallback((mode, steps, seenKey = null, { startStep = 1, totalSteps = steps.length, onDone } = {}) => {
    const finish = () => {
      if (seenKey) markSeen([seenKey])
      onDone?.()
      clearGuide()
    }
    if (!steps || steps.length === 0) {
      finish()
      return
    }
    const showAt = (index) => {
      if (index >= steps.length) {
        finish()
        return
      }
      const item = steps[index]
      const stepNum = startStep + index
      const isLast = index === steps.length - 1
      setGuideState({
        mode,
        stepIndex: stepNum - 1,
        steps,
        dialog: null,
        active: {
          ...item,
          mode,
          step: stepNum,
          of: totalSteps > 1 ? totalSteps : 0,
          laterLabel: item.laterLabel ?? (isLast ? 'Xong' : 'Tiếp'),
          onLater: () => showAt(index + 1),
          onQuit: finish,
          onTimeout: () => showAt(index + 1),
          onAction: item.soft ? undefined : () => showAt(index + 1),
        },
      })
    }
    showAt(0)
  }, [markSeen, clearGuide])

  // Nút "Xem lại chỉ dẫn" ở Cài đặt: đi lại 3 chỗ ở trang chủ, và bật lại Câu hỏi, Thư, Cây nhắc nhở, Đã xóa gần đây một lần.
  const startReplay = useCallback(() => {
    writeReplayPages(['question', 'letters', 'reminder', 'trash'])
    navigate('/')
    setTimeout(() => {
      runStepTour('intro-tour', getIntroSteps({ includeUsed: true }))
    }, 350)
  }, [navigate, runStepTour])

  // Được gọi từ HomePage khi đã tải đủ dữ liệu trang chủ.
  const evaluateHomeGuides = useCallback((ctx) => {
    if (!user || userId !== user.id || profileState !== 'ready' || !ctx?.ready) return
    if (guideState.mode) return
    if (location.pathname !== '/') return

    const isExisting = localSeen === null
    if (isExisting) {
      // Tài khoản cũ (seen_guides === null): đánh dấu sẵn các chức năng đã mở để không báo "Mới mở" sai.
      const autoSeen = getExistingUserAutoSeen(ctx)
      const introSteps = getIntroSteps({
        hasAnsweredAny: ctx.hasAnsweredAny,
        hasSentAnyLetter: ctx.hasSentAnyLetter,
      })
      markSeen(autoSeen, { replace: true })
      writeSessionFlag()
      sessionFeatureShownRef.current = true
      if (introSteps.length === 0) return
      const copy = getExistingIntroCopy(introSteps.length)
      setGuideState({
        mode: 'existing-dialog',
        stepIndex: 0,
        steps: introSteps,
        active: null,
        dialog: {
          kind: 'existing',
          title: copy.title,
          text: copy.text,
          cancelLabel: 'Không cần',
          confirmLabel: 'Xem nhanh',
        },
      })
      return
    }

    const seenSet = new Set(localSeen)
    // Tài khoản mới chưa xem hộp chào.
    if (!seenSet.has(GUIDE_KEYS.WELCOME) && (ctx.totalDays ?? 0) === 0 && !ctx.hasAnsweredAny) {
      writeSessionFlag()
      sessionFeatureShownRef.current = true
      setGuideState({
        mode: 'new-welcome',
        stepIndex: 0,
        steps: [],
        active: null,
        dialog: {
          kind: 'welcome',
          title: `Chào ${profile.display_name || 'bạn'}, đây là khu vườn của bạn`,
          text: 'Đi một vòng nhé? Có 5 bước, chưa tới một phút.',
          cancelLabel: 'Để sau',
          confirmLabel: 'Bắt đầu',
        },
      })
      return
    }

    // Mỗi lần mở web chỉ hiện 1 chỉ dẫn chức năng mới. Không làm tối khi đang gõ.
    if (sessionFeatureShownRef.current || isUserTyping()) return
    const nextFeature = pickNextFeatureGuide(localSeen, { ...ctx, isExistingUser: false })
    if (!nextFeature) return
    writeSessionFlag()
    sessionFeatureShownRef.current = true
    setGuideState({
      mode: 'feature',
      stepIndex: 0,
      steps: [nextFeature],
      dialog: null,
      active: {
        ...nextFeature,
        mode: 'feature',
        laterLabel: 'Để sau',
        onLater: () => {
          markSeen([nextFeature.id])
          clearGuide()
        },
        onQuit: () => {
          markSeen([nextFeature.id])
          clearGuide()
        },
        // Không tìm thấy chỗ cần chỉ sau 3 giây thì đóng, KHÔNG đánh dấu đã xem.
        onTimeout: clearGuide,
        onAction: () => {
          markSeen([nextFeature.id])
          clearGuide()
        },
      },
    })
  }, [user, userId, profileState, guideState.mode, location.pathname, localSeen, profile.display_name, markSeen, clearGuide])

  // Chỉ dẫn lần đầu mở trang Câu hỏi mỗi ngày (hoặc khi người dùng bấm "Xem lại chỉ dẫn").
  const evaluateQuestionGuide = useCallback(({ hasAnsweredAny, hasMakeupDay }) => {
    if (!user || userId !== user.id || profileState !== 'ready' || localSeen === null) return
    const replaying = readReplayPages().includes('question')
    if (guideState.mode === 'question-tour') return
    if (guideState.mode && !replaying) return
    if (!replaying && (hasAnsweredAny || localSeen.includes(GUIDE_KEYS.PAGE_QUESTION))) return
    const steps = hasMakeupDay ? QUESTION_PAGE_STEPS : [QUESTION_PAGE_STEPS[1]]
    runStepTour('question-tour', steps, GUIDE_KEYS.PAGE_QUESTION, {
      onDone: () => removeReplayPage('question'),
    })
  }, [user, userId, profileState, localSeen, guideState.mode, runStepTour])

  // Chỉ dẫn lần đầu mở trang Thư tương lai (bước 1/3).
  const evaluateLettersGuide = useCallback(({ hasSentAnyLetter }) => {
    if (!user || userId !== user.id || profileState !== 'ready' || localSeen === null) return
    const replaying = readReplayPages().includes('letters')
    if (guideState.mode === 'letter-tour') return
    if (guideState.mode && !replaying) return
    if (!replaying && (hasSentAnyLetter || localSeen.includes(GUIDE_KEYS.PAGE_LETTERS))) return
    const step1 = LETTER_PAGE_STEPS[0]
    const finishLetters = () => {
      markSeen([GUIDE_KEYS.PAGE_LETTERS])
      removeReplayPage('letters')
      clearGuide()
    }
    setGuideState({
      mode: 'letter-tour',
      stepIndex: 0,
      steps: LETTER_PAGE_STEPS,
      dialog: null,
      active: {
        ...step1,
        mode: 'letter-tour',
        step: 1,
        of: 3,
        laterLabel: 'Để sau',
        onLater: finishLetters,
        onQuit: finishLetters,
        onTimeout: finishLetters,
        onAction: () => {
          // Chỉ xóa active nếu vẫn đang ở bước 'wl', tránh xóa nhầm bước 2 nếu /thu/viet đã mở trước.
          setGuideState((prev) =>
            prev.mode === 'letter-tour' && prev.active?.key === 'wl' ? { ...prev, active: null } : prev,
          )
        },
      },
    })
  }, [user, userId, profileState, localSeen, guideState.mode, markSeen, clearGuide])

  // Khi vào trang viết thư trong lúc đang đi chỉ dẫn Thư (bước 2/3 và 3/3).
  const evaluateWriteLetterGuide = useCallback(() => {
    if (!user || userId !== user.id || profileState !== 'ready' || localSeen === null) return
    const replaying = readReplayPages().includes('letters')
    if (!replaying && localSeen.includes(GUIDE_KEYS.PAGE_LETTERS)) return
    if (guideState.mode !== 'letter-tour') return
    if (guideState.active && guideState.active.key !== 'wl') return
    runStepTour('letter-tour', [LETTER_PAGE_STEPS[1], LETTER_PAGE_STEPS[2]], GUIDE_KEYS.PAGE_LETTERS, {
      startStep: 2,
      totalSteps: 3,
      onDone: () => removeReplayPage('letters'),
    })
  }, [user, userId, profileState, localSeen, guideState.mode, guideState.active, runStepTour])

  // Tự bật bước 2/3 của Thư ngay khi địa chỉ đổi sang /thu/viet trong lúc đang đi letter-tour.
  useEffect(() => {
    if (location.pathname === '/thu/viet' && guideState.mode === 'letter-tour' && (!guideState.active || guideState.active.key === 'wl')) {
      evaluateWriteLetterGuide()
    }
  }, [location.pathname, guideState.mode, guideState.active, evaluateWriteLetterGuide])

  // Chỉ dẫn phụ chạm vào hũ Kỷ niệm lần đầu.
  const evaluateMemoriesJarGuide = useCallback((isUnlocked) => {
    if (!user || userId !== user.id || profileState !== 'ready' || localSeen === null || !isUnlocked) return
    if (guideState.mode || localSeen.includes(GUIDE_KEYS.FEAT_MEMORIES_JAR)) return
    setGuideState({
      mode: 'feature',
      stepIndex: 0,
      steps: [MEMORIES_JAR_GUIDE],
      dialog: null,
      active: {
        ...MEMORIES_JAR_GUIDE,
        mode: 'feature',
        laterLabel: 'Để sau',
        onLater: () => {
          markSeen([GUIDE_KEYS.FEAT_MEMORIES_JAR])
          clearGuide()
        },
        onQuit: () => {
          markSeen([GUIDE_KEYS.FEAT_MEMORIES_JAR])
          clearGuide()
        },
        onTimeout: clearGuide,
        onAction: () => {
          markSeen([GUIDE_KEYS.FEAT_MEMORIES_JAR])
          clearGuide()
        },
      },
    })
  }, [user, userId, profileState, localSeen, guideState.mode, markSeen, clearGuide])

  // Chỉ dẫn trang Cây nhắc nhở (mục 2.25, v30): tối đa 1 phần mỗi lần vào trang.
  // Ưu tiên: page_reminder -> feat_daily_note (khi mới mở khóa) -> feat_apple_basket (khi rổ đã mở và đã xem page_reminder).
  const reminderShownThisVisitRef = useRef(false)
  useEffect(() => {
    if (location.pathname !== '/nhac-nho') reminderShownThisVisitRef.current = false
  }, [location.pathname])

  const evaluateReminderGuide = useCallback(({ treeOpen, hasNotes, basketOpen, dailyOpen }) => {
    if (!user || userId !== user.id || profileState !== 'ready' || localSeen === null || !treeOpen) return
    if (guideState.mode || isUserTyping() || reminderShownThisVisitRef.current) return
    const replaying = readReplayPages().includes('reminder')
    if (replaying || !localSeen.includes(GUIDE_KEYS.PAGE_REMINDER)) {
      reminderShownThisVisitRef.current = true
      const steps = hasNotes ? REMINDER_PAGE_STEPS : [REMINDER_PAGE_STEPS[0], REMINDER_PAGE_STEPS[2]]
      runStepTour('reminder-tour', steps, GUIDE_KEYS.PAGE_REMINDER, {
        onDone: () => removeReplayPage('reminder'),
      })
      return
    }
    const showSingle = (item) => {
      reminderShownThisVisitRef.current = true
      setGuideState({
        mode: 'feature',
        stepIndex: 0,
        steps: [item],
        dialog: null,
        active: {
          ...item,
          mode: 'feature',
          laterLabel: item.laterLabel ?? 'Để sau',
          onLater: () => {
            markSeen([item.id])
            clearGuide()
          },
          onQuit: () => {
            markSeen([item.id])
            clearGuide()
          },
          onTimeout: clearGuide,
          onAction: item.soft
            ? undefined
            : () => {
                markSeen([item.id])
                clearGuide()
              },
        },
      })
    }
    if (dailyOpen && !localSeen.includes(GUIDE_KEYS.FEAT_DAILY_NOTE)) {
      showSingle(DAILY_NOTE_GUIDE)
      return
    }
    if (basketOpen && !localSeen.includes(GUIDE_KEYS.FEAT_APPLE_BASKET)) {
      showSingle(APPLE_BASKET_GUIDE)
    }
  }, [user, userId, profileState, localSeen, guideState.mode, markSeen, clearGuide, runStepTour])

  // Chỉ dẫn lần đầu mở trang Đã xóa gần đây khi có ít nhất 1 tờ (mục 2.25, v30).
  const evaluateTrashGuide = useCallback(({ hasItems, hasMore }) => {
    if (!user || userId !== user.id || profileState !== 'ready' || localSeen === null || !hasItems) return
    if (guideState.mode || isUserTyping()) return
    const replaying = readReplayPages().includes('trash')
    if (!replaying && localSeen.includes(GUIDE_KEYS.PAGE_TRASH)) return
    const steps = hasMore ? TRASH_PAGE_STEPS : [TRASH_PAGE_STEPS[0], TRASH_PAGE_STEPS[2]]
    runStepTour('trash-tour', steps, GUIDE_KEYS.PAGE_TRASH, {
      onDone: () => removeReplayPage('trash'),
    })
  }, [user, userId, profileState, localSeen, guideState.mode, runStepTour])

  // Chỉ dẫn khối gom bài cùng ngày ở Nhật ký của tôi (mục 2.25, v30).
  const evaluateJournalGuide = useCallback(({ hasDayGroup }) => {
    if (!user || userId !== user.id || profileState !== 'ready' || localSeen === null || !hasDayGroup) return
    if (guideState.mode || isUserTyping() || localSeen.includes(GUIDE_KEYS.FEAT_DAY_GROUP)) return
    setGuideState({
      mode: 'feature',
      stepIndex: 0,
      steps: [DAY_GROUP_GUIDE],
      dialog: null,
      active: {
        ...DAY_GROUP_GUIDE,
        mode: 'feature',
        laterLabel: 'Đã hiểu',
        onLater: () => {
          markSeen([GUIDE_KEYS.FEAT_DAY_GROUP])
          clearGuide()
        },
        onQuit: () => {
          markSeen([GUIDE_KEYS.FEAT_DAY_GROUP])
          clearGuide()
        },
        onTimeout: clearGuide,
        onAction: undefined,
      },
    })
  }, [user, userId, profileState, localSeen, guideState.mode, markSeen, clearGuide])

  const value = useMemo(() => ({
    guideState,
    isNewUserTourActive,
    seenGuides: localSeen,
    markSeen,
    clearGuide,
    startNewUserTour,
    skipNewWelcome,
    advanceNewTour,
    runStepTour,
    startReplay,
    evaluateHomeGuides,
    evaluateQuestionGuide,
    evaluateLettersGuide,
    evaluateWriteLetterGuide,
    evaluateMemoriesJarGuide,
    evaluateReminderGuide,
    evaluateTrashGuide,
    evaluateJournalGuide,
  }), [
    guideState,
    isNewUserTourActive,
    localSeen,
    markSeen,
    clearGuide,
    startNewUserTour,
    skipNewWelcome,
    advanceNewTour,
    runStepTour,
    startReplay,
    evaluateHomeGuides,
    evaluateQuestionGuide,
    evaluateLettersGuide,
    evaluateWriteLetterGuide,
    evaluateMemoriesJarGuide,
    evaluateReminderGuide,
    evaluateTrashGuide,
    evaluateJournalGuide,
  ])

  return <GuideContext value={value}>{children}</GuideContext>
}
