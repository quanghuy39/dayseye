// Con tem trên phong bì: vẽ hoa theo cảm xúc (lúc viết hoặc lúc trả lời).
// Không có cảm xúc (hoặc thư cũ) thì vẽ cây lá. Nền tem chọn từ biến --stamp-* để hoa nổi rõ.
import Flower, { Leaf } from './Flower.jsx'

const STAMP_BG_BY_COLOR = {
  '#FDBB2E': 'var(--stamp-pink)',
  '#C6B5F5': 'var(--stamp-green)',
  '#F6EBCF': 'var(--stamp-blue)',
  '#8FB6EA': 'var(--stamp-yellow)',
  '#F0957F': 'var(--stamp-blue)',
  '#C9DB6A': 'var(--stamp-purple)',
  '#F3B8C6': 'var(--stamp-green)',
  '#7CC4B4': 'var(--stamp-yellow)',
  '#F59B42': 'var(--stamp-blue)',
  '#E06B68': 'var(--stamp-yellow)',
  '#E39ED4': 'var(--stamp-green)',
  '#A5C9F7': 'var(--stamp-yellow)',
  '#B5A08B': 'var(--stamp-green)',
  '#88B874': 'var(--stamp-pink)',
  '#9B95C9': 'var(--stamp-yellow)',
}

export function getStampBackground(mood) {
  if (!mood?.color) return 'var(--stamp-yellow)'
  return STAMP_BG_BY_COLOR[mood.color.toUpperCase()] ?? 'var(--stamp-blue)'
}

export function StampArt({ mood }) {
  const background = getStampBackground(mood)
  return (
    <>
      <rect width="46" height="56" rx="2" fill="var(--color-cream)" />
      <rect x="4" y="4" width="38" height="48" fill={background} />
      <g transform="translate(23 49) scale(.48)">
        {mood ? (
          <Flower flower={mood.flower} color={mood.color} face={mood.face} stem="var(--paint-stem)" />
        ) : (
          <Leaf stem="var(--paint-stem)" color="#5f8a35" />
        )}
      </g>
    </>
  )
}

export default function Stamp({ mood, className = '', bordered = false }) {
  return (
    <svg
      viewBox="0 0 46 56"
      aria-hidden="true"
      className={`${bordered ? 'rounded-[3px] ring-1 ring-line' : 'absolute'} ${className}`}
    >
      <StampArt mood={mood} />
    </svg>
  )
}
