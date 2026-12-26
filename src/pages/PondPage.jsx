// Trang Ao sen (/ao-sen), nằm ngoài Layout (không sidebar). Mở khi tổng ngày đã viết >= 30.
// Xem mục 2.18 của bản thiết kế.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import Button, { LinkButton } from '../components/Button.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import PondShop from '../components/PondShop.jsx'
import SeedIcon from '../components/SeedIcon.jsx'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import {
  buyPondItem,
  openPond,
  POND_OPEN_DAYS,
  sellPondItem,
  updatePondItem,
} from '../lib/pondItems.js'
import { createPondMotion } from '../lib/pondMotion.js'
import { collectSeeds } from '../lib/seeds.js'

// Lỗi do database từ chối (có mã lỗi PostgreSQL/PostgREST) thì không phải lỗi mạng.
function isDatabaseRejection(err) {
  return Boolean(err && typeof err.code === 'string' && err.code.length > 0)
}

export default function PondPage({ scene }) {
  const navigate = useNavigate()
  const isNight = scene === 'toi'
  const outer = useRef(null)
  const svgRef = useRef(null)
  const motionRef = useRef(null)
  // Giữ mã mua đang chờ ở PondPage để đóng bảng "Đồ của ao" rồi mở lại vẫn không bị mất mã.
  const pendingBuyIds = useRef({})

  const [size, setSize] = useState(null)
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error'
  const [error, setError] = useState('')
  const [loadCount, setLoadCount] = useState(0)
  const [writtenDays, setWrittenDays] = useState(0)
  const [seeds, setSeeds] = useState(null)
  const [items, setItems] = useState([])
  const [shopOpen, setShopOpen] = useState(false)
  const [toast, setToast] = useState('')

  const showToast = useCallback((msg) => {
    setToast(msg)
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2400)
  }, [])

  // Tải số hạt và mở ao sen (tự tặng 1 cá vàng nếu đủ 30 ngày và chưa từng tặng).
  useEffect(() => {
    let ignore = false
    setStatus('loading')
    setError('')
    async function load() {
      try {
        await collectSeeds().catch(() => null)
        const data = await openPond()
        if (ignore) return
        setWrittenDays(data.writtenDays)
        setSeeds(data.total)
        setItems(data.items)
        setStatus('ready')
        if (data.gifted) showToast('Tặng bạn 1 chú cá vàng đầu tiên!')
      } catch (err) {
        if (ignore) return
        setError(getDbErrorMessage(err))
        setStatus('error')
      }
    }
    load()
    return () => {
      ignore = true
    }
  }, [loadCount, showToast])

  // Đo kích thước khung để vẽ SVG ao sen đúng tỉ lệ.
  useLayoutEffect(() => {
    const el = outer.current
    if (!el || status !== 'ready' || writtenDays < POND_OPEN_DAYS) return undefined
    function measure() {
      setSize((old) =>
        old && old.width === el.clientWidth && old.height === el.clientHeight
          ? old
          : { width: el.clientWidth, height: el.clientHeight },
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [status, writtenDays])

  const handleMoveDecor = useCallback(
    async (id, nextX, prevX) => {
      setItems((old) => old.map((item) => (item.id === id ? { ...item, x: nextX } : item)))
      try {
        const updated = await updatePondItem(id, { x: nextX })
        setItems((old) => old.map((item) => (item.id === id ? updated : item)))
      } catch (err) {
        setItems((old) => old.map((item) => (item.id === id ? { ...item, x: prevX } : item)))
        motionRef.current?.setDecorX(id, prevX)
        showToast(`${getDbErrorMessage(err)} Đã trả phụ kiện về chỗ cũ.`)
      }
    },
    [showToast],
  )

  // Dựng cảnh vật lý ao sen. Dùng MutationObserver trên data-scene để đổi màu ngay khi sang bản tối/sáng.
  const [domNight, setDomNight] = useState(() => document.documentElement.dataset.scene === 'toi')
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setDomNight(document.documentElement.dataset.scene === 'toi')
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-scene'] })
    return () => observer.disconnect()
  }, [])
  const effectiveNight = isNight || domNight

  useLayoutEffect(() => {
    if (!svgRef.current || !size || status !== 'ready' || writtenDays < POND_OPEN_DAYS) return undefined
    const motion = createPondMotion(svgRef.current, {
      width: size.width,
      height: size.height,
      isNight: effectiveNight,
      onMoveDecor: handleMoveDecor,
    })
    motionRef.current = motion
    motion.syncItems(items)
    return () => {
      motion.destroy()
      motionRef.current = null
    }
    // Không đưa items vào dependency để tránh tạo lại toàn bộ SVG mặt nước khi kéo/mua/bán.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, effectiveNight, status, writtenDays, handleMoveDecor])

  useEffect(() => {
    motionRef.current?.syncItems(items)
  }, [items])

  async function handleBuy(good) {
    const id = pendingBuyIds.current[good.kind] ?? crypto.randomUUID()
    pendingBuyIds.current[good.kind] = id
    const startX = good.role === 'decor' ? Number((0.16 + Math.random() * 0.56).toFixed(4)) : null

    try {
      const res = await buyPondItem({ id, kind: good.kind, isShown: true, x: startX })
      delete pendingBuyIds.current[good.kind]
      setSeeds(res.total)
      if (res.item) {
        setItems((old) => (old.some((item) => item.id === res.item.id) ? old : [...old, res.item]))
        if (!res.alreadyBought) {
          showToast(
            res.item.is_shown
              ? `${good.name} đã xuống ao.`
              : `Ao đã đủ chỗ, ${good.name.toLowerCase()} nằm trong kho.`,
          )
        }
      }
      return { ok: true, error: '' }
    } catch (err) {
      if (isDatabaseRejection(err)) {
        delete pendingBuyIds.current[good.kind]
        return { ok: false, error: getDbErrorMessage(err) }
      }
      // Lỗi mạng: giữ mã cho lần bấm sau, rồi gọi open_pond kiểm tra xem máy chủ đã ghi món này chưa.
      try {
        const refreshed = await openPond()
        setWrittenDays(refreshed.writtenDays)
        setSeeds(refreshed.total)
        setItems(refreshed.items)
        const bought = refreshed.items.find((item) => item.id === id)
        if (bought) {
          delete pendingBuyIds.current[good.kind]
          showToast(
            bought.is_shown
              ? `${good.name} đã xuống ao.`
              : `Ao đã đủ chỗ, ${good.name.toLowerCase()} nằm trong kho.`,
          )
          return { ok: true, error: '' }
        }
      } catch {
        // Vẫn mất mạng: giữ nguyên mã pendingBuyIds để lần bấm sau gửi lại đúng mã đó.
      }
      return { ok: false, error: 'Chưa mua được, bấm lại để thử.' }
    }
  }

  async function handleToggleShow(id, isShown) {
    try {
      const updated = await updatePondItem(id, { isShown })
      setItems((old) => old.map((item) => (item.id === id ? updated : item)))
      showToast(isShown ? 'Đã thả xuống ao.' : 'Đã cất vào kho, vẫn là của bạn.')
      return ''
    } catch (err) {
      return getDbErrorMessage(err)
    }
  }

  async function handleSell(id, good) {
    try {
      const res = await sellPondItem(id)
      setSeeds(res.total)
      // Không có lỗi trả về thì luôn bỏ món khỏi danh sách (kể cả khi sold === false do gọi lại).
      setItems((old) => old.filter((item) => item.id !== id))
      if (res.sold) showToast(`Đã bán 1 ${good.name.toLowerCase()}, nhận ${res.refund} hạt.`)
      return ''
    } catch (err) {
      return getDbErrorMessage(err)
    }
  }

  if (status === 'error') {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-page p-6">
        <div className="w-full max-w-md rounded-3xl bg-card p-6">
          <h1 className="mb-2 text-xl font-bold">Chưa tải được ao sen</h1>
          <LoadError message={error} onRetry={() => setLoadCount((n) => n + 1)} compact />
          <LinkButton to="/?xem=vuon" className="mt-4">
            Về khu vườn
          </LinkButton>
        </div>
      </main>
    )
  }

  if (status === 'loading') {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-page p-6">
        <p className="rounded-full bg-card px-5 py-2.5">Đang mở ao sen…</p>
      </main>
    )
  }

  if (writtenDays < POND_OPEN_DAYS) {
    const remaining = POND_OPEN_DAYS - writtenDays
    return (
      <main className="flex min-h-dvh items-center justify-center bg-page p-6">
        <div className="w-full max-w-md rounded-3xl bg-card p-7 text-center">
          <h1 className="text-2xl font-bold">Ao sen chưa mở</h1>
          <p className="mt-2 text-ink-soft">
            Ao sen mở khi bạn viết đủ {POND_OPEN_DAYS} ngày, còn {remaining} ngày nữa.
          </p>
          <LinkButton to="/" kind="main" className="mt-5">
            Về trang chủ
          </LinkButton>
        </div>
      </main>
    )
  }

  return (
    <main ref={outer} className="relative h-dvh w-full overflow-hidden bg-(--sky)">
      <svg ref={svgRef} className="block size-full touch-none select-none" aria-label="Ao sen" />

      <header className="pointer-events-none fixed inset-x-0 top-0 z-10 flex items-center gap-2.5 px-3.5 pt-[calc(14px+env(safe-area-inset-top))] md:items-start md:px-6 md:pt-5">
        <Button onClick={() => navigate('/?xem=vuon')} className="pointer-events-auto min-h-11 bg-card px-3.5 md:px-4">
          <Icon name="back" size={18} />
          <span className="hidden sm:inline">Khu vườn</span>
        </Button>
        <div className="pointer-events-auto min-w-0 flex-1">
          <h1 className="text-[20px] leading-tight font-bold text-ink md:text-[28px]">Ao sen</h1>
          <p className="hidden max-w-85 text-[13px] text-ink-soft sm:block">
            Chạm nước để cho cá ăn, vuốt mặt nước, kéo đồ vật trên cát.
          </p>
        </div>
        <Button
          onClick={() => setShopOpen((open) => !open)}
          className="pointer-events-auto min-h-11 shrink-0 gap-2 bg-card px-3.5 md:px-4"
        >
          <SeedIcon size={16} />
          <span className="font-bold">{seeds === null ? '–' : seeds}</span>
          <span className="hidden sm:inline">Đồ của ao</span>
        </Button>
      </header>

      {toast && (
        <div
          role="status"
          className="pointer-events-none fixed top-20 left-1/2 z-30 w-max max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-full bg-card px-5 py-2.5 text-center text-sm font-semibold text-ink shadow-md"
        >
          {toast}
        </div>
      )}

      {shopOpen && (
        <PondShop
          items={items}
          seeds={seeds ?? 0}
          writtenDays={writtenDays}
          isNight={effectiveNight}
          onClose={() => setShopOpen(false)}
          onBuy={handleBuy}
          onToggleShow={handleToggleShow}
          onSell={handleSell}
        />
      )}
    </main>
  )
}
