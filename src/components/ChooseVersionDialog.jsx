// Hộp hỏi giữ bản nào khi cùng một chỗ có hai bản khác nhau. Cho xem vài dòng đầu của cả hai bản.
// mine và saved có dạng { title, content, mood_id? }. showMood = true cho thư và phản hồi.
import { useEffect, useState } from 'react'
import { getMoods } from '../lib/categoriesMoods.js'
import Button from './Button.jsx'
import Dialog from './Dialog.jsx'
import { Preview } from './WriteDialogs.jsx'

function formatMoodLabel(moodId, moods) {
  if (!moodId) return 'Chưa chọn cảm xúc'
  const found = moods?.find((m) => m.id === moodId)
  return found ? `Cảm xúc: ${found.name}` : ''
}

export default function ChooseVersionDialog({ title, mine, saved, showMood = false, onKeepMine, onUseSaved, onClose }) {
  const [moods, setMoods] = useState(null)

  useEffect(() => {
    if (!showMood) return undefined
    let ignore = false
    getMoods().then(
      (list) => {
        if (!ignore) setMoods(list)
      },
      () => {
        if (!ignore) setMoods([])
      },
    )
    return () => {
      ignore = true
    }
  }, [showMood])

  const mineMoodLabel = showMood ? formatMoodLabel(mine?.mood_id, moods) : ''
  const savedMoodLabel = showMood ? formatMoodLabel(saved?.mood_id, moods) : ''

  return (
    <Dialog title={title} onClose={onClose}>
      <p className="text-ink-soft">Có thể bạn vừa viết ở máy hoặc cửa sổ khác. Bản không được chọn sẽ mất hẳn.</p>
      <div>
        <h3 className="mb-1.5 text-sm font-semibold">Bản trên máy này</h3>
        <Preview title={mine.title} text={mine.content} moodLabel={mineMoodLabel} />
        <Button onClick={onKeepMine} className="mt-2.5 w-full">
          Dùng bản trên máy này
        </Button>
      </div>
      <div>
        <h3 className="mb-1.5 text-sm font-semibold">Bản đã lưu</h3>
        <Preview title={saved.title} text={saved.content} moodLabel={savedMoodLabel} />
        <Button onClick={onUseSaved} className="mt-2.5 w-full">
          Dùng bản đã lưu
        </Button>
      </div>
    </Dialog>
  )
}
