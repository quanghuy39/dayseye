// Thư đã mở: nội dung thư và ô phản hồi. Điện thoại và iPad dọc xếp trên dưới, từ 1024px xếp hai cột.
import { formatFullDay, toDay } from '../lib/dates.js'
import { saveReply } from '../lib/letters.js'
import TextForm from './TextForm.jsx'

export default function OpenedLetter({ letter, content, onReplySaved }) {
  const writtenDay = toDay(new Date(letter.created_at))
  const openedDay = toDay(new Date(letter.opened_at))

  return (
    <div className="relative mx-auto flex min-h-dvh max-w-300 flex-col gap-4 px-4.5 pt-[calc(82px+env(safe-area-inset-top))] pb-[calc(16px+env(safe-area-inset-bottom))] md:gap-5 md:px-10 md:pt-22 md:pb-10 lg:grid lg:grid-cols-[1.15fr_1fr] lg:px-15 lg:pb-[15dvh]">
      <article className="min-w-0 rounded-3xl bg-card px-5.5 py-5.5 md:px-11 md:py-10">
        <p className="text-[13px] text-date md:text-sm md:font-semibold">
          Viết {formatFullDay(writtenDay)}, mở {formatFullDay(openedDay)}
        </p>
        <h1 className="mt-1.5 mb-3 text-[22px] leading-[1.3] font-semibold text-balance wrap-anywhere md:mt-2 md:mb-5.5 md:text-[32px] md:leading-[1.25] md:font-bold">
          {letter.title}
        </h1>
        <p className="text-[17px] leading-[1.7] whitespace-pre-wrap wrap-anywhere md:text-lg md:leading-[1.8]">
          {content}
        </p>
      </article>
      <section className="flex min-w-0 flex-1 flex-col rounded-3xl bg-card px-4.5 py-4.5 md:px-8.5 md:pt-9 md:pb-7.5">
        <TextForm
          slot={{ kind: 'reply', letter_id: letter.id }}
          saved={letter.reply ?? ''}
          savedMoodId={letter.reply_mood_id ?? null}
          withMood
          save={(reply, known, force, moodId) => saveReply(letter.id, reply, known, force, moodId)}
          onSaved={onReplySaved}
          label="Trả lời lại mình của ngày ấy"
          saveLabel="Lưu phản hồi"
        />
      </section>
    </div>
  )
}
