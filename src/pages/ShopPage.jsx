// Trang Cửa hàng (/cua-hang) dạng sạp gỗ có mái hiên sọc (mục 2.19).
// Không có nút "Về khu vườn". Giữ nguyên cách mua, bán và xử lý mất mạng đang có.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import CharactersDialog from '../components/CharactersDialog.jsx'
import { FlowerHead } from '../components/Flower.jsx'
import Guest from '../components/Guest.jsx'
import LoadError from '../components/LoadError.jsx'
import SeedIcon from '../components/SeedIcon.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { getPurchasedGardenAnimals } from '../lib/characters.js'
import { toDay } from '../lib/dates.js'
import {
  ANIMAL_SHOP,
  getAnimalCounts,
  MAX_PER_ANIMAL_KIND,
  MAX_SHOWN_GARDEN_ANIMALS,
} from '../lib/gardenInventory.js'
import { POND_OPEN_DAYS } from '../lib/pondCatalog.js'
import { useSeeds } from '../lib/SeedsContext.jsx'
import { buyShopItem } from '../lib/shopActions.js'
import { useCharacters } from '../lib/useCharacters.js'
import { useGarden } from '../lib/useGarden.js'
import { useNow } from '../lib/useNow.js'

const NICHE_COLORS = {
  butterfly: '#f7cfd9',
  bee: '#c9ddf5',
  snail: '#ffe3a0',
  bird: '#dbe6ac',
  rabbit: '#dccff9',
}

const VIEW_BOXES = {
  butterfly: '-34 -56 68 76',
  bee: '-34 -56 68 76',
  snail: '-32 -46 64 50',
  bird: '-38 -54 74 58',
  rabbit: '-40 -74 78 78',
}

const WAYS = [
  ['+5', 'Bài đầu tiên trong ngày'],
  ['+3', 'Trả lời câu hỏi hôm nay'],
  ['+2', 'Viết bù trong 3 ngày'],
  ['+1', 'Trả lời bù'],
  ['+10', 'Con vật, cảnh vật mới'],
]

// Tạo hạt cố định trong hũ đựng hạt giống.
function seededRandom(seed) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const SEED_PILE = (() => {
  const rand = seededRandom(5)
  return Array.from({ length: 34 }, (_, i) => ({
    i,
    x: -34 + (i % 6) * 13.5 + rand() * 4,
    y: -8 - Math.floor(i / 6) * 13 - rand() * 5,
    rot: rand() * 180,
    fill: i % 3 ? '#c98a3c' : '#dba052',
  }))
})()

export default function ShopPage() {
  const { profile, saveProfile } = useAuth()
  const navigate = useNavigate()
  const now = useNow()
  const today = toDay(now)
  const { stats } = useGarden(today.slice(0, 7), today)
  const charactersState = useCharacters(stats?.longest)
  const { seeds, setSeeds, reloadSeeds } = useSeeds() ?? {}

  const pendingBuyIds = useRef({})
  const [busyKind, setBusyKind] = useState('')
  const [hopKind, setHopKind] = useState('')
  const [notice, setNotice] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [isMineOpen, setIsMineOpen] = useState(false)

  useEffect(() => {
    reloadSeeds?.()
  }, [reloadSeeds])

  const totalDays = stats?.writtenDays?.length ?? 0
  const hasPond = totalDays >= POND_OPEN_DAYS
  const stripeIndexes = useMemo(() => Array.from({ length: 15 }, (_, i) => i), [])

  async function handleBuy(item) {
    if (busyKind) return
    setErrorMsg('')
    setNotice('')
    setBusyKind(item.kind)

    const wantShown = charactersState.shownCount < MAX_SHOWN_GARDEN_ANIMALS

    const res = await buyShopItem({
      pendingIdsRef: pendingBuyIds,
      key: item.kind,
      kind: item.kind,
      isShown: wantShown,
      x: null,
      onRecover: async (id) => {
        const boughtList = await getPurchasedGardenAnimals()
        const found = boughtList.find((row) => row.id === id)
        if (!found) return null
        const seedRes = await reloadSeeds?.()
        return { ok: true, item: found, total: seedRes?.total }
      },
    })

    setBusyKind('')
    if (!res.ok) {
      setErrorMsg(res.error)
      return
    }

    if (typeof res.total === 'number') setSeeds?.(res.total)
    if (res.item) charactersState.addPurchasedAnimal(res.item)
    if (!res.alreadyBought && res.item) {
      setHopKind(item.kind)
      setTimeout(() => setHopKind((cur) => (cur === item.kind ? '' : cur)), 720)
      setNotice(
        res.item.is_shown
          ? `${item.label} mới đang chờ ở khu vườn.`
          : `Vườn đã đủ ${MAX_SHOWN_GARDEN_ANIMALS} con, ${item.label.toLowerCase()} mới nằm trong kho.`,
      )
    }
  }

  function renderPriceTag(item, locked, full) {
    const seedKnown = typeof seeds === 'number'
    const missing = seedKnown ? item.price - seeds : 0
    const disabled = !seedKnown || missing > 0 || Boolean(busyKind)

    if (locked) {
      return (
        <>
          <button
            type="button"
            disabled
            className="shop-price relative mt-3.5 flex min-h-11.5 min-w-25 items-center justify-center rounded-xl bg-[#cfc4ac] px-3 text-[13.5px] font-bold text-[#4d483f] shadow-[0_4px_0_rgb(0_0_0/0.2)]"
          >
            <span className="pointer-events-none absolute -top-4.25 left-1/2 h-4.5 w-0.5 -translate-x-1/2 bg-[#fff3d6]" aria-hidden="true" />
            Chuỗi {item.days} ngày
          </button>
          <b className="mt-2 text-base font-bold">???</b>
          <small className="text-[12.5px] text-[#ffe3b8]">Chưa mở khóa</small>
        </>
      )
    }

    if (full) {
      return (
        <>
          <button
            type="button"
            disabled
            className="shop-price relative mt-3.5 flex min-h-11.5 min-w-25 items-center justify-center rounded-xl bg-[#cfc4ac] px-3 text-[14px] font-bold text-[#4d483f] shadow-[0_4px_0_rgb(0_0_0/0.2)]"
          >
            <span className="pointer-events-none absolute -top-4.25 left-1/2 h-4.5 w-0.5 -translate-x-1/2 bg-[#fff3d6]" aria-hidden="true" />
            Đủ {MAX_PER_ANIMAL_KIND} con
          </button>
          <b className="mt-2 text-base font-bold">{item.label}</b>
        </>
      )
    }

    return (
      <>
        <button
          type="button"
          disabled={disabled}
          aria-label={`Mua ${item.label}, ${item.price} hạt`}
          onClick={() => handleBuy(item)}
          className="shop-price relative mt-3.5 flex min-h-11.5 min-w-20 origin-[50%_-16px] items-center justify-center gap-1 rounded-xl bg-brand px-2 text-[16px] font-bold text-on-brand shadow-[0_4px_0_rgb(0_0_0/0.2)] hover:bg-[#f0a81a] disabled:cursor-default disabled:bg-[#cfc4ac] disabled:text-[#4d483f] lg:min-w-25 lg:gap-1.5 lg:px-3 lg:text-[18px]"
        >
          <span className="pointer-events-none absolute -top-4.25 left-1/2 h-4.5 w-0.5 -translate-x-1/2 bg-[#fff3d6]" aria-hidden="true" />
          <SeedIcon size={17} />
          <span>{busyKind === item.kind ? '…' : item.price}</span>
        </button>
        <b className="mt-2 text-base font-bold">{item.label}</b>
        {seedKnown && missing > 0 && (
          <small className="text-[12px] text-[#ffe3b8]">Thiếu {missing} hạt</small>
        )}
      </>
    )
  }

  return (
    <main className="relative isolate min-h-dvh overflow-x-clip bg-(--shop-sky) px-4 pt-[calc(16px+env(safe-area-inset-top))] pb-28 md:px-7 md:py-4 md:pl-[calc(268px+var(--safe-left))]">
      {/* Đồi nền phía sau sạp gỗ */}
      <svg
        viewBox="0 0 1200 300"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 -z-10 h-[36vh] w-full"
      >
        <path d="M0 110Q300 20 620 90T1200 60V300H0z" fill="var(--shop-h1)" />
        <path d="M0 200Q340 120 700 190T1200 160V300H0z" fill="var(--shop-h2)" />
      </svg>

      <div className="relative mx-auto max-w-[1120px]">
        {/* Mái hiên sọc và biển "Cửa hàng" nằm chính giữa mái hiên ở mọi cỡ */}
        <div className="relative z-2 mx-0 flex h-[82px] md:h-[92px]">
          {stripeIndexes.map((idx) => (
            <i
              key={idx}
              aria-hidden="true"
              style={{ borderBottomLeftRadius: '50% 26px', borderBottomRightRadius: '50% 26px' }}
              className={`flex-1 shadow-[0_5px_0_rgb(0_0_0/0.11)] ${
                idx % 2 === 0 ? 'bg-(--shop-stripe)' : 'bg-(--shop-stripe2)'
              } ${idx === 0 ? 'rounded-tl-[26px]' : ''} ${
                idx === 8 ? 'rounded-tr-[26px] md:rounded-tr-none' : ''
              } ${idx === 14 ? 'md:rounded-tr-[26px]' : ''} ${idx >= 9 ? 'hidden md:block' : ''}`}
            />
          ))}
          <header
            data-shop-sign=""
            className="absolute top-3 left-1/2 z-3 -translate-x-1/2 rounded-[18px] bg-(--shop-wood3) px-6 pt-1.5 pb-2 text-center whitespace-nowrap text-[#fff3d6] shadow-[0_5px_0_rgb(0_0_0/0.2)] md:px-9"
          >
            <h1 className="text-[24px] leading-[1.2] font-bold md:text-[30px]">Cửa hàng</h1>
            <p className="text-[12.5px] text-[#ffe3b8] md:text-[13px]">Rủ thêm bạn về vườn</p>
          </header>
        </div>

        {/* Tường gỗ và kệ 5 con vật */}
        <div className="shop-wall relative -mt-3.5 px-3.5 pt-7 md:px-5.5 md:pt-8">
          {errorMsg && (
            <p role="alert" className="mb-3 rounded-2xl bg-highlight px-4 py-2.5 text-center text-sm font-semibold text-on-brand">
              {errorMsg}
            </p>
          )}
          {notice && (
            <p role="status" className="mb-3 rounded-2xl bg-card px-4 py-2.5 text-center text-sm font-semibold text-ink shadow-xs">
              {notice}
            </p>
          )}

          {charactersState.status === 'error' ? (
            <div className="py-8">
              <div className="mx-auto max-w-md rounded-3xl bg-card p-5">
                <LoadError message={charactersState.error || 'Chưa tải được cửa hàng.'} onRetry={charactersState.reload} compact />
              </div>
            </div>
          ) : charactersState.status !== 'ready' ? (
            <p className="py-16 text-center font-semibold text-[#fff3d6]">Đang mở cửa hàng…</p>
          ) : (
            <>
              {/* Mobile: 2 cột (con thứ 5 bên trái, giá bên phải). Desktop: 5 cột, ván gỗ nằm giữa ô và bảng giá. */}
              <div className="grid grid-cols-2 gap-x-3.5 md:hidden">
                {ANIMAL_SHOP.map((item, idx) => {
                  const counts = getAnimalCounts(charactersState.animals, item.kind)
                  const locked = counts.owned === 0
                  const full = counts.owned >= MAX_PER_ANIMAL_KIND
                  const rareRow = charactersState.characters?.find((row) => row.kind === item.kind)
                  const usesRare = Boolean(rareRow?.uses_rare && rareRow?.rare_unlocked_at)
                  const isFifth = idx === 4
                  return (
                    <div
                      key={item.kind}
                      className={isFifth ? 'col-span-2 mt-3.5 grid grid-cols-2 items-center gap-x-3.5 pb-3' : 'mt-3.5 flex flex-col'}
                    >
                      <div
                        className="relative flex h-[150px] items-end justify-center overflow-hidden rounded-t-[120px] border-b-[14px] border-(--shop-wood3) shadow-[inset_0_9px_0_rgb(0_0_0/0.08),inset_8px_0_0_rgb(0_0_0/0.05)]"
                        style={{ backgroundColor: NICHE_COLORS[item.kind] }}
                      >
                        <span className="pointer-events-none absolute inset-0 bg-[#141a33]" style={{ opacity: 'var(--shop-niche-dim)' }} aria-hidden="true" />
                        {!locked && (
                          <span className="absolute top-4 z-2 flex gap-1.5" role="img" aria-label={`Đang có ${counts.owned} trên ${MAX_PER_ANIMAL_KIND} con`}>
                            {[0, 1, 2].map((n) => (
                              <i key={n} className={`size-2.75 rounded-full border-2 border-[#23211d] opacity-75 ${n < counts.owned ? 'bg-[#23211d]' : ''}`} />
                            ))}
                          </span>
                        )}
                        <svg
                          viewBox={VIEW_BOXES[item.kind]}
                          preserveAspectRatio="xMidYMax meet"
                          aria-hidden="true"
                          className={`relative z-1 h-[120px] w-[min(100%,140px)] overflow-visible ${locked ? 'brightness-0 opacity-24' : ''} ${hopKind === item.kind ? 'shop-hop' : ''}`}
                        >
                          <Guest kind={item.kind} silhouette={locked} rare={usesRare} />
                        </svg>
                      </div>
                      <div className="flex flex-col items-center pb-2 text-center text-[#fff3d6]">
                        {renderPriceTag(item, locked, full)}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Desktop / iPad */}
              <div className="hidden md:block">
                <div className="grid grid-cols-5 gap-4">
                  {ANIMAL_SHOP.map((item) => {
                    const counts = getAnimalCounts(charactersState.animals, item.kind)
                    const locked = counts.owned === 0
                    const rareRow = charactersState.characters?.find((row) => row.kind === item.kind)
                    const usesRare = Boolean(rareRow?.uses_rare && rareRow?.rare_unlocked_at)
                    return (
                      <div
                        key={item.kind}
                        className="relative flex h-[170px] items-end justify-center overflow-hidden rounded-t-[120px] shadow-[inset_0_9px_0_rgb(0_0_0/0.08),inset_8px_0_0_rgb(0_0_0/0.05)] lg:h-[188px]"
                        style={{ backgroundColor: NICHE_COLORS[item.kind] }}
                      >
                        <span className="pointer-events-none absolute inset-0 bg-[#141a33]" style={{ opacity: 'var(--shop-niche-dim)' }} aria-hidden="true" />
                        {!locked && (
                          <span className="absolute top-5 z-2 flex gap-1.5" role="img" aria-label={`Đang có ${counts.owned} trên ${MAX_PER_ANIMAL_KIND} con`}>
                            {[0, 1, 2].map((n) => (
                              <i key={n} className={`size-2.75 rounded-full border-2 border-[#23211d] opacity-75 ${n < counts.owned ? 'bg-[#23211d]' : ''}`} />
                            ))}
                          </span>
                        )}
                        <svg
                          viewBox={VIEW_BOXES[item.kind]}
                          preserveAspectRatio="xMidYMax meet"
                          aria-hidden="true"
                          className={`relative z-1 h-[132px] w-[min(100%,150px)] overflow-visible ${locked ? 'brightness-0 opacity-24' : ''} ${hopKind === item.kind ? 'shop-hop' : ''}`}
                        >
                          <Guest kind={item.kind} silhouette={locked} rare={usesRare} />
                        </svg>
                      </div>
                    )
                  })}
                </div>
                <div className="relative z-2 -mx-7 h-[22px] rounded-[7px] bg-(--shop-wood3) shadow-[0_7px_0_rgb(0_0_0/0.14)]" aria-hidden="true" />
                <div className="relative z-3 -mt-1.5 grid grid-cols-5 gap-4 pb-5">
                  {ANIMAL_SHOP.map((item) => {
                    const counts = getAnimalCounts(charactersState.animals, item.kind)
                    return (
                      <div key={item.kind} className="flex flex-col items-center text-center text-[#fff3d6]">
                        {renderPriceTag(item, counts.owned === 0, counts.owned >= MAX_PER_ANIMAL_KIND)}
                      </div>
                    )
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Quầy gỗ phía dưới: bảng phấn, hũ hạt giống, 2 thùng gỗ */}
        <div className="-mx-1.5 grid grid-cols-1 items-stretch gap-4 rounded-b-[26px] bg-(--shop-wood3) p-4 md:-mx-3 md:grid-cols-[1fr_150px] md:p-5 lg:grid-cols-[minmax(0,1.5fr)_170px_minmax(0,1.25fr)]">
          <section className="rounded-[16px] border-[7px] border-(--shop-wood) bg-(--shop-board) px-4.5 py-3 text-[#f6f3e4]">
            <h2 className="text-[17px] font-bold">Cách có hạt giống</h2>
            <ul className="mt-1.5 grid grid-cols-1 gap-x-3.5 gap-y-0.5 text-sm lg:grid-cols-2">
              {WAYS.map(([amt, desc]) => (
                <li key={desc} className="flex gap-2">
                  <b className="min-w-8 text-[#ffd069]">{amt}</b>
                  <span>{desc}</span>
                </li>
              ))}
            </ul>
          </section>

          <div
            aria-label={seeds === null || seeds === undefined ? 'Chưa tải được số hạt giống' : `${seeds} hạt giống của bạn`}
            className="order-first grid grid-cols-[auto_auto] items-center justify-center gap-x-3.5 text-[#fff3d6] md:order-none md:grid-cols-1 md:justify-items-center md:text-center"
          >
            <svg viewBox="-60 -112 120 118" className="row-span-2 h-[92px] w-[92px] md:row-span-1 md:h-[112px] md:w-[112px]" aria-hidden="true">
              <path d="M-46 0Q-52 -80 -36 -92H36Q52 -80 46 0z" fill="rgb(255 255 255 / 0.19)" />
              {SEED_PILE.map((s) => (
                <g key={s.i} transform={`translate(${s.x} ${s.y}) rotate(${s.rot}) scale(0.8)`}>
                  <path d="M0 -9C6 -4 8 1 6 5C4 9 -4 9 -6 5C-8 1 -6 -4 0 -9z" fill={s.fill} />
                </g>
              ))}
              <path d="M-46 0Q-52 -80 -36 -92H36Q52 -80 46 0z" fill="none" stroke="rgb(255 255 255 / 0.56)" strokeWidth="4" />
              <rect x="-40" y="-106" width="80" height="15" rx="6" fill="#e8826a" />
              <path d="M-36 -74Q-40 -46 -37 -22" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.6" />
            </svg>
            <b className="self-end text-[22px] leading-[1.2] font-bold md:self-auto">
              {seeds === null || seeds === undefined ? '–' : seeds}
            </b>
            <small className="self-start text-[13px] text-[#ffe3b8] md:self-auto">hạt giống của bạn</small>
          </div>

          <div className="grid grid-cols-2 gap-3 md:col-span-2 lg:col-span-1">
            <button
              type="button"
              onClick={() => setIsMineOpen(true)}
              className="shop-crate flex min-h-[132px] flex-col items-center justify-end overflow-hidden rounded-[14px] text-[#fff3d6] transition-transform hover:-translate-y-1"
            >
              <svg viewBox="-55 -76 110 78" className="h-[78px] w-[110px]" aria-hidden="true">
                <g transform="translate(-24 2) scale(0.62)">
                  <Guest kind="rabbit" />
                </g>
                <g transform="translate(24 2)">
                  <path d="M0 0V-40" stroke="#6e9a3a" strokeWidth="4" />
                  <g transform="translate(0 -46) scale(0.62)">
                    <FlowerHead flower="cuc" color="#fdbb2e" face="cuoi" />
                  </g>
                </g>
              </svg>
              <b className="w-full bg-[#fff3d6] px-1 py-2 text-[14px] font-bold text-[#23211d]">
                Khu vườn của tôi
              </b>
            </button>

            <button
              type="button"
              disabled={!hasPond}
              onClick={() => { if (hasPond) navigate('/ao-sen') }}
              className="shop-crate flex min-h-[132px] flex-col items-center justify-end overflow-hidden rounded-[14px] text-[#fff3d6] transition-transform enabled:hover:-translate-y-1 disabled:cursor-default"
            >
              <svg
                viewBox="-55 -76 110 78"
                aria-hidden="true"
                className={`h-[78px] w-[110px] ${!hasPond ? 'opacity-60 grayscale brightness-75' : ''}`}
              >
                <path d="M-40 2V-34Q-40 -58 0 -58T40 -34V2z" fill="#7fc3cf" />
                <path d="M-40 -34Q-20 -42 0 -34T40 -34" stroke="#dff6f6" strokeWidth="3" fill="none" />
                <g transform="translate(2 -14) scale(0.62)">
                  <path d="M-18 0C-32 -18 -46 -16 -42 0C-46 16 -32 18 -18 0z" fill="#f58a1f" />
                  <ellipse rx="25" ry="16" fill="#ffa63d" />
                  <circle cx="12" cy="-4" r="3" fill="#23211d" />
                </g>
              </svg>
              <b
                className={`w-full px-1 py-2 font-bold ${
                  hasPond
                    ? 'bg-[#fff3d6] text-[14px] text-[#23211d]'
                    : 'bg-[#d9cdb4] text-[12.5px] leading-tight text-[#4d483f]'
                }`}
              >
                {hasPond ? 'Đồ cho ao sen' : 'Ao sen mở khi đủ 30 ngày'}
              </b>
            </button>
          </div>
        </div>
      </div>

      {isMineOpen && (
        <CharactersDialog
          {...charactersState}
          showCharacters={profile.show_characters !== false}
          onToggleAll={(next) => saveProfile({ show_characters: next })}
          onToggleOne={charactersState.toggleCharacter}
          onClose={() => setIsMineOpen(false)}
        />
      )}
    </main>
  )
}
