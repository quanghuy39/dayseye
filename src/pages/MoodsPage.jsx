// Trang "Cảm xúc của tôi": danh sách đang dùng, form thêm và sửa.
// Từ 768px hiện cả hai phần. Trên điện thoại mỗi lúc hiện một phần.
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import ActionTag from '../components/ActionTag.jsx'
import Button, { IconButton } from '../components/Button.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import ErrorText from '../components/ErrorText.jsx'
import { FlowerIcon } from '../components/Flower.jsx'
import GardenLoader from '../components/GardenLoader.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import MoodForm from '../components/MoodForm.jsx'
import { setMoodHidden } from '../lib/categoriesMoods.js'
import { goBack } from '../lib/goBack.js'
import { MAX_ACTIVE_MOODS } from '../lib/options.js'
import { useLists } from '../lib/useLists.js'

export default function MoodsPage() {
  const { lists, error, reload } = useLists()
  const navigate = useNavigate()
  // Mở từ nút + của trang viết thì thêm xong quay lại đúng bài đang viết.
  const fromEntry = Boolean(useLocation().state?.fromEntry)

  // form.mood trống là thêm mới. key đổi thì form được tạo lại từ đầu.
  const [form, setForm] = useState({ mood: null, key: 0 })
  const [showForm, setShowForm] = useState(fromEntry) // chỉ có tác dụng trên điện thoại
  const [hiding, setHiding] = useState(null) // cảm xúc đang hỏi có ẩn không
  const [message, setMessage] = useState('')
  const [showError, setShowError] = useState('') // lỗi khi bấm "Dùng lại"
  const [showingId, setShowingId] = useState(null) // cảm xúc đang chờ Supabase bật lại

  const moods = lists?.moods.filter((mood) => !mood.is_hidden)
  const hiddenMoods = lists?.moods.filter((mood) => mood.is_hidden) ?? []
  const activeCount = moods?.length ?? 0
  const isFull = activeCount >= MAX_ACTIVE_MOODS

  function openForm(mood) {
    if (!mood && isFull) {
      setMessage(`Đã đủ tối đa ${MAX_ACTIVE_MOODS} cảm xúc đang dùng. Hãy ẩn bớt một cảm xúc trước.`)
      return
    }
    setForm({ mood, key: form.key + 1 })
    setShowForm(true)
    setMessage('')
  }

  function closeForm() {
    setForm({ mood: null, key: form.key + 1 })
    setShowForm(false)
  }

  function handleSaved() {
    if (fromEntry) {
      navigate(-1)
      return
    }
    closeForm()
    reload()
  }

  function askToHide(mood) {
    if (moods.length === 1) {
      setMessage('Phải còn ít nhất một cảm xúc.')
      return
    }
    setMessage('')
    setHiding(mood)
  }

  async function handleHide() {
    const hideError = await setMoodHidden(hiding.id, true)
    if (hideError) return hideError
    if (form.mood?.id === hiding.id) closeForm()
    setHiding(null)
    reload()
  }

  async function handleShow(mood) {
    setShowError('')
    setMessage('')
    setShowingId(mood.id)
    const newError = await setMoodHidden(mood.id, false)
    if (newError) setShowError(newError)
    else await reload()
    setShowingId(null)
  }

  return (
    <main className="md:pt-7.5 md:pr-4 md:pb-4 md:pl-[calc(272px+var(--safe-left))]">
      <div className={showForm ? 'hidden md:block' : 'px-4.5 pt-[calc(24px+env(safe-area-inset-top))] md:p-0'}>
        <header className="flex flex-col gap-4 md:px-1">
          <IconButton
            label="Quay lại"
            onClick={() => goBack(navigate, '/')}
            className={`bg-card ${fromEntry ? '' : 'md:hidden'}`}
          >
            <Icon name="back" />
          </IconButton>
          <div>
            <h1 className="text-[28px] leading-[1.3] font-semibold">Cảm xúc của tôi</h1>
            <p className="text-ink-soft">Mỗi cảm xúc là một loài hoa. Tên, hoa, màu và khuôn mặt là do bạn chọn.</p>
          </div>
        </header>
      </div>

      <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-start">
        <section
          className={`mx-4.5 mb-8 rounded-[28px] bg-card px-5 py-5 md:mx-0 md:mb-0 md:block lg:w-82 lg:shrink-0 ${
            showForm ? 'hidden' : ''
          }`}
        >
          <div className="mb-2 flex items-center gap-2">
            <h2 className="text-[17px] font-semibold">Đang dùng</h2>
            {moods && (
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${
                  isFull ? 'bg-brand text-on-brand' : 'bg-selected text-ink-soft'
                }`}
              >
                {activeCount}/{MAX_ACTIVE_MOODS}
              </span>
            )}
            {moods && !isFull && (
              <button
                type="button"
                title="Thêm cảm xúc"
                aria-label="Thêm cảm xúc"
                onClick={() => openForm(null)}
                className="press-plain ml-auto flex size-10 shrink-0 items-center justify-center rounded-full border-[1.5px] border-dashed border-ink-soft text-ink"
              >
                <Icon name="plus" size={17} />
              </button>
            )}
          </div>
          {error && <LoadError message={error} onRetry={reload} />}
          {!lists && !error && (
            <div className="py-6">
              <GardenLoader compact message="Đang tải danh sách cảm xúc…" />
            </div>
          )}
          <ul>
            {moods?.map((mood) => (
              <li key={mood.id} className="flex min-h-15 items-center gap-3">
                <FlowerIcon {...mood} size={46} />
                <span className="min-w-0 flex-1 font-semibold wrap-anywhere">{mood.name}</span>
                <ActionTag variant="edit" compact label={`Sửa ${mood.name}`} onClick={() => openForm(mood)} />
                <IconButton label={`Ẩn ${mood.name}`} onClick={() => askToHide(mood)}>
                  <Icon name="eyeOff" />
                </IconButton>
              </li>
            ))}
          </ul>
          {isFull && (
            <p className="mt-2.5 rounded-2xl bg-selected px-3.5 py-2.5 text-xs leading-relaxed font-medium text-ink-soft">
              Đã đủ tối đa {MAX_ACTIVE_MOODS} cảm xúc đang dùng. Ẩn bớt một cảm xúc nếu muốn thêm mới.
            </p>
          )}
          <ErrorText>{message}</ErrorText>
          <p className="mt-3 text-sm text-ink-soft">
            Ẩn một cảm xúc sẽ bỏ nó khỏi danh sách chọn. Bài cũ vẫn giữ nguyên hoa.
          </p>
          {!isFull && (
            <Button kind="main" onClick={() => openForm(null)} className="mt-4 w-full md:hidden">
              <Icon name="plus" size={18} strokeWidth={2.2} />
              Thêm cảm xúc
            </Button>
          )}

          {hiddenMoods.length > 0 && (
            <div className="mt-4 border-t border-line pt-4">
              <h2 className="text-[17px] font-semibold">Đã ẩn</h2>
              <ul>
                {hiddenMoods.map((mood) => (
                  <li key={mood.id} className="flex min-h-15 items-center gap-3">
                    <span className="shrink-0 opacity-55">
                      <FlowerIcon {...mood} size={46} />
                    </span>
                    <span className="min-w-0 flex-1 font-semibold text-ink-soft wrap-anywhere">{mood.name}</span>
                    <Button
                      aria-label={`Dùng lại ${mood.name}`}
                      onClick={() => handleShow(mood)}
                      disabled={showingId !== null}
                      className="min-h-11 shrink-0 px-4.5"
                    >
                      Dùng lại
                    </Button>
                  </li>
                ))}
              </ul>
              <ErrorText>{showError}</ErrorText>
            </div>
          )}
        </section>

        <div className={`-mt-4 md:mt-0 md:block lg:min-w-0 lg:flex-1 ${showForm ? '' : 'hidden'}`}>
          {isFull && !form.mood ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center gap-2 rounded-[28px] bg-card p-8 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-brand text-sm font-bold tabular-nums text-on-brand">
                {activeCount}/{MAX_ACTIVE_MOODS}
              </span>
              <h2 className="mt-1 text-lg font-bold">Đã đủ tối đa {MAX_ACTIVE_MOODS} cảm xúc đang dùng</h2>
              <p className="max-w-sm text-sm leading-relaxed text-ink-soft">
                Bạn vẫn có thể bấm nút <strong>Sửa</strong> ở từng cảm xúc bên cạnh, hoặc <strong>Ẩn</strong> bớt một cảm xúc nếu muốn tạo cảm xúc mới.
              </p>
            </div>
          ) : (
            <MoodForm
              key={form.key}
              mood={form.mood}
              onSaved={handleSaved}
              onCancel={closeForm}
              onBack={fromEntry ? () => goBack(navigate, '/') : closeForm}
            />
          )}
        </div>
      </div>

      {hiding && (
        <ConfirmDialog
          title={`Ẩn cảm xúc “${hiding.name}”?`}
          confirmLabel="Ẩn"
          onConfirm={handleHide}
          onClose={() => setHiding(null)}
        >
          Cảm xúc này không còn trong danh sách chọn. Hoa của những ngày đã viết vẫn giữ nguyên.
        </ConfirmDialog>
      )}
    </main>
  )
}
