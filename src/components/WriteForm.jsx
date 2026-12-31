// Phần chính của trang viết: tiêu đề, ô soạn thảo, thanh định dạng, nút Hoàn thành.
// Việc lưu do entrySaver.js lo, file này chỉ báo cho nó biết khi có thay đổi.
import { EditorContent, useEditor } from '@tiptap/react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../lib/AuthContext.jsx'
import { formatTime, toDay } from '../lib/dates.js'
import { editorExtensions } from '../lib/editorExtensions.js'
import { isBlank, normalize } from '../lib/entryFields.js'
import { goBack } from '../lib/goBack.js'
import { useGuide } from '../lib/GuideContext.jsx'
import { moveToTrash } from '../lib/trash.js'
import { useEntrySaver } from '../lib/useEntrySaver.js'
import { useNow } from '../lib/useNow.js'
import Button, { IconButton } from './Button.jsx'
import { BloomDialog } from './BloomDialogs.jsx'
import EditorToolbar from './EditorToolbar.jsx'
import EntryOptions from './EntryOptions.jsx'
import Icon from './Icon.jsx'
import MoodScene, { getMoodTintStyle } from './MoodScene.jsx'
import SaveNotice from './SaveNotice.jsx'
import { ConflictDialog } from './WriteDialogs.jsx'

const editorProps = {
  attributes: { class: 'entry-content min-h-40 outline-none', 'aria-label': 'Nội dung' },
  // Dòng đang gõ luôn cách mép khung cuộn ít nhất 40px.
  scrollThreshold: 40,
  scrollMargin: 40,
}

function getStatusText({ kind, at }, isDone) {
  if (kind === 'saving') return 'Đang lưu…'
  if (kind === 'saved') return `${isDone ? 'Đã tự lưu' : 'Đã tự lưu nháp'} lúc ${formatTime(at)}`
  if (kind === 'idle') return ''
  return 'Chưa lưu được'
}

// start: thông tin bài lúc mở, tạo bởi startNew, startFromRow hoặc startFromCopy.
// onCreated(id): bài mới vừa có dòng trên Supabase. onReload(id): mở lại bài từ Supabase.
export default function WriteForm({ start, lists, onReloadLists, onCreated, onReload, listSearch }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const guide = useGuide()
  const today = toDay(useNow())

  const [fields, setFields] = useState(start.fields)
  const { saver, saveState, choosing, setChoosing } = useEntrySaver({ userId: user.id, start, onCreated })
  const [isDone, setIsDone] = useState(start.status === 'done')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false) // đang chờ lưu để hoàn thành hoặc rời trang
  const [bloom, setBloom] = useState(null)

  function change(newFields) {
    setFields((old) => ({ ...old, ...newFields }))
    setMessage('')
    saver.change(newFields)
    if (newFields.mood_id && guide?.isNewUserTourActive && guide.guideState.active?.target === 'moods') {
      guide.advanceNewTour('paper')
    }
  }

  const editor = useEditor({
    extensions: editorExtensions,
    content: start.fields.content,
    editorProps,
    onUpdate: ({ editor }) =>
      change({ content: editor.getJSON(), content_text: normalize(editor.getText({ blockSeparator: '\n' })) }),
  })

  // Bàn phím ảo mở ra làm khung viết thấp đi, nên cuộn lại cho thấy dòng đang gõ.
  useEffect(() => {
    function showCursor() {
      if (editor.isFocused) editor.commands.scrollIntoView()
    }
    window.visualViewport?.addEventListener('resize', showCursor)
    return () => window.visualViewport?.removeEventListener('resize', showCursor)
  }, [editor])

  // Hộp chọn bản mở ra khi đang gõ làm ô soạn thảo mất vị trí con trỏ: đóng hộp xong gõ không ra chữ.
  // Bỏ chọn ô rồi chọn lại thì con trỏ về đúng chỗ cũ.
  function closeChoosing() {
    setChoosing(false)
    setTimeout(() => {
      editor.view.dom.blur()
      editor.view.focus()
    })
  }

  // Lưu rồi mới rời trang. Mất mạng thì chờ tối đa 4 giây, vì chữ đã có bản tạm.
  async function saveThenLeave(leave) {
    setBusy(true)
    await Promise.race([saver.saveNow(), new Promise((resolve) => setTimeout(resolve, 4000))])
    setBusy(false)
    if (saver.isSafeToLeave()) leave()
    else setMessage('Chưa lưu được và cũng chưa giữ tạm được. Hãy đợi có mạng rồi thử lại.')
  }

  function handleBack() {
    saveThenLeave(async () => {
      const blankId = saver.getBlankDraftId()
      // Nháp bị xóa trắng thì vào "Đã xóa gần đây", database tự lấy lại chữ trước lúc xóa trắng.
      // Không chuyển được thì cũng không sao, lần sau vẫn thấy trong danh sách nháp.
      if (blankId) await moveToTrash(user.id, { id: blankId })
      goBack(navigate, '/nhat-ky')
    })
  }

  function handleAddMood() {
    saveThenLeave(() => {
      // Bài chưa có chữ thì chưa có trên Supabase, nên ghi ngày, loại, cảm xúc đang chọn vào lịch sử trang.
      // Có chữ mà chưa có trên Supabase là do mất mạng, lúc quay lại thì mở bằng bản tạm.
      const { id, draftKey, isBlank: noText } = saver.getInfo()
      if (!id && noText) navigate('/nhat-ky/viet', { replace: true, state: { fields } })
      else if (!id) navigate(`/nhat-ky/viet?tam=${draftKey}`, { replace: true })
      navigate('/cam-xuc', { state: { fromEntry: true } })
    })
  }

  function handleVersions() {
    saveThenLeave(() => navigate(`/nhat-ky/${saver.getInfo().id}/ban-cu`, { state: { listSearch } }))
  }

  function openReader() {
    navigate(`/nhat-ky/${saver.getInfo().id}`, { replace: true, state: { listSearch } })
  }

  async function handleFinish() {
    if (isBlank(fields)) {
      setMessage('Hãy viết tiêu đề hoặc nội dung trước khi hoàn thành.')
      return
    }
    setMessage('')
    setBusy(true)
    const firstTime = !isDone
    const publishedAt = firstTime ? await saver.finish() : null
    const saved = firstTime ? Boolean(publishedAt) : await saver.saveNow()
    setBusy(false)
    if (!saved) return // SaveNotice đã báo lý do, chữ vẫn còn trên trang
    if (!firstTime) {
      openReader()
      return
    }
    setIsDone(true)
    setBloom({ publishedAt })
  }

  const toolbar = (className) => <EditorToolbar editor={editor} className={className} />
  const moodMap = new Map(lists.moods.map((mood) => [mood.id, mood]))
  const selectedMood = fields.mood_id ? moodMap.get(fields.mood_id) ?? null : null
  const secondaryMoods = (fields.secondary_mood_ids ?? [])
    .map((id) => moodMap.get(id))
    .filter((m) => m && m.id !== selectedMood?.id)

  return (
    <div
      data-has-mood={selectedMood ? 'true' : 'false'}
      style={getMoodTintStyle(selectedMood)}
      className="mood-write fixed inset-x-0 top-(--view-top) isolate flex h-(--view-height) flex-col pr-[env(safe-area-inset-right)] pl-(--safe-left)"
    >
      <MoodScene mood={selectedMood} secondaryMoods={secondaryMoods} variant="write" />
      <header className="flex shrink-0 items-center gap-2.5 px-4.5 pt-[calc(20px+env(safe-area-inset-top))] md:gap-3.5 md:px-7">
        <IconButton label="Quay lại" onClick={handleBack} disabled={busy} className="mood-surface press-strong">
          <Icon name="back" />
        </IconButton>
        <p aria-live="polite" className="min-w-0 flex-1 text-[13px] leading-tight text-ink lg:text-sm">
          {getStatusText(saveState, isDone)}
        </p>
        {saver.getInfo().id && (
          <IconButton label="Bản cũ" onClick={handleVersions} disabled={busy} className="mood-surface press-strong">
            <Icon name="history" />
          </IconButton>
        )}
        {toolbar('mood-surface hidden shrink-0 rounded-full px-2.5 py-0.5 md:flex')}
        <div className="flex shrink-0 justify-end lg:flex-1">
          <Button kind="main" data-guide="done" onClick={handleFinish} disabled={busy}>
            {isDone ? 'Xong' : 'Hoàn thành'}
          </Button>
        </div>
      </header>

      <SaveNotice
        state={saveState}
        onRetry={saver.saveNow}
        onChoose={() => setChoosing(true)}
        onSaveAsNew={() => {
          setIsDone(false)
          saver.saveAsNew()
        }}
        onDiscard={() => {
          saver.discard()
          navigate('/nhat-ky', { replace: true })
        }}
      />
      {message && (
        <p role="alert" className="mx-5.5 mt-3 text-sm font-medium text-error md:mx-7">
          {message}
        </p>
      )}

      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-5 md:px-7 md:pt-5 md:pb-6">
        <div
          data-guide="paper"
          onPointerDown={() => {
            if (guide?.isNewUserTourActive && guide.guideState.active?.target === 'paper') {
              guide.advanceNewTour('done')
            }
          }}
          className="mx-auto flex min-h-full max-w-170 flex-col rounded-[28px] bg-card px-5 py-5 md:px-9 md:py-8 xl:max-w-185"
        >
          <input
            aria-label="Tiêu đề"
            placeholder="Tiêu đề"
            maxLength={200}
            autoComplete="off"
            value={fields.title}
            // Ô nhập giữ nguyên chữ đang gõ, chỉ bản gửi đi mới chuẩn hóa.
            onChange={(event) => {
              const title = event.target.value
              setFields((old) => ({ ...old, title }))
              setMessage('')
              saver.change({ title: normalize(title) })
            }}
            onKeyDown={(event) => {
              // Enter ở tiêu đề thì xuống phần nội dung. isComposing: bộ gõ tiếng Việt đang dùng phím này.
              if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
              event.preventDefault()
              editor.commands.setTextSelection(0)
              editor.view.focus() // chuyển con trỏ ngay, vì lệnh focus() của TipTap bị trễ, gõ nhanh sẽ mất chữ đầu
            }}
            className="mb-3.5 w-full shrink-0 bg-transparent text-[27px] font-bold outline-none placeholder:text-ink-soft md:mb-5 md:text-[36px]"
          />
          {/* Bấm vào khoảng trống bên dưới cũng đưa con trỏ vào bài. */}
          <EditorContent
            editor={editor}
            onClick={(event) => {
              if (event.target === event.currentTarget) editor.commands.focus('end')
            }}
            className="flex-1 cursor-text text-[17px] leading-[1.75] md:text-[19px] md:leading-[1.8]"
          />
        </div>
      </main>

      {/* Khi bàn phím ảo mở, chỉ giữ lại thanh định dạng để còn chỗ viết. */}
      <footer className="mood-picker-surface shrink-0 rounded-t-[26px] px-3.5 pt-3.5 pb-[calc(10px+env(safe-area-inset-bottom))] in-data-keyboard:rounded-none in-data-keyboard:py-1 md:mx-7 md:mb-5 md:rounded-[28px] md:px-5 md:py-3 md:in-data-keyboard:hidden">
        <div data-guide="moods" className="in-data-keyboard:hidden">
          <EntryOptions
            fields={fields}
            today={today}
            lists={lists}
            onChange={change}
            onReloadLists={onReloadLists}
            onAddMood={handleAddMood}
          />
        </div>
        {toolbar('mt-2 flex border-t border-line pt-1.5 in-data-keyboard:mt-0 in-data-keyboard:border-0 in-data-keyboard:pt-0 md:hidden')}
      </footer>

      {choosing && (
        <ConflictDialog
          onKeepMine={() => {
            closeChoosing()
            saver.keepMine()
          }}
          onUseSaved={() => onReload(saver.useSaved())}
          onClose={closeChoosing}
        />
      )}
      {bloom && (
        <BloomDialog
          day={fields.entry_date}
          publishedAt={bloom.publishedAt}
          mood={lists.moods.find((mood) => mood.id === fields.mood_id)}
          onClose={openReader}
        />
      )}
    </div>
  )
}
