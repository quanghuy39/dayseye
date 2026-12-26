// Hình vẽ SVG 6 con vật và 6 phụ kiện dưới ao, lấy từ bản thử docs/mau-giao-dien/giai-doan-9/hat-giong-cua-hang.html.
// Các con vật quay mặt sang phải, tâm (0, 0).

const EYE = (x, y, r = 2.6) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#23211d"/><circle cx="${x + 0.9}" cy="${y - 0.9}" r="${r * 0.32}" fill="#fff"/>`

const LOTUS = (k, f = '#f3b8c6', g = '#f9d5de') =>
  `<g transform="scale(${k})"><path d="M0 0C-22 2 -34 -8 -36 -18C-24 -20 -10 -14 0 0zM0 0C22 2 34 -8 36 -18C24 -20 10 -14 0 0z" fill="${f}"/><path d="M0 0C-18 -6 -26 -20 -22 -32C-10 -28 0 -16 0 0zM0 0C18 -6 26 -20 22 -32C10 -28 0 -16 0 0z" fill="${g}"/><path d="M0 0C-11 -12 -10 -30 0 -40C10 -30 11 -12 0 0z" fill="#fdeaf0"/><circle cy="-7" r="4" fill="#fdbb2e"/></g>`

const PAD = (k, f = '#6b9a3a') =>
  `<g transform="scale(${k})"><path d="M0 0L30 -5A31 11 0 1 0 30 4z" fill="${f}"/><path d="M-22 0H0M-10 -7L0 0L-10 7" stroke="#fffdf6" stroke-opacity=".28" stroke-width="1.6" fill="none"/></g>`

export function pondBushSvg(isNight) {
  const dark = isNight ? '#2f5246' : '#4f7d2c'
  const light = isNight ? '#3d6654' : '#6b9a3a'
  const bloom = (x, y, k, f) =>
    `<g transform="translate(${x} ${y}) scale(${k})"><g fill="${f}">${[0, 72, 144, 216, 288]
      .map((a) => `<circle cy="-6" r="5.4" transform="rotate(${a})"/>`)
      .join('')}</g><circle r="3.6" fill="#fff6dd"/></g>`
  return `<path d="M-46 0C-58 -18 -44 -36 -28 -34C-24 -52 2 -56 10 -42C26 -52 48 -40 44 -24C58 -16 52 0 44 0z" fill="${dark}"/><path d="M-36 0C-40 -14 -26 -24 -14 -18C-6 -30 14 -28 18 -16C30 -20 38 -8 34 0z" fill="${light}"/>${bloom(-28, -24, 1, '#f3b8c6')}${bloom(-4, -40, 1.05, '#fdbb2e')}${bloom(26, -34, 1, '#c6b5f5')}${bloom(4, -14, 0.95, '#f0957f')}${bloom(34, -12, 0.85, '#fffdf6')}`
}

export function getPondItemSvg(kind, isNight = false) {
  switch (kind) {
    case 'goldfish':
      return `<g class="pond-tail"><path d="M-18 0C-32 -20 -48 -18 -44 -3Q-42 0 -44 4C-48 19 -32 20 -18 0z" fill="#f58a1f"/></g><path d="M-8 -14Q4 -30 14 -13z" fill="#f58a1f"/><ellipse rx="25" ry="17" fill="#ffa63d"/><path d="M-20 7Q2 24 23 6Q8 12 -20 7z" fill="#ffe3b0"/><path d="M-4 3Q-14 14 -4 16Q4 12 4 4z" fill="#f58a1f"/>${EYE(13, -4)}<circle cx="9" cy="4" r="3" fill="#f0957f"/><path d="M17 4q3 2 5 -1" stroke="#23211d" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    case 'koi':
      return `<g class="pond-tail"><path d="M-30 0C-42 -16 -56 -16 -52 -4Q-50 0 -52 4C-56 16 -42 16 -30 0z" fill="#fff1e6"/></g><path d="M-12 -12Q0 -24 14 -11z" fill="#f0d9c8"/><path d="M-34 0C-20 -18 24 -18 36 -1C24 17 -20 16 -34 0z" fill="#fffaf2"/><path d="M8 -13C20 -13 32 -8 35 -2C26 -2 16 -1 10 -5zM-16 -10C-8 -14 0 -14 2 -12C2 -4 -8 2 -14 -2zM-28 -3C-24 -6 -20 -5 -20 0C-22 4 -26 3 -28 -3z" fill="#e8603c"/><path d="M0 6Q-8 17 2 18Q8 14 8 7z" fill="#f0d9c8"/>${EYE(23, -3, 2.4)}<path d="M35 2q7 1 8 6M33 4q4 4 3 9" stroke="#e8603c" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    case 'tadpole':
      return `<g class="pond-tail"><path d="M-8 0Q-24 -11 -40 0Q-24 11 -8 0z" fill="#7f9d63"/></g><ellipse rx="16" ry="14" fill="#5d7f4a"/><path d="M-9 7Q3 15 13 6Q3 10 -9 7z" fill="#a9c48a"/>${EYE(6, -3)}${EYE(13, -3, 2)}<path d="M6 4q3 2.5 6 0" stroke="#23211d" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    case 'duck':
      return `<path d="M-34 -10L-42 -22Q-22 -20 -10 -14Q14 -12 20 -8Q24 8 6 11H-16Q-32 8 -34 -10z" fill="#ffd24d"/><path d="M-20 -8Q-2 -16 6 -4Q-2 8 -16 4z" fill="#f5b52a"/><circle cx="18" cy="-24" r="15" fill="#ffd24d"/><path d="M30 -25Q42 -24 43 -20Q36 -15 29 -18z" fill="#f58a1f"/><path d="M14 -38Q16 -46 22 -44Q19 -41 20 -38z" fill="#ffd24d"/>${EYE(22, -27, 2.4)}<circle cx="18" cy="-19" r="3" fill="#f0957f"/>`
    case 'crab':
      return `<g stroke="#c9523a" stroke-width="4" stroke-linecap="round" fill="none"><path d="M-14 6L-26 14M-10 9L-18 19M14 6L26 14M10 9L18 19M-18 -4L-29 -13M18 -4L29 -13M-6 -9V-19M6 -9V-19"/></g><path d="M-29 -11C-42 -12 -42 -28 -31 -29L-30 -20L-23 -25C-19 -17 -22 -12 -29 -11zM29 -11C42 -12 42 -28 31 -29L30 -20L23 -25C19 -17 22 -12 29 -11z" fill="#e8704f"/><ellipse rx="22" ry="14" fill="#e8704f"/><path d="M-14 -7Q0 -13 14 -7" stroke="#f5a38c" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-6" cy="-20" r="4.5" fill="#fff"/><circle cx="6" cy="-20" r="4.5" fill="#fff"/><circle cx="-5" cy="-20" r="2.2" fill="#23211d"/><circle cx="7" cy="-20" r="2.2" fill="#23211d"/><path d="M-4 2q4 4 8 0" stroke="#23211d" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
    case 'turtle':
      return `<g class="limb"><path d="M-20 8Q-34 10 -36 20Q-24 22 -12 10zM14 8Q24 14 24 24Q12 24 4 10z" fill="#8bb861"/><path d="M22 0Q34 -16 44 -10Q52 -2 44 6Q34 10 22 6z" fill="#8bb861"/>${EYE(41, -4, 2.2)}<path d="M42 3q3 0 4 -2" stroke="#23211d" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M-28 4L-37 8L-28 9z" fill="#8bb861"/></g><path d="M-30 8Q-30 -24 0 -25Q30 -24 30 8Q0 15 -30 8z" fill="#4f7d3f"/><path d="M-9 -19L9 -19L15 -6L0 4L-15 -6z" fill="#76a453"/><path d="M-15 -6L-25 -9M15 -6L25 -9M0 4V11" stroke="#76a453" stroke-width="3"/><path d="M-30 8Q0 15 30 8Q30 13 24 13Q0 18 -24 13Q-30 13 -30 8z" fill="#d9c587"/>`
    case 'weed':
      return `<g class="sway">${[[-14, 58, '#4f9a62'], [0, 84, '#3f8655'], [14, 66, '#62ad70']]
        .map(
          ([x, h, f]) =>
            `<path d="M${x} 0C${x - 12} ${-h * 0.3} ${x + 12} ${-h * 0.6} ${x} ${-h}C${x + 16} ${-h * 0.6} ${x - 2} ${-h * 0.3} ${x + 7} 0z" fill="${f}"/>`,
        )
        .join('')}</g>`
    case 'pebble':
      return `<ellipse cx="-20" cy="-7" rx="15" ry="9" fill="#f3b8c6"/><ellipse cx="4" cy="-9" rx="13" ry="11" fill="#c6b5f5"/><ellipse cx="24" cy="-6" rx="12" ry="8" fill="#fdd27a"/><ellipse cx="-4" cy="-3" rx="10" ry="6" fill="#9fdccf"/>`
    case 'castle':
      return `<path d="M-34 0V-52H-26V-60H-18V-52H-12V-40H12V-52H18V-60H26V-52H34V0z" fill="#d9c9e8"/><path d="M-36 -58L-22 -86L-8 -58zM8 -58L22 -86L36 -58z" fill="#a98fd0"/><path d="M-10 0V-18Q0 -30 10 -18V0z" fill="#6b5590"/><circle cx="-22" cy="-38" r="5" fill="#6b5590"/><circle cx="22" cy="-38" r="5" fill="#6b5590"/><path d="M-22 -86V-96L-12 -92L-22 -88" fill="#f0957f" stroke="#74443a" stroke-width="1.5"/>`
    case 'chest':
      return `<path d="M-28 0V-22H28V0z" fill="#9c6a3f"/><path d="M-30 -24Q-26 -48 0 -48Q26 -48 30 -24L24 -20Q0 -30 -24 -20z" fill="#b8804c"/><path d="M-22 -22Q0 -36 22 -22z" fill="#fdd24d"/><circle cx="-8" cy="-26" r="4" fill="#ffe99a"/><circle cx="6" cy="-27" r="4" fill="#ffe99a"/><rect x="-5" y="-18" width="10" height="11" rx="2" fill="#fdbb2e"/>`
    case 'glow':
      return `<circle cy="-22" r="42" fill="#ffe08a" opacity="${isNight ? 0.42 : 0.18}"/><path d="M0 0V-10" stroke="#74443a" stroke-width="5"/><g transform="translate(0 -8)">${LOTUS(0.85, '#f5c46a', '#ffdf94')}</g>`
    case 'lily':
      return `${PAD(1.15)}<g transform="translate(-6 -3)">${LOTUS(0.62)}</g>`
    default:
      return ''
  }
}

export default function PondItemArt({ kind, isAnimal = false, isNight = false, className = '' }) {
  const viewBox = isAnimal ? '-50 -38 100 70' : '-50 -88 100 92'
  return (
    <svg
      viewBox={viewBox}
      className={`overflow-visible ${className}`}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: getPondItemSvg(kind, isNight) }}
    />
  )
}
