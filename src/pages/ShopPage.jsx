// Trang Cửa hàng (/cua-hang) dạng sạp gỗ có mái hiên sọc (mục 2.19, 2.26).
// 6 ô: 5 con vật theo mốc + Bình tưới hòa hôi. Giữ nguyên cách mua và xử lý mất mạng.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import CharactersDialog from '../components/CharactersDialog.jsx'
import { FlowerHead } from '../components/Flower.jsx'
import GardenLoader from '../components/GardenLoader.jsx'
import Guest from '../components/Guest.jsx'
import LoadError from '../components/LoadError.jsx'
import { ShopNiche, ShopPriceTag } from '../components/ShopShelfItem.jsx'
import { StreakCanSvg } from '../components/StreakCan.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { getPurchasedGardenAnimals } from '../lib/characters.js'
import { toDay } from '../lib/dates.js'
import {
  ANIMAL_SHOP,
  getAnimalCounts,
  MAX_PER_ANIMAL_KIND,
  MAX_SHOWN_GARDEN_ANIMALS,
} from '../lib/gardenInventory.js'
import { getSeedJarCount } from '../lib/jarMath.js'
import { POND_OPEN_DAYS } from '../lib/pondCatalog.js'
import { useSeeds } from '../lib/SeedsContext.jsx'
import { buyShopItem } from '../lib/shopActions.js'
import { getUnusedStreakCans, STREAK_CAN_KIND, STREAK_CAN_PRICE } from '../lib/streakCan.js'
import { useCharacters } from '../lib/useCharacters.js'
import { useGarden } from '../lib/useGarden.js'
import { useNow } from '../lib/useNow.js'

const NICHE_COLORS = {
  butterfly: '#f7cfd9',
  bee: '#c9ddf5',
  snail: '#ffe3a0',
  bird: '#dbe6ac',
  rabbit: '#dccff9',
  [STREAK_CAN_KIND]: '#bfe3ea',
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

const CAN_ITEM = {
  kind: STREAK_CAN_KIND,
  price: STREAK_CAN_PRICE,
  label: 'Bình tưới hòa hôi',
  sublabel: 'Cứu một ngày bị lỡ',
}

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
  const [notice, setNotice] = useState(null) // { text, isCan }
  const [errorMsg, setErrorMsg] = useState('')
  const [isMineOpen, setIsMineOpen] = useState(false)
  const [cansCount, setCansCount] = useState(null) // null = chưa tải xong hoặc lỗi, không báo sai là 0

  const loadCans = useCallback(async () => {
    try {
      const list = await getUnusedStreakCans()
      setCansCount(list.length)
      return list
    } catch {
      return null
    }
  }, [])

  useEffect(() => {
    reloadSeeds?.()
    loadCans()
  }, [reloadSeeds, loadCans])

  const totalDays = stats?.writtenDays?.length ?? 0
  const hasPond = totalDays >= POND_OPEN_DAYS
  const visibleSeeds = getSeedJarCount(seeds)
  const stripeIndexes = useMemo(() => Array.from({ length: 15 }, (_, i) => i), [])
  const shopItems = useMemo(() => [...ANIMAL_SHOP, CAN_ITEM], [])

  async function handleBuyAnimal(item) {
    if (busyKind) return
    setErrorMsg('')
    setNotice(null)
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
      setNotice({
        text: res.item.is_shown
          ? `${item.label} mới đang chờ ở khu vườn.`
          : `Vườn đã đủ ${MAX_SHOWN_GARDEN_ANIMALS} con, ${item.label.toLowerCase()} mới nằm trong kho.`,
        isCan: false,
      })
    }
  }

  async function handleBuyCan() {
    if (busyKind) return
    setErrorMsg('')
    setNotice(null)
    setBusyKind(STREAK_CAN_KIND)

    const res = await buyShopItem({
      pendingIdsRef: pendingBuyIds,
      key: STREAK_CAN_KIND,
      kind: STREAK_CAN_KIND,
      isShown: false,
      x: null,
      onRecover: async (id) => {
        const canList = await getUnusedStreakCans()
        const found = canList.find((row) => row.id === id)
        if (!found) return null
        setCansCount(canList.length)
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
    await loadCans()
    setHopKind(STREAK_CAN_KIND)
    setTimeout(() => setHopKind((cur) => (cur === STREAK_CAN_KIND ? '' : cur)), 720)
    setNotice({ text: 'Đã có bình tưới. ', isCan: true })
  }

  function renderNiche(item, heightClass, extraClass = '') {
    if (item.kind === STREAK_CAN_KIND) {
      return (
        <ShopNiche
          color={NICHE_COLORS[STREAK_CAN_KIND]}
          heightClass={heightClass}
          className={extraClass}
          badge={
            cansCount !== null && cansCount > 0 ? (
              <span className="absolute top-3.5 z-2 rounded-full bg-white/80 px-2.5 py-0.5 text-[12px] font-bold text-[#23211d] md:top-4">
                Có {cansCount} bình
              </span>
            ) : null
          }
        >
          <StreakCanSvg
            className={`relative z-1 mb-1 h-[108px] w-[min(92%,130px)] overflow-visible md:h-[116px] lg:h-[122px] ${
              hopKind === STREAK_CAN_KIND ? 'shop-hop' : ''
            }`}
          />
        </ShopNiche>
      )
    }

    const counts = getAnimalCounts(charactersState.animals, item.kind)
    const locked = counts.owned === 0
    const rareRow = charactersState.characters?.find((row) => row.kind === item.kind)
    const usesRare = Boolean(rareRow?.uses_rare && rareRow?.rare_unlocked_at)

    return (
      <ShopNiche
        color={NICHE_COLORS[item.kind]}
        heightClass={heightClass}
        className={extraClass}
        badge={
          !locked ? (
            <span
              className="absolute top-4 z-2 flex gap-1.5"
              role="img"
              aria-label={`Đang có ${counts.owned} trên ${MAX_PER_ANIMAL_KIND} con`}
            >
              {[0, 1, 2].map((n) => (
                <i
                  key={n}
                  className={`size-2.75 rounded-full border-2 border-[#23211d] opacity-75 ${
                    n < counts.owned ? 'bg-[#23211d]' : ''
                  }`}
                />
              ))}
            </span>
          ) : null
        }
      >
        <svg
          viewBox={VIEW_BOXES[item.kind]}
          preserveAspectRatio="xMidYMax meet"
          aria-hidden="true"
          className={`relative z-1 h-[112px] w-[min(100%,140px)] overflow-visible md:h-[120px] lg:h-[124px] ${
            locked ? 'brightness-0 opacity-24' : ''
          } ${hopKind === item.kind ? 'shop-hop' : ''}`}
        >
          <Guest kind={item.kind} silhouette={locked} rare={usesRare} />
        </svg>
      </ShopNiche>
    )
  }

  function renderPrice(item) {
    const seedKnown = typeof seeds === 'number'
    const missing = seedKnown ? item.price - seeds : 0
    const disabled = !seedKnown || missing > 0 || Boolean(busyKind)

    if (item.kind === STREAK_CAN_KIND) {
      return (
        <ShopPriceTag
          price={item.price}
          label={item.label}
          sublabel={seedKnown && missing > 0 ? `Thiếu ${missing} hạt` : item.sublabel}
          disabled={disabled}
          busy={busyKind === STREAK_CAN_KIND}
          ariaLabel={`Mua ${item.label}, ${item.price} hạt`}
          onClick={handleBuyCan}
        />
      )
    }

    const counts = getAnimalCounts(charactersState.animals, item.kind)
    const locked = counts.owned === 0
    const full = counts.owned >= MAX_PER_ANIMAL_KIND

    return (
      <ShopPriceTag
        price={item.price}
        label={locked ? '???' : item.label}
        sublabel={locked ? 'Chưa mở khóa' : !full && seedKnown && missing > 0 ? `Thiếu ${missing} hạt` : ''}
        lockedText={locked ? `Chuỗi ${item.days} ngày` : ''}
        fullText={full ? `Đủ ${MAX_PER_ANIMAL_KIND} con` : ''}
        disabled={disabled}
        busy={busyKind === item.kind}
        ariaLabel={`Mua ${item.label}, ${item.price} hạt`}
        onClick={() => handleBuyAnimal(item)}
      />
    )
  }

  const tabletRows = [shopItems.slice(0, 3), shopItems.slice(3, 6)]

  return (
    <main className="relative isolate min-h-dvh overflow-x-clip bg-(--shop-sky) px-4 pt-[calc(14px+env(safe-area-inset-top))] pb-28 md:px-7 md:py-3.5 md:pl-[calc(268px+var(--safe-left))]">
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

      <div className="relative mx-auto max-w-[1160px]">
        {/* Mái hiên sọc và biển "Cửa hàng" nằm chính giữa mái hiên ở mọi cỡ */}
        <div className="relative z-2 mx-0 flex h-[78px] md:h-[84px]">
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
            className="absolute top-2.5 left-1/2 z-3 -translate-x-1/2 rounded-[18px] bg-(--shop-wood3) px-6 pt-1.5 pb-1.5 text-center whitespace-nowrap text-[#fff3d6] shadow-[0_5px_0_rgb(0_0_0/0.2)] md:px-9"
          >
            <h1 className="text-[24px] leading-[1.2] font-bold md:text-[28px]">Cửa hàng</h1>
            <p className="text-[12.5px] text-[#ffe3b8] md:text-[13px]">Rủ thêm bạn về vườn</p>
          </header>
        </div>

        {/* Tường gỗ và kệ 6 món */}
        <div className="shop-wall relative -mt-3.5 px-3.5 pt-6 md:px-5 md:pt-7">
          {errorMsg && (
            <p role="alert" className="mb-3 rounded-2xl bg-highlight px-4 py-2.5 text-center text-sm font-semibold text-on-brand">
              {errorMsg}
            </p>
          )}
          {notice && (
            <p role="status" className="mb-3 rounded-2xl bg-card px-4 py-2.5 text-center text-sm font-semibold text-ink shadow-xs">
              {notice.text}
              {notice.isCan && (
                <Link to="/" className="underline underline-offset-2">
                  Chạm vào ngày bị lỡ để dùng.
                </Link>
              )}
            </p>
          )}

          {charactersState.status === 'error' ? (
            <div className="py-8">
              <div className="mx-auto max-w-md rounded-3xl bg-card p-5">
                <LoadError message={charactersState.error || 'Chưa tải được cửa hàng.'} onRetry={charactersState.reload} compact />
              </div>
            </div>
          ) : charactersState.status !== 'ready' ? (
            <div className="py-10">
              <GardenLoader variant="card" message="Đang mở cửa hàng…" />
            </div>
          ) : (
            <>
              {/* Điện thoại (<768px): 3 hàng 2 cột đều nhau */}
              <div className="grid grid-cols-2 gap-x-3.5 pb-4 md:hidden">
                {shopItems.map((item) => (
                  <div key={item.kind} className="mt-3.5 flex flex-col">
                    {renderNiche(item, 'h-[146px]', 'border-b-[14px] border-(--shop-wood3)')}
                    <div className="flex flex-col items-center pb-1 text-center text-[#fff3d6]">
                      {renderPrice(item)}
                    </div>
                  </div>
                ))}
              </div>

              {/* iPad dọc (768–1023px): 2 hàng 3 ô, mỗi hàng có ván gỗ và bảng giá riêng */}
              <div className="hidden md:block lg:hidden">
                {tabletRows.map((row, rowIndex) => (
                  <div key={rowIndex} className={rowIndex > 0 ? 'mt-2' : ''}>
                    <div className="grid grid-cols-3 gap-4">
                      {row.map((item) => (
                        <div key={item.kind}>{renderNiche(item, 'h-[158px]')}</div>
                      ))}
                    </div>
                    <div
                      className="relative z-2 -mx-6 h-[20px] rounded-[7px] bg-(--shop-wood3) shadow-[0_7px_0_rgb(0_0_0/0.14)]"
                      aria-hidden="true"
                    />
                    <div className="relative z-3 -mt-1.5 grid grid-cols-3 gap-4 pb-4">
                      {row.map((item) => (
                        <div key={item.kind} className="flex flex-col items-center text-center text-[#fff3d6]">
                          {renderPrice(item)}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Laptop / Desktop (>=1024px): 6 ô một hàng */}
              <div className="hidden lg:block">
                <div className="grid grid-cols-6 gap-3.5">
                  {shopItems.map((item) => (
                    <div key={item.kind}>{renderNiche(item, 'h-[168px]')}</div>
                  ))}
                </div>
                <div
                  className="relative z-2 -mx-6 h-[20px] rounded-[7px] bg-(--shop-wood3) shadow-[0_7px_0_rgb(0_0_0/0.14)]"
                  aria-hidden="true"
                />
                <div className="relative z-3 -mt-1.5 grid grid-cols-6 gap-3.5 pb-4">
                  {shopItems.map((item) => (
                    <div key={item.kind} className="flex flex-col items-center text-center text-[#fff3d6]">
                      {renderPrice(item)}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Quầy gỗ phía dưới: bảng phấn, hũ hạt giống, 2 thùng gỗ */}
        <div className="-mx-1.5 grid grid-cols-1 items-stretch gap-3.5 rounded-b-[26px] bg-(--shop-wood3) p-4 md:-mx-3 md:grid-cols-[1fr_150px] md:p-4 lg:grid-cols-[minmax(0,1.5fr)_164px_minmax(0,1.25fr)]">
          <section className="rounded-[16px] border-[7px] border-(--shop-wood) bg-(--shop-board) px-4 py-2.5 text-[#f6f3e4]">
            <h2 className="text-[16px] font-bold">Cách có hạt giống</h2>
            <ul className="mt-1 grid grid-cols-1 gap-x-3.5 gap-y-0.5 text-[13.5px] lg:grid-cols-2">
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
            <svg viewBox="-60 -112 120 118" className="row-span-2 h-[88px] w-[88px] md:row-span-1 md:h-[96px] md:w-[96px]" aria-hidden="true">
              <path d="M-46 0Q-52 -80 -36 -92H36Q52 -80 46 0z" fill="rgb(255 255 255 / 0.19)" />
              {SEED_PILE.slice(0, visibleSeeds ?? 0).map((s) => (
                <g key={s.i} transform={`translate(${s.x} ${s.y}) rotate(${s.rot}) scale(0.8)`}>
                  <path d="M0 -9C6 -4 8 1 6 5C4 9 -4 9 -6 5C-8 1 -6 -4 0 -9z" fill={s.fill} />
                </g>
              ))}
              <path d="M-46 0Q-52 -80 -36 -92H36Q52 -80 46 0z" fill="none" stroke="rgb(255 255 255 / 0.56)" strokeWidth="4" />
              <rect x="-40" y="-106" width="80" height="15" rx="6" fill="#e8826a" />
              <path d="M-36 -74Q-40 -46 -37 -22" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.6" />
            </svg>
            <b className="self-end text-[21px] leading-[1.2] font-bold md:self-auto">
              {seeds === null || seeds === undefined ? '–' : seeds}
            </b>
            <small className="self-start text-[12.5px] text-[#ffe3b8] md:self-auto">hạt giống của bạn</small>
          </div>

          <div className="grid grid-cols-2 gap-3 md:col-span-2 lg:col-span-1">
            <button
              type="button"
              onClick={() => setIsMineOpen(true)}
              className="shop-crate flex min-h-[120px] flex-col items-center justify-end overflow-hidden rounded-[14px] text-[#fff3d6] transition-transform hover:-translate-y-1"
            >
              <svg viewBox="-55 -76 110 78" className="h-[72px] w-[104px]" aria-hidden="true">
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
              className="shop-crate flex min-h-[120px] flex-col items-center justify-end overflow-hidden rounded-[14px] text-[#fff3d6] transition-transform enabled:hover:-translate-y-1 disabled:cursor-default"
            >
              <svg
                viewBox="-55 -76 110 78"
                aria-hidden="true"
                className={`h-[72px] w-[104px] ${!hasPond ? 'opacity-60 grayscale brightness-75' : ''}`}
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
