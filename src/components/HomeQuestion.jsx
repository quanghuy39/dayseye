// Phần câu hỏi hôm nay ở trang chủ, kèm nút mở thư đã đến ngày.
// isNew: chưa viết gì bao giờ thì hiện lời chào mừng, câu hỏi mở bằng nút.
import { useEffect, useState } from 'react'
import { useAuth } from '../lib/AuthContext.jsx'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { useDueLetters } from '../lib/DueLettersContext.jsx'
import { readCache, writeCache } from '../lib/pageCache.js'
import { getAnswers, getQuestions } from '../lib/questions.js'
import Button, { LinkButton } from './Button.jsx'
import Icon from './Icon.jsx'

const LONG_QUESTION = 80 // câu dài hơn số ký tự này thì dùng chữ nhỏ hơn, để khu vườn không bị đẩy xuống xa
const QUESTION_CACHE_KEY = 'home-question'

export default function HomeQuestion({ today, isNight, isNew, milestoneBar = null }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const { dueIds } = useDueLetters()
  const [data, setData] = useState(() => readCache(userId, QUESTION_CACHE_KEY)) // { day, question, isAnswered }
  const [error, setError] = useState('')
  const [loadCount, setLoadCount] = useState(0)

  useEffect(() => {
    let ignore = false
    setError('')
    Promise.all([getQuestions([today]), getAnswers([today])]).then(
      ([questions, answers]) => {
        if (ignore) return
        const next = { day: today, question: questions[today], isAnswered: today in answers }
        writeCache(userId, QUESTION_CACHE_KEY, next)
        setData(next)
      },
      (loadError) => {
        if (!ignore) setError(getDbErrorMessage(loadError))
      },
    )
    return () => {
      ignore = true
    }
  }, [today, loadCount, userId])

  const question = data?.day === today ? data.question : null // sang ngày mới thì không hiện câu cũ
  const isLong = question?.text.length > LONG_QUESTION
  const mainKind = isNight ? 'main' : 'dark'

  const letterButton = dueIds.length > 0 && (
    <LinkButton to={dueIds.length === 1 ? `/thu/${dueIds[0]}` : '/thu'} data-guide="due-letter" className="px-4.5">
      <Icon name="letter" />
      <span>
        {dueIds.length} thư<span className="hidden md:inline"> đến ngày mở</span>
      </span>
    </LinkButton>
  )

  if (isNew) {
    return (
      <Frame label="Chào mừng bạn" hideLabel={false}>
        <p className={`${TITLE_CLASS} text-[28px] leading-[1.24] text-(--home-question) md:text-[42px] md:leading-[1.18]`}>
          Khu vườn của bạn đang chờ hạt giống đầu tiên
        </p>
        <p className="mt-2 text-[15px] md:text-[17px] md:leading-[1.6]">
          Chỉ cần vài dòng về hôm nay, hoặc trả lời câu hỏi của ngày, là mầm cây số {Number(today.slice(8))} sẽ lớn lên.
        </p>
        <Buttons>
          <LinkButton to="/nhat-ky/viet" kind={mainKind}>
            Viết bài đầu tiên
          </LinkButton>
          <LinkButton to="/cau-hoi">Trả lời câu hỏi</LinkButton>
          {letterButton}
          {milestoneBar}
        </Buttons>
      </Frame>
    )
  }

  return (
    <Frame label="Câu hỏi hôm nay" hideLabel>
      {question && (
        <p
          className={`${TITLE_CLASS} text-(--home-question) ${
            isLong ? 'text-[22px] leading-[1.28] md:text-[34px] md:leading-[1.22]' : 'text-[28px] leading-[1.24] md:text-[42px] md:leading-[1.18]'
          }`}
        >
          {question.text}
        </p>
      )}
      {!question && !error && <p className="mt-2">Đang tải…</p>}
      {error && !question && (
        <div role="alert" className="mt-2 flex flex-col items-start gap-3">
          <p>{error}</p>
          <Button onClick={() => setLoadCount(loadCount + 1)}>Thử lại</Button>
        </div>
      )}

      <Buttons>
        {question && (
          <LinkButton to="/cau-hoi" kind={mainKind}>
            {data.isAnswered ? 'Xem câu trả lời' : 'Trả lời'}
          </LinkButton>
        )}
        {letterButton}
        {milestoneBar}
      </Buttons>
    </Frame>
  )
}

const TITLE_CLASS = 'mt-1 font-bold md:mt-2 md:tracking-[-0.01em] md:text-balance'

function Frame({ label, hideLabel, children }) {
  return (
    <section data-guide="ask" className="mt-3.5 md:mt-5 md:max-w-140 lg:mr-92 lg:max-w-none xl:mr-102">
      <h2 className={hideLabel ? 'sr-only' : 'text-[13px] font-semibold md:text-[15px]'}>{label}</h2>
      {children}
    </section>
  )
}

// Trên điện thoại, mặt trời nằm bên phải hàng nút (xem GardenScene), nên khối này chừa sẵn chỗ cho nó.
function Buttons({ children }) {
  return (
    <div className="mt-3.5 flex min-h-34 flex-wrap content-start gap-2 pr-34 md:mt-4 md:min-h-0 md:gap-3 md:pr-0">
      {children}
    </div>
  )
}
