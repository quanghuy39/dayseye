// Phần câu hỏi hôm nay ở trang chủ, kèm nút mở thư đã đến ngày.
import { useEffect, useState } from 'react'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { useDueLetters } from '../lib/DueLettersContext.jsx'
import { getAnswers, getQuestions } from '../lib/questions.js'
import Button, { LinkButton } from './Button.jsx'
import Icon from './Icon.jsx'

const LONG_QUESTION = 80 // câu dài hơn số ký tự này thì dùng chữ nhỏ hơn, để không chạm mặt trời và đồi

export default function HomeQuestion({ today, isNight }) {
  const { dueIds } = useDueLetters()
  const [data, setData] = useState(null) // { day, question, isAnswered }
  const [error, setError] = useState('')
  const [loadCount, setLoadCount] = useState(0)

  useEffect(() => {
    let ignore = false
    setError('')
    Promise.all([getQuestions([today]), getAnswers([today])]).then(
      ([questions, answers]) => {
        if (!ignore) setData({ day: today, question: questions[today], isAnswered: today in answers })
      },
      (loadError) => {
        if (!ignore) setError(getDbErrorMessage(loadError))
      },
    )
    return () => {
      ignore = true
    }
  }, [today, loadCount])

  const question = data?.day === today ? data.question : null // sang ngày mới thì không hiện câu cũ
  const isLong = question?.text.length > LONG_QUESTION

  return (
    <section className="mt-5 md:mt-9 md:max-w-125 lg:mr-78 xl:max-w-150">
      <h2 className="text-[13px] font-semibold md:text-[15px]">Câu hỏi hôm nay</h2>
      {question && (
        <>
          <p
            className={`mt-1 leading-[1.3] font-bold md:mt-2 md:leading-[1.26] md:tracking-[-0.01em] md:text-balance ${
              isLong ? 'text-xl md:text-[26px]' : 'text-[23px] md:text-[32px]'
            }`}
          >
            {question.text}
          </p>
          <p className="mt-2 text-[15px] md:text-[17px] md:leading-[1.6]">{question.follow_up}</p>
        </>
      )}
      {!question && !error && <p className="mt-2">Đang tải…</p>}
      {error && !question && (
        <div role="alert" className="mt-2 flex flex-col items-start gap-3">
          <p>{error}</p>
          <Button onClick={() => setLoadCount(loadCount + 1)}>Thử lại</Button>
        </div>
      )}

      <div className="mt-3.5 flex flex-wrap gap-2 md:mt-4 md:gap-3">
        {question && (
          <LinkButton to="/cau-hoi" kind={isNight ? 'main' : 'dark'}>
            {data.isAnswered ? 'Xem câu trả lời' : 'Trả lời'}
          </LinkButton>
        )}
        {dueIds.length > 0 && (
          <LinkButton to={dueIds.length === 1 ? `/thu/${dueIds[0]}` : '/thu'} className="px-4.5">
            <Icon name="letter" />
            <span>
              {dueIds.length} thư<span className="hidden md:inline"> đến ngày mở</span>
            </span>
          </LinkButton>
        )}
      </div>
    </section>
  )
}
