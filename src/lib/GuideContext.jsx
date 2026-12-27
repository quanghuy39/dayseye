// Quản lý toàn bộ trạng thái chỉ dẫn trong web (mục 2.25): người mới, tài khoản cũ,
// từng trang, chức năng mới mở và xem lại. Không chặn việc viết/lưu khi mất mạng.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from './AuthContext.jsx'
import {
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
} from './guideList.js'
import { supabase } from './supabase.js'

const GuideContext = createContext(null)
const SESSION_KEY = 'dayseye-guide-feature-shown'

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
    try {
      let nextIds
      if (Array.isArray(forceReplace)) {
        nextIds = mergeSeenIds([], forceReplace)
      } else {
        const toAdd = [...pendingSaveRef.current]
        const { data } = await supabase
          .from('profiles')
          .select('seen_guides')
          .eq('id', user.id)
          .maybeSingle()
        const serverIds = Array.isArray(data?.seen_guides) ? data.seen_guides : []
        nextIds = mergeSeenIds(serverIds, toAdd)
      }
      const err = await saveProfile({ seen_guides: nextIds })
      if (!err && !forceReplace) {
        for (const id of nextIds) pendingSaveRef.current.delete(id)
      }
      if (!err) setLocalSeen(nextIds)
    } catch {
      // Lưu lỗi thì vẫn giữ trong bộ nhớ phiên này và thử lại lần sau, không báo lỗi che màn hình.
    } finally {
      savingRef.current = false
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

  // Bắt đầu chuỗi 5 bước cho người mới.
  const startNewUserTour = useCallback(() => {
    writeSessionFlag()
    sessionFeatureShownRef.current = true
    markSeen([GUIDE_KEYS.WELCOME])
    setGuideState({
      mode: 'new-tour',
      stepIndex: 0,
      steps: [NEW_USER_STEPS.sprout],
      active: {
        ...NEW_USER_STEPS.sprout,
        mode: 'new-tour',
        onAction: () => {
          // Bấm vào mầm hôm nay sẽ mở /nhat-ky/viet -> bước 2 sẽ bật ở WritePage.
          setGuideState((prev) =>
            prev.mode === 'new-tour'
              ? { ...prev, active: { ...NEW_USER_STEPS.moods, mode: 'new-tour' }, stepIndex: 1 }
              : prev,
          )
        },
        onLater: () => {
          // "Để sau" ở bước 1 thì sang bước 4 (câu hỏi ở trang chủ).
          setGuideState((prev) => ({
            ...prev,
            stepIndex: 3,
            active: {
              ...NEW_USER_STEPS.ask,
              mode: 'new-tour',
              onQuit: clearGuide,
              onLater: () => advanceNewTour('dots'),
              onAction: () => advanceNewTour('dots'),
            },
          }))
        },
        onQuit: clearGuide,
      },
      dialog: null,
    })
  }, [markSeen, clearGuide])

  // Bỏ qua hộp chào người mới.
  const skipNewWelcome = useCallback(() => {
    writeSessionFlag()
    sessionFeatureShownRef.current = true
    markSeen([GUIDE_KEYS.WELCOME])
    clearGuide()
  }, [markSeen, clearGuide])

  // Chuyển bước trong chuỗi người mới (gọi từ WritePage / BloomDialogs / HomePage).
  const advanceNewTour = useCallback((nextKey) => {
    setGuideState((prev) => {
      if (prev.mode !== 'new-tour') return prev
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
      const nextStepObj = {
        ...step,
        mode: 'new-tour',
        onQuit: clearGuide,
        onLater:
          nextKey === 'ask'
            ? () => advanceNewTour('dots')
            : nextKey === 'dots'
              ? () => advanceNewTour('done-dialog')
              : clearGuide,
        onAction:
          nextKey === 'ask'
            ? () => advanceNewTour('dots')
            : nextKey === 'dots'
              ? () => advanceNewTour('done-dialog')
              : undefined,
      }
      return { ...prev, active: nextStepObj }
    })
  }, [clearGuide])

  // Khi rời trang bất ngờ giữa chừng thì dọn sạch chỉ dẫn đang hiện (không để kẹt màn hình tối).
  useEffect(() => {
    const { mode } = guideState
    if (!mode) return
    const p = location.pathname
    if (mode === 'question-tour' && p !== '/cau-hoi') clearGuide()
    else if (mode === 'letter-tour' && p !== '/thu' && p !== '/thu/viet') clearGuide()
    else if (mode === 'intro-tour' && p !== '/') clearGuide()
    else if (mode === 'feature' && p !== '/' && p !== '/ky-niem') clearGuide()
    else if (mode === 'new-tour' && p !== '/' && p !== '/nhat-ky/viet' && !p.endsWith('/sua')) clearGuide()
  }, [location.pathname, guideState.mode, clearGuide])

  // Khi đang ở bước 5 (dots) hoặc bước 3 của hộp bổ sung và cảnh bắt đầu quay sang khu vườn:
  useEffect(() => {
    const viewParam = new URLSearchParams(location.search).get('xem')
    if (viewParam === 'vuon' && guideState.mode === 'new-tour' && guideState.active?.target === 'dots') {
      advanceNewTour('done-dialog')
    }
  }, [location.search, guideState.mode, guideState.active?.target, advanceNewTour])

  // Chạy chuỗi bước đơn giản (bổ sung tài khoản cũ, Xem lại, Câu hỏi, Thư).
  const runStepTour = useCallback((mode, steps, seenKey = null) => {
    if (!steps || steps.length === 0) {
      if (seenKey) markSeen([seenKey])
      clearGuide()
      return
    }
    const showAt = (index) => {
      if (index >= steps.length) {
        if (seenKey) markSeen([seenKey])
        clearGuide()
        return
      }
      const item = steps[index]
      const isLast = index === steps.length - 1
      setGuideState({
        mode,
        stepIndex: index,
        steps,
        dialog: null,
        active: {
          ...item,
          mode,
          step: index + 1,
          of: steps.length > 1 ? steps.length : 0,
          laterLabel: item.laterLabel ?? (isLast ? 'Xong' : 'Tiếp'),
          onLater: () => showAt(index + 1),
          onQuit: () => {
            if (seenKey) markSeen([seenKey])
            clearGuide()
          },
          onAction: () => showAt(index + 1),
        },
      })
    }
    showAt(0)
  }, [markSeen, clearGuide])

  // Nút "Xem lại chỉ dẫn" ở Cài đặt.
  const startReplay = useCallback(() => {
    const base = Array.isArray(localSeen) ? localSeen : []
    const next = base.filter((id) => id !== GUIDE_KEYS.PAGE_QUESTION && id !== GUIDE_KEYS.PAGE_LETTERS)
    markSeen(next, { replace: true })
    navigate('/')
    setTimeout(() => {
      runStepTour('intro-tour', getIntroSteps({ includeUsed: true }))
    }, 350)
  }, [localSeen, markSeen, navigate, runStepTour])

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

    // Mỗi lần mở web chỉ hiện 1 chỉ dẫn chức năng mới.
    if (sessionFeatureShownRef.current) return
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
        onAction: () => {
          markSeen([nextFeature.id])
          clearGuide()
        },
      },
    })
  }, [user, userId, profileState, guideState.mode, location.pathname, localSeen, profile.display_name, markSeen, clearGuide])

  // Chỉ dẫn lần đầu mở trang Câu hỏi mỗi ngày.
  const evaluateQuestionGuide = useCallback(({ hasAnsweredAny, hasMakeupDay }) => {
    if (!user || userId !== user.id || profileState !== 'ready' || localSeen === null) return
    if (guideState.mode) return
    if (hasAnsweredAny || localSeen.includes(GUIDE_KEYS.PAGE_QUESTION)) return
    const steps = hasMakeupDay ? QUESTION_PAGE_STEPS : [QUESTION_PAGE_STEPS[1]]
    runStepTour('question-tour', steps, GUIDE_KEYS.PAGE_QUESTION)
  }, [user, userId, profileState, localSeen, guideState.mode, runStepTour])

  // Chỉ dẫn lần đầu mở trang Thư tương lai.
  const evaluateLettersGuide = useCallback(({ hasSentAnyLetter }) => {
    if (!user || userId !== user.id || profileState !== 'ready' || localSeen === null) return
    if (guideState.mode) return
    if (hasSentAnyLetter || localSeen.includes(GUIDE_KEYS.PAGE_LETTERS)) return
    runStepTour('letter-tour', [LETTER_PAGE_STEPS[0]], null)
  }, [user, userId, profileState, localSeen, guideState.mode, runStepTour])

  // Khi vào trang viết thư trong lúc đang đi chỉ dẫn Thư.
  const evaluateWriteLetterGuide = useCallback(() => {
    if (!user || userId !== user.id || profileState !== 'ready' || localSeen === null) return
    if (localSeen.includes(GUIDE_KEYS.PAGE_LETTERS)) return
    if (guideState.mode !== 'letter-tour') return
    runStepTour('letter-tour', [LETTER_PAGE_STEPS[1], LETTER_PAGE_STEPS[2]], GUIDE_KEYS.PAGE_LETTERS)
  }, [user, userId, profileState, localSeen, guideState.mode, runStepTour])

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
        onAction: () => {
          markSeen([GUIDE_KEYS.FEAT_MEMORIES_JAR])
          clearGuide()
        },
      },
    })
  }, [user, profileState, localSeen, guideState.mode, markSeen, clearGuide])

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
  ])

  return <GuideContext value={value}>{children}</GuideContext>
}
