// Trang Cửa hàng (/cua-hang): mua thêm 5 loài nhân vật đã mở khóa, bảng cách có hạt giống,
// nút mở hộp "Khu vườn của tôi" và nút "Đồ cho ao sen" (khi tổng ngày >= 30).
// Xem mục 2.19 của bản thiết kế.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import Button, { LinkButton } from '../components/Button.jsx'
import CharactersDialog from '../components/CharactersDialog.jsx'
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

const VIEW_BOXES = {
  butterfly: '-28 -45 56 50',
  bee: '-28 -45 56 50',
  snail: '-24 -32 52 38',
  bird: '-34 -48 66 52',
  rabbit: '-30 -66 60 70',
}

const WAYS = [
  ['+5', 'Bài nhật ký đầu tiên trong ngày'],
  ['+3', 'Trả lời câu hỏi hôm nay'],
  ['+2', 'Viết bù trong 3 ngày'],
  ['+1', 'Trả lời bù'],
  ['+10', 'Có con vật hoặc cảnh vật mới'],
]

export default function ShopPage() {
  const { profile, saveProfile } = useAuth()
  const now = useNow()
  const today = toDay(now)
  const { stats } = useGarden(today.slice(0, 7), today)
  const charactersState = useCharacters(stats?.longest)
  const { seeds, setSeeds, reloadSeeds } = useSeeds() ?? {}

  const pendingBuyIds = useRef({})
  const [busyKind, setBusyKind] = useState('')
  const [notice, setNotice] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [isMineOpen, setIsMineOpen] = useState(false)

  // Mở Cửa hàng thì kiểm tra cộng hạt còn sót (lỗi thì giữ số cũ).
  useEffect(() => {
    reloadSeeds?.()
  }, [reloadSeeds])

  const totalDays = stats?.writtenDays?.length ?? 0
  const hasPond = totalDays >= POND_OPEN_DAYS

  async function handleBuy(item) {
    if (busyKind) return
    setErrorMsg('')
    setNotice('')
    setBusyKind(item.kind)

    // Vườn đã đủ 8 con đang hiện thì con mới mua nằm trong kho.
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
      setNotice(
        res.item.is_shown
          ? `${item.label} mới đang chờ ở khu vườn.`
          : `Vườn đã đủ ${MAX_SHOWN_GARDEN_ANIMALS} con, ${item.label.toLowerCase()} mới nằm trong kho.`,
      )
    }
  }

  return (
    <main className="min-h-dvh bg-page px-4 pt-[calc(22px+env(safe-area-inset-top))] pb-28 md:px-7 md:pt-7 md:pb-10 md:pl-[calc(276px+var(--safe-left))]">
      <div className="mx-auto max-w-4xl">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-[28px] leading-tight font-bold md:text-[34px]">Cửa hàng</h1>
            <p className="mt-1 text-ink-soft">Rủ thêm bạn cho những con đã ghé vườn.</p>
          </div>
          <span
            aria-label={seeds === null || seeds === undefined ? 'Chưa tải được số hạt giống' : `${seeds} hạt giống`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-card px-4 py-2 font-bold shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
          >
            <SeedIcon size={18} />
            <span>{seeds === null || seeds === undefined ? '–' : seeds}</span>
            <span className="font-normal text-ink-soft">hạt giống</span>
          </span>
        </header>

        {errorMsg && (
          <p role="alert" className="mt-4 rounded-2xl bg-highlight px-4 py-2.5 text-sm font-semibold text-on-brand">
            {errorMsg}
          </p>
        )}
        {notice && (
          <p role="status" className="mt-4 rounded-2xl bg-card px-4 py-2.5 text-sm font-semibold text-ink shadow-xs">
            {notice}
          </p>
        )}

        {charactersState.status === 'error' ? (
          <div className="mt-5 rounded-3xl bg-card p-5">
            <LoadError message={charactersState.error || 'Chưa tải được cửa hàng.'} onRetry={charactersState.reload} compact />
          </div>
        ) : charactersState.status !== 'ready' ? (
          <p className="mt-6 text-ink-soft">Đang tải cửa hàng…</p>
        ) : (
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {ANIMAL_SHOP.map((item) => {
              const counts = getAnimalCounts(charactersState.animals, item.kind)
              const locked = counts.owned === 0
              const full = counts.owned >= MAX_PER_ANIMAL_KIND
              const seedKnown = typeof seeds === 'number'
              const missing = seedKnown ? item.price - seeds : 0
              const disabled = !seedKnown || missing > 0 || Boolean(busyKind)
              const rareRow = charactersState.characters?.find((row) => row.kind === item.kind)
              const usesRare = Boolean(rareRow?.uses_rare && rareRow?.rare_unlocked_at)

              return (
                <li
                  key={item.kind}
                  className="flex flex-col items-center rounded-3xl bg-card p-3.5 text-center shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
                >
                  <div className="flex h-22 w-full items-end justify-center rounded-2xl bg-garden/65 pb-2">
                    <svg
                      viewBox={VIEW_BOXES[item.kind]}
                      className="h-16 w-20 overflow-visible"
                      aria-hidden="true"
                    >
                      <Guest kind={item.kind} silhouette={locked} rare={usesRare} />
                    </svg>
                  </div>
                  <h2 className="mt-2 text-base font-bold">{locked ? '???' : item.label}</h2>
                  <p className="mt-0.5 text-[13px] text-ink-soft">
                    {locked ? `Mở khi có chuỗi ${item.days} ngày` : `Đang có ${counts.owned}/${MAX_PER_ANIMAL_KIND}`}
                  </p>
                  <div className="mt-3 w-full">
                    {locked ? (
                      <span className="inline-flex min-h-11 items-center text-[13px] font-semibold text-ink-soft">
                        Chưa mở khóa
                      </span>
                    ) : full ? (
                      <span className="inline-flex min-h-11 items-center text-[13px] font-semibold text-ink-soft">
                        Đã đủ {MAX_PER_ANIMAL_KIND} con
                      </span>
                    ) : (
                      <>
                        <Button
                          kind="main"
                          disabled={disabled}
                          aria-label={`Mua ${item.label}, ${item.price} hạt`}
                          onClick={() => handleBuy(item)}
                          className="min-h-11 w-full justify-center gap-1.5"
                        >
                          <SeedIcon size={16} />
                          {busyKind === item.kind ? 'Đang mua…' : item.price}
                        </Button>
                        {seedKnown && missing > 0 && (
                          <small className="mt-1 block text-[12px] text-ink-soft">Thiếu {missing} hạt</small>
                        )}
                      </>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        <section className="mt-6 grid gap-4 rounded-3xl bg-card p-5 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <h2 className="text-lg font-bold">Cách có hạt giống</h2>
            <dl className="mt-2.5 grid gap-1.5 text-sm sm:grid-cols-2">
              {WAYS.map(([amt, desc]) => (
                <div key={desc} className="flex items-baseline gap-2.5">
                  <dt className="min-w-9 font-bold text-brand">{amt}</dt>
                  <dd className="text-ink-soft">{desc}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button onClick={() => setIsMineOpen(true)} className="min-h-11">
              Khu vườn của tôi
            </Button>
            {hasPond && (
              <LinkButton to="/ao-sen" className="min-h-11">
                Đồ cho ao sen
              </LinkButton>
            )}
            <Link
              to="/?xem=vuon"
              className="press-plain inline-flex min-h-11 items-center rounded-full border-[1.5px] border-line px-4 text-sm font-semibold md:hidden"
            >
              Về khu vườn
            </Link>
          </div>
        </section>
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
