// Hình SVG của 8 cảnh vật mở bằng điều kiện (mục 2.20).
// Hình lấy từ bản thử docs/mau-giao-dien/giai-doan-10/khu-vuon-canh-vat.html.

export const SCENERY_VIEW_BOXES = {
  jar: '-32 -56 64 64',
  mailbox: '-30 -72 64 76',
  rainbow: '-68 -68 136 74',
  bench: '-44 -50 88 58',
  pinwheel: '-30 -78 60 82',
  basket: '-34 -56 68 64',
  lantern: '-12 -64 46 68',
  balloon: '-44 -64 88 116',
}

export default function SceneryArt({ kind, lit = false }) {
  if (kind === 'jar') {
    return (
      <>
        <ellipse cy="0" rx="26" ry="5" fill="#000" opacity=".12" />
        <path d="M-15 0C-30 -10 -30 -34 -19 -42H19C30 -34 30 -10 15 0z" fill="#c9774f" />
        <path d="M-24 -22Q0 -14 24 -22" fill="none" stroke="#e8a27c" strokeWidth="4" />
        <ellipse cy="-43" rx="22" ry="7" fill="#a85c3a" />
        <ellipse cy="-43" rx="17" ry="4.5" fill="#6cc3d6" />
        <path d="M-6 -44l12 -2a8 3 0 1 0 0 4z" fill="#6b9a3a" />
        <circle cx="-3" cy="-47" r="3.4" fill="#f3b8c6" />
      </>
    )
  }

  if (kind === 'mailbox') {
    return (
      <>
        <rect x="-26" y="-68" width="56" height="72" fill="transparent" />
        <path d="M0 0V-34" stroke="#8a5a3e" strokeWidth="7" strokeLinecap="round" />
        <path d="M-24 -32V-46C-24 -60 -4 -60 -4 -46V-32z" fill="#c9503f" />
        <path d="M-14 -57H16C26 -57 28 -52 28 -45V-32H-4V-46C-4 -53 -8 -57 -14 -57z" fill="#e8705d" />
        <path d="M-24 -32V-46C-24 -60 -4 -60 -4 -46V-32z" fill="#d95c4a" />
        <path d="M-19 -42H-9" stroke="#fffdf6" strokeWidth="3" strokeLinecap="round" />
        <path d="M16 -48V-66H27V-59H19" fill="#fdbb2e" stroke="#fdbb2e" strokeWidth="2.5" strokeLinejoin="round" />
      </>
    )
  }

  if (kind === 'rainbow') {
    return (
      <>
        <path d="M-60 0A60 60 0 0 1 60 0" fill="none" stroke="#f0957f" strokeWidth="9" />
        <path d="M-51 0A51 51 0 0 1 51 0" fill="none" stroke="#fdbb2e" strokeWidth="9" />
        <path d="M-42 0A42 42 0 0 1 42 0" fill="none" stroke="#c9db6a" strokeWidth="9" />
        <path d="M-33 0A33 33 0 0 1 33 0" fill="none" stroke="#8fb6ea" strokeWidth="9" />
        <path d="M-24 0A24 24 0 0 1 24 0" fill="none" stroke="#c6b5f5" strokeWidth="9" />
      </>
    )
  }

  if (kind === 'bench') {
    return (
      <>
        <rect x="-42" y="-46" width="84" height="50" fill="transparent" />
        <ellipse cy="0" rx="42" ry="5" fill="#000" opacity=".12" />
        <path d="M-32 0V-34M32 0V-34" stroke="#74443a" strokeWidth="6" strokeLinecap="round" />
        <path d="M-38 -19H38" stroke="#d6a15f" strokeWidth="8" strokeLinecap="round" />
        <path d="M-36 -32H36M-36 -42H36" stroke="#c98f4e" strokeWidth="6" strokeLinecap="round" />
        <path d="M-26 0V-18M26 0V-18" stroke="#8a5a3e" strokeWidth="5" strokeLinecap="round" />
      </>
    )
  }

  if (kind === 'pinwheel') {
    return (
      <>
        <rect x="-26" y="-74" width="52" height="78" fill="transparent" />
        <path d="M0 0V-46" stroke="#8a5a3e" strokeWidth="4" strokeLinecap="round" />
        <g transform="translate(0 -48)">
          <g className="pw-spin">
            <path transform="rotate(0)" d="M0 0L0 -24Q17 -22 17 -8z" fill="#f0957f" />
            <path transform="rotate(90)" d="M0 0L0 -24Q17 -22 17 -8z" fill="#fdbb2e" />
            <path transform="rotate(180)" d="M0 0L0 -24Q17 -22 17 -8z" fill="#8fb6ea" />
            <path transform="rotate(270)" d="M0 0L0 -24Q17 -22 17 -8z" fill="#c6b5f5" />
          </g>
          <circle r="4" fill="#fffdf6" />
        </g>
      </>
    )
  }

  if (kind === 'basket') {
    return (
      <>
        <ellipse cy="0" rx="30" ry="5" fill="#000" opacity=".12" />
        <path d="M-20 -22C-20 -54 20 -54 20 -22" fill="none" stroke="#a8713f" strokeWidth="5" />
        <circle cx="-12" cy="-25" r="8" fill="#d9745d" />
        <ellipse cx="-15" cy="-28" rx="2" ry="3" fill="#fff" opacity=".5" />
        <circle cx="3" cy="-29" r="9" fill="#d9745d" />
        <ellipse cx="0" cy="-32" rx="2" ry="3" fill="#fff" opacity=".5" />
        <circle cx="15" cy="-24" r="8" fill="#d9745d" />
        <ellipse cx="12" cy="-27" rx="2" ry="3" fill="#fff" opacity=".5" />
        <path d="M-27 -22H27L20 0H-20z" fill="#d6a15f" />
        <path d="M-25 -14H25M-22 -7H22M-12 -22L-9 0M0 -22V0M12 -22L9 0" stroke="#a8713f" strokeWidth="2.5" />
        <path d="M-29 -22H29" stroke="#b9813f" strokeWidth="6" strokeLinecap="round" />
      </>
    )
  }

  if (kind === 'lantern') {
    return (
      <>
        {/* Vùng chạm rộng tối thiểu 32px ở mọi cỡ và cao hết cột để dễ bấm/kéo. */}
        <rect x="-10" y="-62" width="40" height="66" fill="transparent" />
        <path d="M0 0V-50Q0 -58 10 -58" fill="none" stroke="var(--lantern-pole, #4a352e)" strokeWidth="4.5" strokeLinecap="round" />
        {lit && <circle cx="11" cy="-41" r="30" fill="#ffe08a" opacity=".36" />}
        <path d="M11 -57V-51" stroke="var(--lantern-pole, #4a352e)" strokeWidth="2" />
        <path d="M2 -50H20L23 -34H-1z" fill={lit ? '#ffdf85' : '#fff1cf'} />
        <path d="M1 -51H21M-1 -33H23" stroke="var(--lantern-pole, #4a352e)" strokeWidth="3.5" strokeLinecap="round" />
      </>
    )
  }

  if (kind === 'balloon') {
    return (
      <>
        <path d="M-12 14L-8 32M12 14L8 32" stroke="#8a5a3e" strokeWidth="2" />
        <path d="M-10 32H10L8 45H-8z" fill="#c98f4e" />
        <path d="M0 -56C-34 -56 -44 -22 -14 16H14C44 -22 34 -56 0 -56z" fill="#f0957f" />
        <path d="M0 -56C-20 -50 -20 -12 -6 16H6C20 -12 20 -50 0 -56z" fill="#fff1cf" />
        <path d="M0 -56C-7 -46 -7 -8 -2 16H2C7 -8 7 -46 0 -56z" fill="#fdbb2e" />
      </>
    )
  }

  return null
}
