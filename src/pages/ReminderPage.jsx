// Trang Cây nhắc nhở (/nhac-nho, mục 2.29): 3 cảnh nằm trên URL để nút quay lại và tải lại chạy đúng:
//   - /nhac-nho                 (trên cây)
//   - /nhac-nho?xem=duoi-dat    (dưới lòng đất, kèm &phan=thanh-tuu nếu mở tab Thành tựu)
//   - /nhac-nho?xem=ro-tao      (bên trong rổ táo)
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import Button from '../components/Button.jsx'
import Dialog, { DialogButtons } from '../components/Dialog.jsx'
import LoadError from '../components/LoadError.jsx'
import ReminderBasket from '../components/ReminderBasket.jsx'
import {
  AchievementFormDialog,
  AchievementReadDialog,
  KindsDialog,
  NoteFormDialog,
  NoteReadDialog,
} from '../components/ReminderDialogs.jsx'
import ReminderSoil from '../components/ReminderSoil.jsx'
import ReminderTree from '../components/ReminderTree.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { toDay } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { getWrittenDays } from '../lib/entries.js'
import { getLongestStreak, getStreak, getStreakDays } from '../lib/garden.js'
import { useGuide } from '../lib/GuideContext.jsx'
import {
  createNoteKind,
  deleteAchievement,
  deleteNote,
  deleteNoteKind,
  getAchievements,
  getNoteKinds,
  getNotes,
  saveAchievement,
  saveNote,
  updateNoteKind,
} from '../lib/remindersApi.js'
import { getReminderUnlockState, pickTreeTapNote } from '../lib/remindersMath.js'

export default function ReminderPage({ now, scene }) {
  const { profile, profileState, saveProfile } = useAuth()
  const guide = useGuide()
  const navigate = useNavigate()
  const today = toDay(now)
  const isNight = scene === 'toi'
  const [params, setParams] = useSearchParams()
  const view = params.get('xem') === 'duoi-dat' ? 'soil' : params.get('xem') === 'ro-tao' ? 'basket' : 'tree'
  const soilTab = params.get('phan') === 'thanh-tuu' ? 'a' : 'n'

  const [daysData, setDaysData] = useState(null)
  const [kinds, setKinds] = useState([])
  const [notes, setNotes] = useState([])
  const [achievements, setAchievements] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dailyError, setDailyError] = useState('')
  const [swingTrigger, setSwingTrigger] = useState(0)
  const [newestAchId, setNewestAchId] = useState(null)
  const [hideBasket, setHideBasket] = useState(false)
  const [animateBasketEnter, setAnimateBasketEnter] = useState(false)
  const [dialog, setDialog] = useState(null)
  const treeSceneRef = useRef(null)
  const lastTapRef = useRef(null)
  const autoUnlockTriedRef = useRef(false)

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    Promise.all([getWrittenDays(), getNoteKinds(), getNotes(), getAchievements()])
      .then(([days, kindList, noteList, achList]) => {
        setDaysData(days)
        setKinds(kindList ?? [])
        setNotes(noteList ?? [])
        setAchievements(achList ?? [])
        setLoading(false)
      })
      .catch((err) => {
        setError(getDbErrorMessage(err))
        setLoading(false)
      })
  }, [])
  useEffect(load, [load])

  const metrics = useMemo(() => {
    if (!daysData) return { writtenCount: null, longestStreak: null, currentStreak: null }
    const streakDays = getStreakDays(daysData.on_time ?? [], daysData.late ?? [], daysData.saved ?? [])
    return {
      writtenCount: (daysData.written ?? []).length,
      longestStreak: getLongestStreak(streakDays),
      currentStreak: getStreak(streakDays, today),
    }
  }, [daysData, today])

  const unlock = getReminderUnlockState({
    writtenCount: metrics.writtenCount,
    longestStreak: metrics.longestStreak,
    currentStreak: metrics.currentStreak,
    notesCount: notes.length,
    achievementsCount: achievements.length,
    dailyNoteUnlocked: profile?.daily_note_unlocked,
  })

  // Nếu tải xong và đang ở cảnh khóa thì đưa về cây.
  useEffect(() => {
    if (!loading && !error && view === 'basket' && !unlock.basketOpen) {
      setParams({}, { replace: true })
    }
    if (!loading && !error && view === 'soil' && !unlock.treeOpen) {
      setParams({}, { replace: true })
    }
  }, [loading, error, view, unlock.basketOpen, unlock.treeOpen, setParams])

  // Chỉ dẫn trang Cây nhắc nhở (tối đa 1 phần mỗi lần vào trang, mục 2.25).
  const evaluateReminderGuide = guide?.evaluateReminderGuide
  useEffect(() => {
    if (loading || error || view !== 'tree' || dialog || !evaluateReminderGuide) return
    evaluateReminderGuide({
      treeOpen: Boolean(unlock.treeOpen),
      hasNotes: notes.length > 0,
      basketOpen: Boolean(unlock.basketOpen),
      dailyOpen: Boolean(unlock.dailyOpen),
    })
  }, [loading, error, view, dialog, evaluateReminderGuide, unlock.treeOpen, unlock.basketOpen, unlock.dailyOpen, notes.length])

  // Tự đồng bộ mở khóa Lời nhắc mỗi ngày nếu đã có >= 5 lời nhắc mà cờ chưa lưu được ở lần trước.
  useEffect(() => {
    if (loading || error || profileState !== 'ready' || autoUnlockTriedRef.current) return
    if (notes.length >= 5 && !profile?.daily_note_unlocked) {
      autoUnlockTriedRef.current = true
      saveProfile({ daily_note_unlocked: true, daily_note_on: profile?.daily_note_on ?? true })
    }
  }, [loading, error, profileState, notes.length, profile?.daily_note_unlocked, profile?.daily_note_on, saveProfile])

  const kindMap = new Map(kinds.map((k) => [k.id, k]))

  // Lần đầu chạm một tờ thì hiện lời của chính tờ đó; chạm lại đúng tờ đó (> 12 lời) mới rút ngẫu nhiên cùng loại.
  function openNoteFromTree(note) {
    const { note: target, nextTap } = pickTreeTapNote(notes, note, lastTapRef.current)
    lastTapRef.current = nextTap
    if (target) setDialog({ type: 'read-note', note: target })
  }

  async function handleToggleDaily() {
    setDailyError('')
    const nextOn = profile?.daily_note_on === false
    const err = await saveProfile({ daily_note_on: nextOn })
    if (err) setDailyError(err)
  }

  async function handleSaveNote(payload) {
    try {
      const saved = await saveNote(payload)
      const nextCount = notes.some((n) => n.id === saved.id) ? notes.length : notes.length + 1
      setNotes((old) => {
        const exists = old.some((n) => n.id === saved.id)
        if (exists) return old.map((n) => (n.id === saved.id ? saved : n))
        return [saved, ...old]
      })
      if (payload.isNew) lastTapRef.current = null
      const shouldUnlock = !profile?.daily_note_unlocked && nextCount >= 5
      if (shouldUnlock) {
        const unlockErr = await saveProfile({ daily_note_unlocked: true, daily_note_on: true })
        if (unlockErr) {
          setDailyError(`Đã lưu lời nhắc nhưng chưa mở khóa Lời nhắc mỗi ngày: ${unlockErr}`)
          setDialog(null)
        } else {
          setDialog({ type: 'daily-unlocked' })
        }
      } else {
        setDialog(null)
      }
      if (payload.isNew) setSwingTrigger((n) => n + 1)
      return ''
    } catch (err) {
      return getDbErrorMessage(err)
    }
  }

  async function handleDeleteNote(note) {
    try {
      await deleteNote(note.id)
      setNotes((old) => old.filter((n) => n.id !== note.id))
      lastTapRef.current = null
      setDialog(null)
      return undefined
    } catch (err) {
      return getDbErrorMessage(err)
    }
  }

  async function handleSaveAchievement(payload) {
    try {
      const saved = await saveAchievement(payload)
      setAchievements((old) => {
        const next = old.some((a) => a.id === saved.id)
          ? old.map((a) => (a.id === saved.id ? saved : a))
          : [saved, ...old]
        return next.sort((a, b) => b.happened_on.localeCompare(a.happened_on) || b.created_at.localeCompare(a.created_at))
      })
      setDialog(null)
      if (payload.isNew) {
        setNewestAchId(saved.id)
        if (view !== 'basket') setParams({ xem: 'ro-tao' })
      }
      return ''
    } catch (err) {
      return getDbErrorMessage(err)
    }
  }

  async function handleDeleteAchievement(item) {
    try {
      await deleteAchievement(item.id)
      setAchievements((old) => old.filter((a) => a.id !== item.id))
      setDialog(null)
      return undefined
    } catch (err) {
      return getDbErrorMessage(err)
    }
  }

  async function handleCreateKind(payload) {
    try {
      const created = await createNoteKind(payload)
      setKinds((old) => [...old, created])
      return ''
    } catch (err) {
      return getDbErrorMessage(err)
    }
  }

  async function handleUpdateKind(id, patch) {
    try {
      const updated = await updateNoteKind(id, patch)
      setKinds((old) => old.map((k) => (k.id === id ? updated : k)))
    } catch {
      load()
    }
  }

  async function handleDeleteKind(id) {
    try {
      await deleteNoteKind(id)
      const [kindList, noteList] = await Promise.all([getNoteKinds(), getNotes()])
      setKinds(kindList)
      setNotes(noteList)
      return ''
    } catch (err) {
      return getDbErrorMessage(err)
    }
  }

  if (error) {
    return (
      <main className="min-h-dvh bg-(--rm-sky) px-5 pt-10 md:pl-[calc(276px+var(--safe-left))]">
        <div className="max-w-md rounded-3xl bg-card p-5">
          <h1 className="mb-1 text-xl font-bold">Chưa tải được Cây nhắc nhở</h1>
          <LoadError message={error} onRetry={load} compact />
        </div>
      </main>
    )
  }

  const visibleTreeNotes = useMemo(() => notes.filter((n) => !n._locked && !n._corrupted), [notes])
  const visibleSoilNotes = useMemo(
    () =>
      notes
        .filter((n) => !n._locked)
        .map((n) => (n._corrupted ? { ...n, content: 'Không mở khóa được lời nhắc này.' } : n)),
    [notes],
  )
  const visibleBasketAchievements = useMemo(
    () => achievements.filter((a) => !a._locked && !a._corrupted),
    [achievements],
  )
  const visibleSoilAchievements = useMemo(
    () =>
      achievements
        .filter((a) => !a._locked)
        .map((a) => (a._corrupted ? { ...a, title: 'Không mở khóa được thành tựu này.', detail: '' } : a)),
    [achievements],
  )

  // Không gửi cột name khi tên loại đang khóa bằng chìa cũ và người dùng chỉ đổi màu.
  const handleUpdateKindSafe = useCallback(
    async (id, patch) => {
      const existing = kinds.find((k) => k.id === id)
      if (existing?._lockedName && patch.name === existing.name) {
        const { name: _skip, ...rest } = patch
        return handleUpdateKind(id, rest)
      }
      return handleUpdateKind(id, patch)
    },
    [kinds, handleUpdateKind],
  )

  return (
    <main className="reminder-world relative h-dvh overflow-hidden bg-(--rm-sky)">
      <div className={`rm-cam h-[200%] ${view === 'soil' ? 'is-down' : ''}`}>
        <div className="h-1/2" inert={view !== 'tree' ? true : undefined}>
          <ReminderTree
            active={view === 'tree'}
            isNight={isNight}
            unlock={unlock}
            writtenCount={metrics.writtenCount}
            notes={visibleTreeNotes}
            kinds={kinds}
            achievements={visibleBasketAchievements}
            dailyNoteOn={profile?.daily_note_on !== false}
            dailyError={dailyError}
            onToggleDaily={handleToggleDaily}
            onWriteNote={() => setDialog({ type: 'write-note', initial: null, draft: null })}
            onAddAchievement={() => setDialog({ type: 'write-ach', initial: null })}
            onOpenNote={openNoteFromTree}
            onOpenSoil={(tab) => setParams(tab === 'a' ? { xem: 'duoi-dat', phan: 'thanh-tuu' } : { xem: 'duoi-dat' })}
            onOpenBasket={() => {
              if (unlock.basketOpen) {
                setAnimateBasketEnter(true)
                setParams({ xem: 'ro-tao' })
              } else {
                setDialog({ type: 'basket-locked' })
              }
            }}
            swingTrigger={swingTrigger}
            hideBasket={hideBasket}
            hideHeader={view === 'basket'}
            sceneRef={treeSceneRef}
          />
        </div>
        <div className="h-1/2" inert={view !== 'soil' ? true : undefined}>
          <ReminderSoil
            tab={soilTab}
            onTabChange={(tab) => setParams(tab === 'a' ? { xem: 'duoi-dat', phan: 'thanh-tuu' } : { xem: 'duoi-dat' }, { replace: true })}
            onGoUp={() => setParams({})}
            notes={visibleSoilNotes}
            kinds={kinds}
            achievements={visibleSoilAchievements}
            basketOpen={Boolean(unlock.basketOpen)}
            streakDisplay={unlock.streakDisplay}
            onOpenNote={(note) => setDialog({ type: 'read-note', note })}
            onOpenAchievement={(item) => setDialog({ type: 'read-ach', item })}
            onEditKinds={() => setDialog({ type: 'kinds' })}
          />
        </div>
      </div>

      {view === 'basket' && !loading && unlock.basketOpen && (
        <ReminderBasket
          sceneRef={treeSceneRef}
          animateEnter={animateBasketEnter}
          achievements={visibleBasketAchievements}
          newestId={newestAchId}
          onSetHideBasket={setHideBasket}
          onBack={() => {
            setAnimateBasketEnter(false)
            setParams({})
          }}
          onAddAchievement={() => setDialog({ type: 'write-ach', initial: null })}
          onOpenAchievement={(item) => setDialog({ type: 'read-ach', item })}
        />
      )}

      {dialog?.type === 'read-note' &&
        (dialog.note._corrupted ? (
          <Dialog title="Không mở khóa được lời nhắc này" onClose={() => setDialog(null)}>
            <p className="text-ink-soft">Lời nhắc vẫn được giữ nguyên. Hãy báo người quản lý web.</p>
            <DialogButtons>
              <Button kind="main" onClick={() => setDialog(null)}>
                Đóng
              </Button>
            </DialogButtons>
          </Dialog>
        ) : (
          <NoteReadDialog
            note={dialog.note}
            kind={kindMap.get(dialog.note.kind_id) ?? kinds[0]}
            onEdit={(note) => setDialog({ type: 'write-note', initial: note, draft: null })}
            onDelete={handleDeleteNote}
            onClose={() => setDialog(null)}
          />
        ))}
      {dialog?.type === 'write-note' && (
        <NoteFormDialog
          initial={dialog.initial}
          draft={dialog.draft}
          kinds={kinds}
          onSave={handleSaveNote}
          onEditKinds={(draft) => setDialog({ type: 'kinds', backTo: { initial: dialog.initial, draft } })}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === 'kinds' && (
        <KindsDialog
          kinds={kinds}
          onCreate={handleCreateKind}
          onUpdate={handleUpdateKindSafe}
          onDelete={handleDeleteKind}
          onClose={() => {
            if (dialog.backTo !== undefined) {
              setDialog({ type: 'write-note', initial: dialog.backTo.initial, draft: dialog.backTo.draft })
            } else {
              setDialog(null)
            }
          }}
        />
      )}
      {dialog?.type === 'read-ach' &&
        (dialog.item._corrupted ? (
          <Dialog title="Không mở khóa được thành tựu này" onClose={() => setDialog(null)}>
            <p className="text-ink-soft">Thành tựu vẫn được giữ nguyên. Hãy báo người quản lý web.</p>
            <DialogButtons>
              <Button kind="main" onClick={() => setDialog(null)}>
                Đóng
              </Button>
            </DialogButtons>
          </Dialog>
        ) : (
          <AchievementReadDialog
            item={dialog.item}
            onEdit={(item) => setDialog({ type: 'write-ach', initial: item })}
            onDelete={handleDeleteAchievement}
            onClose={() => setDialog(null)}
          />
        ))}
      {dialog?.type === 'write-ach' && (
        <AchievementFormDialog
          initial={dialog.initial}
          today={today}
          onSave={handleSaveAchievement}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === 'basket-locked' && (
        <Dialog title="Rổ táo chưa mở" onClose={() => setDialog(null)}>
          <p className="text-ink-soft">
            Viết liên tiếp 7 ngày để mở. Bạn đang có {unlock.streakDisplay} ngày. Mở rồi thì giữ mãi, kể cả khi đứt chuỗi.
          </p>
          <DialogButtons>
            <Button kind="main" autoFocus onClick={() => setDialog(null)}>
              Đóng
            </Button>
          </DialogButtons>
        </Dialog>
      )}
      {dialog?.type === 'daily-unlocked' && (
        <Dialog title="Đã mở khóa Lời nhắc mỗi ngày" onClose={() => setDialog(null)}>
          <p className="text-ink-soft">
            Từ giờ, lần đầu mở web mỗi ngày sẽ hiện ngẫu nhiên một lời trên cây. Tắt hoặc bật lại ở nút phía trên cây.
          </p>
          <DialogButtons>
            <Button onClick={() => setDialog(null)}>Ở lại đây</Button>
            <Button kind="main" onClick={() => navigate('/')}>
              Xem trang chủ
            </Button>
          </DialogButtons>
        </Dialog>
      )}
    </main>
  )
}
