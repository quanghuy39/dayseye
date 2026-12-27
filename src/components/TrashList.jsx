// Một ngăn danh sách trong trang "Đã xóa gần đây" (mục 2.28):
// chia trang đúng 2 hàng (không tờ nào mờ hay lộ nửa chừng), hỗ trợ lướt dọc/lăn chuột/phím mũi tên
// và nút "Còn X bên trên / bên dưới / Lên đầu". Dùng chung một hàm sang trang.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import LoadError from './LoadError.jsx'
import { TrashMiniCard } from './TrashCard.jsx'

const PAGE_STEP_PX = 294 // 2 hàng (122*2 + 16) + 34px khoảng cách giữa các trang

function getCols(containerWidth) {
  const inner = Math.max(240, containerWidth - 28)
  if (inner < 330) return 2
  if (inner < 540) return 3
  return Math.max(3, Math.floor((inner + 16) / 162))
}

export default function TrashList({
  kind,
  active,
  items,
  error,
  onRetry,
  now,
  onOpen,
  word,
  ariaLabel,
  onPagingChange,
}) {
  const vpRef = useRef(null)
  const [cols, setCols] = useState(3)
  const [page, setPage] = useState(0)
  const busyRef = useRef(0)

  useLayoutEffect(() => {
    const el = vpRef.current
    if (!el) return undefined
    const measure = () => setCols(getCols(el.clientWidth))
    measure()
    const obs = new ResizeObserver(measure)
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const total = items?.length ?? 0
  const perPage = cols * 2
  const lastPage = Math.max(0, Math.ceil(total / perPage) - 1)
  const safePage = Math.min(page, lastPage)

  useEffect(() => {
    if (page !== safePage) setPage(safePage)
  }, [page, safePage])

  const goToPage = useCallback(
    (next) => {
      const clamped = Math.max(0, Math.min(lastPage, next))
      setPage(clamped)
    },
    [lastPage],
  )

  const flip = useCallback(
    (delta) => {
      const target = safePage + delta
      if (target < 0 || target > lastPage) return false
      const nowMs = performance.now()
      if (nowMs - busyRef.current > 520) {
        busyRef.current = nowMs
        goToPage(target)
      }
      return true
    },
    [safePage, lastPage, goToPage],
  )

  useEffect(() => {
    if (!active || !onPagingChange) return
    onPagingChange({
      up: safePage * perPage,
      down: Math.max(0, total - (safePage + 1) * perPage),
      page: safePage,
      word,
      goTo: (target) => goToPage(target),
      flip,
    })
  }, [active, onPagingChange, safePage, perPage, total, word, goToPage, flip])

  useEffect(() => {
    const el = vpRef.current
    if (!el) return undefined
    let startY = null
    let swiped = false

    const onWheel = (e) => {
      if (Math.abs(e.deltaY) < 4) return
      if (flip(Math.sign(e.deltaY)) || performance.now() - busyRef.current < 520) e.preventDefault()
    }
    const onTouchStart = (e) => {
      startY = e.touches[0].clientY
      swiped = false
    }
    const onTouchMove = (e) => {
      if (startY === null) return
      const d = startY - e.touches[0].clientY
      if (swiped) {
        e.preventDefault()
        return
      }
      const canMove = d > 0 ? safePage < lastPage : safePage > 0
      if (canMove && Math.abs(d) > 3) e.preventDefault()
      if (canMove && Math.abs(d) > 32) {
        swiped = true
        flip(Math.sign(d))
      }
    }
    const onKeyDown = (e) => {
      const dir = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]
      if (dir && flip(dir)) e.preventDefault()
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    el.addEventListener('keydown', onKeyDown)
    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('keydown', onKeyDown)
    }
  }, [flip, safePage, lastPage])

  const pages = []
  if (items) {
    for (let i = 0; i < items.length; i += perPage) {
      pages.push(items.slice(i, i + perPage))
    }
  }

  return (
    <div
      ref={vpRef}
      tabIndex={active ? 0 : -1}
      aria-label={ariaLabel}
      className="trash-vp pointer-events-auto"
    >
      {error && (
        <div className="max-w-md pt-2">
          <LoadError message={error} onRetry={onRetry} inCard />
        </div>
      )}
      {!error && items && items.length > 0 && (
        <div
          className="trash-roll"
          style={{ transform: `translateY(${-safePage * PAGE_STEP_PX}px)` }}
        >
          {pages.map((pageItems, pIdx) => (
            <div
              key={pIdx}
              inert={pIdx !== safePage ? true : undefined}
              className="trash-page-grid"
              style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            >
              {pageItems.map((item, idxInPage) => {
                const index = pIdx * perPage + idxInPage
                const title = item.title.trim() || 'Không có tiêu đề'
                return (
                  <TrashMiniCard
                    key={item.id}
                    item={item}
                    index={index}
                    kind={kind}
                    title={title}
                    now={now}
                    isFirst={active && index === 0}
                    onOpen={(it, el) => onOpen(it, kind, title, el)}
                  />
                )
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
