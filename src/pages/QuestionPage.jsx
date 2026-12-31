// Trang câu hỏi mỗi ngày: 4 ngày gần nhất, ô trả lời, nháp quá hạn và các câu đã trả lời.
// Ngày đang chọn nằm trên địa chỉ trang (?ngay=2026-12-25). Nhờ vậy đang gõ mà qua 00:00 thì câu hỏi
// và chữ vẫn thuộc ngày cũ, không tự nhảy sang ngày mới.
import { useCallback, useEffect, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import AnsweredList from '../components/AnsweredList.jsx'
import AskingFlower from '../components/AskingFlower.jsx'
import { IconButton } from '../components/Button.jsx'
import ExpiredDraft from '../components/ExpiredDraft.jsx'
import { FlowerIcon } from '../components/Flower.jsx'
import GardenLoader from '../components/GardenLoader.jsx'
import { GazetteScrollButton } from '../components/GazetteArt.jsx'
import Icon from '../components/Icon.jsx'
import { LeafDialog } from '../components/BloomDialogs.jsx'
import LoadError from '../components/LoadError.jsx'
import QuestionDays from '../components/QuestionDays.jsx'
import QuestionScene from '../components/QuestionScene.jsx'
import SpeechBubble from '../components/SpeechBubble.jsx'
import TextForm from '../components/TextForm.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { formatShortDay, getAnswerDays, isAllowedDay, toDay } from '../lib/dates.js'
import { useGuide } from '../lib/GuideContext.jsx'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { mergeAnswerDrafts } from '../lib/expiredDrafts.js'
import { goBack } from '../lib/goBack.js'
import { getAnswerRecords, getQuestions, hasDoneEntry, saveAnswer } from '../lib/questions.js'
import { collectSeeds, formatBackfillNotice, summarizeSeedReward } from '../lib/seeds.js'
import { useMemoriesBadge } from '../lib/MemoriesBadgeContext.jsx'
import { useScenery } from '../lib/SceneryContext.jsx'
import { useSeeds } from '../lib/SeedsContext.jsx'
import { getAnswerDrafts } from '../lib/textDrafts.js'
import { saveAllDrafts } from '../lib/useDraftSaver.js'
import { useNow } from '../lib/useNow.js'

export default function QuestionPage() {
  const today = toDay(useNow())
  const [params] = useSearchParams()
  const day = params.get('ngay') ?? ''

  if (!isAllowedDay(day, today)) return <Navigate to={`/cau-hoi?ngay=${today}`} replace />
  return <QuestionOfDay day={day} today={today} />
}

function QuestionOfDay({ day, today }) {
  const { user } = useAuth()
  const guide = useGuide()
  const { setSeeds } = useSeeds() ?? {}
  const { checkSceneryUnlock } = useScenery() ?? {}
  const { refresh: refreshMemories } = useMemoriesBadge()
  const navigate = useNavigate()
  // questions và answers xếp theo ngày: { '2026-12-25': ... }. drafts là mọi nháp câu trả lời.
  const [data, setData] = useState({ questions: {}, answers: {}, answerRecords: {}, drafts: [] })
  const [error, setError] = useState('')
  const [loadCount, setLoadCount] = useState(0)
  const [savedCount, setSavedCount] = useState(0) // tăng lên thì danh sách "Đã trả lời" tải lại
  const [leaf, setLeaf] = useState(null) // { day, answeredAt }: hộp "vừa mọc cây lá"
  const [savedSeedNote, setSavedSeedNote] = useState('') // dòng báo "+3 hạt giống" khi ngày đó đã có bài nhật ký

  useEffect(() => {
    let ignore = false
    async function load() {
      setError('')
      try {
        await saveAllDrafts() // ngày vừa quá hạn: chữ đang gõ dở phải lên Supabase rồi mới đọc danh sách nháp
        const drafts = mergeAnswerDrafts(await getAnswerDrafts(), user.id)
        const days = [...new Set([...getAnswerDays(today), day, ...drafts.map((draft) => draft.day)])]
        const [questions, answerRecords] = await Promise.all([getQuestions(days), getAnswerRecords(days)])
        const answers = Object.fromEntries(Object.entries(answerRecords).map(([d, rec]) => [d, rec.content]))
        if (!ignore) setData({ questions, answers, answerRecords, drafts })
      } catch (loadError) {
        if (ignore) return
        setError(getDbErrorMessage(loadError))
        setData((old) => ({ ...old, drafts: mergeAnswerDrafts([], user.id) })) // mất mạng vẫn hiện chữ còn trên máy này
      }
    }
    load()
    return () => {
      ignore = true
    }
  }, [day, today, loadCount, user.id])

  const reload = useCallback(() => setLoadCount((count) => count + 1), [])
  const choose = (newDay) => {
    navigate(`/cau-hoi?ngay=${newDay}`, { replace: true })
    window.scrollTo(0, 0)
  }

  const answerDays = getAnswerDays(today)
  const hasMakeupDay = answerDays.some((d) => d !== today && data.answers[d] === undefined)
  const hasQuestion = Boolean(data.questions[day])
  const hasError = Boolean(error)
  const guideQuestion = guide?.evaluateQuestionGuide
  useEffect(() => {
    if (!guideQuestion || !hasQuestion || hasError) return
    let ignore = false
    import('../lib/supabase.js').then(({ supabase }) => {
      supabase.from('answers').select('id', { count: 'exact', head: true }).then(({ count, error: err }) => {
        if (ignore || err) return
        guideQuestion({ hasAnsweredAny: (count ?? 0) > 0, hasMakeupDay })
      })
    })
    return () => { ignore = true }
  }, [guideQuestion, hasQuestion, hasError, hasMakeupDay])

  const question = data.questions[day]
  const answerRecord = data.answerRecords[day]
  const saved = answerRecord ? answerRecord.content : undefined // undefined: chưa trả lời
  const isLockedAnswer = Boolean(answerRecord?.locked)
  const isCorruptedAnswer = Boolean(answerRecord?.corrupted)
  const canWrite = !isLockedAnswer && !isCorruptedAnswer && (saved !== undefined || day >= answerDays[0])

  const expired = data.drafts.filter((draft) => draft.day < answerDays[0] && data.answers[draft.day] === undefined)
  const expiredHere = expired.filter((draft) => draft.day === day)
  const expiredOthers = expired.filter((draft) => draft.day !== day)
  // Phần sửa dở của câu đã trả lời ở các ngày khác.
  const edits = data.drafts.filter(
    (draft) => draft.day !== day && data.answers[draft.day] !== undefined && data.answers[draft.day] !== draft.text,
  )

  async function handleSaved(content, { isNew, answeredAt }) {
    setData((old) => ({
      ...old,
      answers: { ...old.answers, [day]: content },
      answerRecords: { ...old.answerRecords, [day]: { content, locked: false, corrupted: false } },
    }))
    setSavedCount((count) => count + 1)
    setSavedSeedNote('')
    if (!isNew) return
    // Ngày đã có bài nhật ký thì đã có cây hoặc hoa. Không kiểm tra được thì thôi, ô viết đã báo "Đã lưu".
    const hasEntry = await hasDoneEntry(day).catch(() => true)
    if (!hasEntry) {
      setLeaf({ day, answeredAt })
      return
    }
    // Không có hộp nhưng vẫn cộng hạt cho câu trả lời mới.
    try {
      const result = await collectSeeds(`answer:${day}:${answeredAt ?? ''}`)
      if (typeof result?.total === 'number') setSeeds?.(result.total)
      const summary = summarizeSeedReward(result, { day, reason: 'answer' })
      if (summary.amount > 0) setSavedSeedNote(`+${summary.amount} hạt giống`)
      else if (summary.backfillAmount > 0) setSavedSeedNote(formatBackfillNotice(summary.backfillAmount))
    } catch {
      // Lỗi hạt giống không cản việc lưu câu trả lời.
    }
    checkSceneryUnlock?.()
    refreshMemories?.()
  }

  const renderExpired = (draft) => (
    <ExpiredDraft key={draft.key} draft={draft} question={data.questions[draft.day]} onDone={reload} />
  )

  return (
    <main className="flex min-h-dvh flex-col gap-4 px-4.5 pt-[calc(24px+env(safe-area-inset-top))] pb-[calc(24px+env(safe-area-inset-bottom))] md:gap-5 md:pt-7.5 md:pr-8 md:pb-7 md:pl-[calc(272px+var(--safe-left))]">
      <QuestionScene />
      <header className="flex items-center gap-3.5">
        <IconButton label="Quay lại" onClick={() => goBack(navigate, '/')} className="bg-card md:hidden">
          <Icon name="back" />
        </IconButton>
        <div className="min-w-0">
          <h1 className="text-xl leading-[1.3] font-semibold md:text-[28px]">Câu hỏi mỗi ngày</h1>
          <p className="text-[13px] md:text-[15px]">Bỏ lỡ ngày nào thì trả lời bù trong vòng 3 ngày.</p>
        </div>
      </header>

      <QuestionDays days={answerDays} today={today} selected={day} answers={data.answers} onChoose={choose} />
      {error && <LoadError message={error} onRetry={reload} inCard />}

      {expiredOthers.length > 0 && (
        <section>
          <h2 className="mb-2 text-[17px] font-semibold">Nháp đã quá hạn trả lời</h2>
          <div className="flex flex-col gap-2.5">{expiredOthers.map(renderExpired)}</div>
        </section>
      )}
      {edits.length > 0 && (
        <p className="rounded-[20px] bg-card px-5 py-1.5 text-sm">
          Còn phần sửa chưa lưu:{' '}
          {edits.map((draft) => (
            <button
              key={draft.key}
              type="button"
              onClick={() => choose(draft.day)}
              className="mr-3 min-h-11 font-semibold underline"
            >
              ngày {formatShortDay(draft.day)}
            </button>
          ))}
        </p>
      )}

      {/* Lưới 2 cột từ lg: trái là Câu hỏi + Ô trả lời + (lướt xuống) Đã trả lời; phải là Bông hoa trong chậu gốm + Báo vườn. */}
      <div className="grid flex-1 grid-cols-1 items-start gap-4 md:gap-5 lg:grid-cols-[minmax(0,1fr)_18.125rem] xl:grid-cols-[minmax(0,1fr)_20rem]">
        {/* Cao vừa màn hình, không kéo dài theo cột bên cạnh, để nút lưu luôn ở gần. */}
        <div className="flex min-w-0 flex-col gap-4 lg:col-start-1 lg:min-h-[calc(100dvh-234px)] md:gap-5">
          {!question && !error && (
            <GardenLoader variant="card" compact message="Đang lấy câu hỏi hôm nay…" />
          )}
          {question && (
            <>
              {/* Bông hoa: điện thoại ở góc bong bóng, iPad dọc ở cạnh bong bóng, từ 1024px ở cột phải. */}
              <div className="flex items-end gap-5">
                <SpeechBubble
                  className="mt-3 min-w-0 flex-1 md:mt-0"
                  tailClassName="bottom-10 lg:top-14 lg:bottom-auto"
                >
                  {/* Viền màu nền quanh hoa để hoa vàng tách khỏi bong bóng vàng. */}
                  <span className="absolute -top-6 -right-1.5 rounded-full bg-(--question-back) p-1 md:hidden">
                    <FlowerIcon flower="cuc" color="var(--color-brand)" face="cuoi" size={62} isAsking />
                  </span>
                  <h2 className="pr-16 text-[21px] leading-[1.32] font-bold text-balance md:pr-0 md:text-[25px] mb-2">
                    {question.text}
                  </h2>
                  <p>{question.follow_up}</p>
                </SpeechBubble>
                <AskingFlower className="-mb-6 hidden w-26 shrink-0 md:block lg:hidden" />
              </div>
              <section data-guide="q-box" className="relative flex flex-1 flex-col gap-3 rounded-[28px] bg-card px-4.5 py-4.5 md:rounded-[32px] md:px-7 md:pt-5.5 md:pb-6">
                {canWrite && (
                  <TextForm
                    key={day}
                    slot={{ kind: 'answer', question_date: day }}
                    saved={saved ?? ''}
                    save={(content, known, force) => saveAnswer(day, content, known, force)}
                    onSaved={handleSaved}
                    label="Câu trả lời của bạn"
                    placeholder="Viết câu trả lời của bạn ở đây…"
                    saveLabel="Lưu câu trả lời"
                    savedNote={savedSeedNote}
                  />
                )}
                {isLockedAnswer && (
                  <p className="text-ink-soft">Câu trả lời này đang khóa bằng chìa cũ.</p>
                )}
                {isCorruptedAnswer && (
                  <p className="text-ink-soft">Không mở khóa được câu trả lời này.</p>
                )}
                {!isLockedAnswer && !isCorruptedAnswer && !canWrite && (
                  <p>Câu này đã quá 3 ngày nên không trả lời bù được nữa.</p>
                )}
                {expiredHere.map(renderExpired)}
              </section>
            </>
          )}
        </div>

        {/* Cột phải trên desktop: Bông hoa cắm vào trong chậu gốm men kem + Báo vườn. */}
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <AskingFlower className="relative z-0 mx-auto -mb-5 hidden w-44 lg:block" />
          <div className="relative z-10">
            <GazetteScrollButton
              today={today}
              onOpen={() => navigate('/vuon-tam-tri', { state: { from: `/cau-hoi?ngay=${day}` } })}
            />
          </div>
        </div>

        {/* Đã trả lời: nằm dưới "Câu trả lời của bạn" để lướt xuống mới thấy. */}
        <div className="min-w-0 lg:col-start-1">
          <AnsweredList savedCount={savedCount} today={today} onEdit={choose} />
        </div>
      </div>

      {leaf && <LeafDialog {...leaf} onClose={() => setLeaf(null)} />}
    </main>
  )
}
