// Trang viết thư: mở nháp thư (mỗi người chỉ có một) rồi giao cho LetterForm.
import GardenLoader from '../components/GardenLoader.jsx'
import LetterForm from '../components/LetterForm.jsx'
import LetterScene from '../components/LetterScene.jsx'
import LoadError from '../components/LoadError.jsx'
import { EMPTY_DRAFT } from '../lib/draftSaver.js'
import { useOpenDraft } from '../lib/useDraftSaver.js'

export default function WriteLetterPage() {
  const { page, reopen } = useOpenDraft({ kind: 'letter' }, EMPTY_DRAFT)

  return (
    <main className="flex min-h-dvh flex-col px-4.5 pt-[calc(24px+env(safe-area-inset-top))] pb-[calc(24px+env(safe-area-inset-bottom))] md:pt-7.5 md:pr-8 md:pb-7 md:pl-[calc(272px+var(--safe-left))]">
      <LetterScene />
      {page.kind === 'loading' && (
        <div className="py-10">
          <GardenLoader variant="card" message="Đang mở giấy viết thư…" />
        </div>
      )}
      {page.kind === 'error' && <LoadError message={page.message} onRetry={reopen} inCard />}
      {page.kind === 'ready' && <LetterForm key={page.key} start={page.start} onReopen={reopen} />}
    </main>
  )
}
