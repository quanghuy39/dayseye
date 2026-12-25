// Bong bóng vàng cạnh hòm thư: các thư đã đến ngày mở, mỗi thư một nút "Mở thư".
import { formatFullDay, toDay } from '../lib/dates.js'
import { LinkButton } from './Button.jsx'
import SpeechBubble from './SpeechBubble.jsx'

export default function DueLetters({ letters, today, className }) {
  const isOne = letters.length === 1

  return (
    <SpeechBubble className={className}>
      <h2 className="text-[13px] font-semibold">
        {isOne ? 'Bạn có một lá thư đã đến ngày mở' : `Bạn có ${letters.length} lá thư đã đến ngày mở`}
      </h2>
      <ul>
        {letters.map((letter) => (
          <li
            key={letter.id}
            className={
              isOne
                ? 'mt-1'
                : 'mt-3 border-t border-on-brand/20 pt-3 lg:flex lg:items-center lg:justify-between lg:gap-5'
            }
          >
            <div className="min-w-0">
              <h3
                className={`font-bold wrap-anywhere ${
                  isOne && letter.title.length <= 70
                    ? 'text-[21px] leading-[1.3] md:text-[25px]'
                    : 'text-lg leading-[1.35]'
                }`}
              >
                {letter.title}
              </h3>
              <p className="mt-0.5 text-sm">
                Bạn viết ngày {formatFullDay(toDay(new Date(letter.created_at)))}, hẹn mở{' '}
                {letter.open_date === today ? 'hôm nay' : `ngày ${formatFullDay(letter.open_date)}`}
              </p>
            </div>
            <LinkButton
              to={`/thu/${letter.id}`}
              kind="dark"
              className="mt-3 shrink-0 whitespace-nowrap focus-visible:outline-dark"
              aria-label={`Mở thư ${letter.title}`}
            >
              Mở thư
            </LinkButton>
          </li>
        ))}
      </ul>
    </SpeechBubble>
  )
}
