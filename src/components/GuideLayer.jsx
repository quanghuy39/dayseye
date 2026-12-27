// Lớp vẽ chỉ dẫn trong web (portal ra document.body):
// - 4 tấm trong suốt chặn chạm quanh chỗ sáng, chính chỗ sáng nhận chạm và kéo thật.
// - 1 khung sáng vàng dùng box-shadow vẽ vùng tối xung quanh (pointer-events: none).
// - Tự đo lại vị trí liên tục, tự cuộn tới chỗ ngoài khung nhìn, 3 giây không thấy thì tự bỏ qua.
// - Tự ẩn khi có <dialog open>, đang gõ trong ô chữ, hoặc khu vườn đang quay.
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useGuide } from '../lib/GuideContext.jsx'
import Button from './Button.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import { FlowerIcon } from './Flower.jsx'

function isTypingElement(el) {
  if (!el || el === document.body) return false
  const tag = el.tagName?.toLowerCase()
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true
  if (el.isContentEditable) return true
  return Boolean(el.closest?.('[contenteditable="true"]'))
}

function isAnyDialogOpen() {
  return Boolean(document.querySelector('dialog[open]'))
}

function isPanoramaMoving() {
  return Boolean(document.querySelector('.home-stage[data-view="moving"]'))
}

function findTarget(name) {
  if (!name) return null
  const list = document.querySelectorAll(`[data-guide="${name}"]`)
  for (const el of list) {
    const r = el.getBoundingClientRect()
    if (r.width > 0 && r.height > 0) return el
  }
  return null
}

function placeCard(rect, cardEl, sidePref, soft) {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const isPhone = vw < 768
  const cw = cardEl?.offsetWidth || 318
  const ch = cardEl?.offsetHeight || 168
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

  if (soft) {
    // Khung data-guide="letter-paper" dùng display: contents nên phải đo phần tử con của nó.
    const paper = document.querySelector('[data-guide="paper"], [data-guide="letter-paper"] > *')
    const pr = paper?.getBoundingClientRect()
    const tx = pr ? clamp(pr.left + pr.width / 2 - cw / 2, 12, vw - cw - 12) : clamp(vw / 2 - cw / 2, 12, vw - cw - 12)
    const ty = pr ? clamp(pr.bottom - ch - 12, 12, vh - ch - 12) : clamp(rect.bottom + 18, 12, vh - ch - 12)
    return { tx, ty, ax: 0, ay: 0, showArrow: false }
  }

  let tx, ty, ax, ay
  if (!isPhone && sidePref !== 'v' && rect.right + cw + 34 < vw) {
    tx = rect.right + 20
    ty = clamp(rect.top + rect.height / 2 - ch / 2, 12, vh - ch - 12)
    ax = -8
    ay = clamp(rect.top + rect.height / 2 - ty - 9, 20, ch - 38)
  } else if (!isPhone && sidePref !== 'v' && rect.left - cw - 34 > 250) {
    tx = rect.left - cw - 20
    ty = clamp(rect.top + rect.height / 2 - ch / 2, 12, vh - ch - 12)
    ax = cw - 10
    ay = clamp(rect.top + rect.height / 2 - ty - 9, 20, ch - 38)
  } else {
    const putAbove = rect.top - ch - 24 > 8
    tx = clamp(rect.left + rect.width / 2 - cw / 2, 12, vw - cw - 12)
    ty = putAbove ? rect.top - ch - 20 : Math.min(rect.bottom + 20, vh - ch - 12)
    ax = clamp(rect.left + rect.width / 2 - tx - 9, 24, cw - 42)
    ay = putAbove ? ch - 10 : -8
  }
  return { tx, ty, ax, ay, showArrow: true }
}

export default function GuideLayer() {
  const {
    guideState,
    clearGuide,
    startNewUserTour,
    skipNewWelcome,
    runStepTour,
  } = useGuide()
  const { active, dialog, steps } = guideState

  const holeRef = useRef(null)
  const cardRef = useRef(null)
  const [rect, setRect] = useState(null)
  const [hidden, setHidden] = useState(false)
  const [nudgeTick, setNudgeTick] = useState(0)
  const scrolledKeyRef = useRef('')

  // Hộp thoại chào người mới / hộp bổ sung tài khoản cũ / hộp kết thúc.
  const dialogNode = dialog ? (
    <Dialog
      title={dialog.title}
      onClose={() => {
        if (dialog.kind === 'welcome') skipNewWelcome()
        else clearGuide()
      }}
    >
      <div className="flex flex-col items-center gap-2 text-center">
        <FlowerIcon
          flower={dialog.kind === 'existing' ? 'mai' : 'cuc'}
          color={dialog.kind === 'existing' ? '#C6B5F5' : '#FDBB2E'}
          face={dialog.kind === 'existing' ? 'nhe' : 'cuoi'}
          size={76}
        />
        <p className="text-ink-soft">{dialog.text}</p>
      </div>
      <DialogButtons>
        {dialog.cancelLabel && (
          <Button
            onClick={() => {
              if (dialog.kind === 'welcome') skipNewWelcome()
              else clearGuide()
            }}
          >
            {dialog.cancelLabel}
          </Button>
        )}
        <Button
          kind="main"
          autoFocus
          onClick={() => {
            if (dialog.kind === 'welcome') startNewUserTour()
            else if (dialog.kind === 'existing') runStepTour('intro-tour', steps)
            else clearGuide()
          }}
        >
          {dialog.confirmLabel || 'Xong'}
        </Button>
      </DialogButtons>
    </Dialog>
  ) : null

  // Đo lại vị trí phần tử cần chiếu sáng mỗi khung hình.
  useEffect(() => {
    if (!active) {
      setRect(null)
      setHidden(false)
      scrolledKeyRef.current = ''
      return
    }

    let rafId = 0
    let missingSince = null
    let targetEl = null
    let detachListener = null

    const attachCompletion = (el) => {
      if (detachListener) detachListener()
      if (active.soft) return
      if (active.on === 'drag') {
        let startPt = null
        const onDown = (e) => { startPt = [e.clientX, e.clientY] }
        const onMove = (e) => {
          if (!startPt) return
          if (Math.hypot(e.clientX - startPt[0], e.clientY - startPt[1]) > 6) {
            startPt = null
            active.onAction?.()
          }
        }
        const onUp = () => { startPt = null }
        el.addEventListener('pointerdown', onDown)
        window.addEventListener('pointermove', onMove)
        window.addEventListener('pointerup', onUp)
        detachListener = () => {
          el.removeEventListener('pointerdown', onDown)
          window.removeEventListener('pointermove', onMove)
          window.removeEventListener('pointerup', onUp)
        }
      } else {
        const onClick = () => {
          if (active.target === 'paper') return
          setTimeout(() => active.onAction?.(), 80)
        }
        el.addEventListener('click', onClick, { once: true })
        detachListener = () => el.removeEventListener('click', onClick)
      }
    }

    const measure = () => {
      const shouldHide = isAnyDialogOpen() || isPanoramaMoving() || (!active.soft && isTypingElement(document.activeElement))
      setHidden(shouldHide)
      if (shouldHide) {
        rafId = requestAnimationFrame(measure)
        return
      }

      const el = findTarget(active.target)
      if (!el) {
        if (missingSince === null) missingSince = performance.now()
        if (performance.now() - missingSince > 3000) {
          ;(active.onTimeout ?? active.onLater)?.()
          return
        }
        setRect(null)
        rafId = requestAnimationFrame(measure)
        return
      }

      missingSince = null
      if (el !== targetEl) {
        targetEl = el
        attachCompletion(el)
      }

      const r = el.getBoundingClientRect()
      // Tự cuộn tới nếu TÂM của phần tử nằm ngoài khung nhìn (tránh món chỉ ló một mép ở màn hình hẹp).
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      const key = `${active.id ?? active.target}`
      if (scrolledKeyRef.current !== key && (cx < 12 || cx > window.innerWidth - 12 || cy < 12 || cy > window.innerHeight - 12)) {
        scrolledKeyRef.current = key
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' })
      }

      const pad = active.pad ?? 8
      setRect({
        left: r.left - pad,
        top: r.top - pad,
        width: r.width + pad * 2,
        height: r.height + pad * 2,
        right: r.right + pad,
        bottom: r.bottom + pad,
      })

      rafId = requestAnimationFrame(measure)
    }

    rafId = requestAnimationFrame(measure)
    return () => {
      cancelAnimationFrame(rafId)
      if (detachListener) detachListener()
    }
  }, [active])

  // Bàn phím: Esc bỏ qua, Tab xoay vòng trong vùng sáng và thẻ.
  useEffect(() => {
    if (!active || hidden) return
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        active.onQuit?.()
        return
      }
      if (event.key === 'Tab' && cardRef.current) {
        const focusables = [...cardRef.current.querySelectorAll('button:not([disabled])')]
        const targetEl = findTarget(active.target)
        if (targetEl && (targetEl.matches('button,a,input,textarea,[tabindex]') || targetEl.querySelector('button,a'))) {
          const inner = targetEl.matches('button,a,input,textarea,[tabindex]') ? targetEl : targetEl.querySelector('button,a')
          if (inner) focusables.unshift(inner)
        }
        if (focusables.length === 0) return
        const idx = focusables.indexOf(document.activeElement)
        if (idx === -1) {
          event.preventDefault()
          focusables[0].focus()
        } else if (event.shiftKey && idx === 0) {
          event.preventDefault()
          focusables.at(-1).focus()
        } else if (!event.shiftKey && idx === focusables.length - 1) {
          event.preventDefault()
          focusables[0].focus()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [active, hidden])

  const nudge = () => setNudgeTick((n) => n + 1)

  if (!dialogNode && (!active || !rect || hidden)) return null

  const cardPos = active && rect ? placeCard(rect, cardRef.current, active.side, active.soft) : null
  const isSoft = Boolean(active?.soft)

  return createPortal(
    <>
      {dialogNode}
      {active && rect && !hidden && (
        <div className="guide-portal" data-guide-step={active.target} aria-live="polite">
          {/* 4 tấm trong suốt chặn chạm quanh chỗ sáng; riêng bước hai dấu chấm để người dùng vuốt ngang sang khu vườn. */}
          {!isSoft && active.target !== 'dots' && (
            <>
              <div className="guide-shield" style={{ top: 0, left: 0, right: 0, height: Math.max(0, rect.top) }} onClick={nudge} />
              <div className="guide-shield" style={{ top: Math.max(0, rect.bottom), left: 0, right: 0, bottom: 0 }} onClick={nudge} />
              <div className="guide-shield" style={{ top: Math.max(0, rect.top), left: 0, width: Math.max(0, rect.left), height: Math.max(0, rect.height) }} onClick={nudge} />
              <div className="guide-shield" style={{ top: Math.max(0, rect.top), left: Math.max(0, rect.right), right: 0, height: Math.max(0, rect.height) }} onClick={nudge} />
            </>
          )}

          {/* Khung sáng vàng + vùng tối bằng box-shadow, không nhận chạm */}
          <div
            ref={holeRef}
            key={nudgeTick}
            className={`guide-hole ${isSoft ? 'guide-hole-soft' : ''} ${nudgeTick > 0 ? 'guide-nudge' : ''}`}
            style={{
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
              borderRadius: active.round ?? 22,
            }}
          />

          {/* Thẻ chỉ dẫn */}
          <div
            ref={cardRef}
            role="dialog"
            aria-label="Chỉ dẫn"
            className="guide-tip"
            style={{ left: cardPos.tx, top: cardPos.ty }}
          >
            {cardPos.showArrow && (
              <span className="guide-arrow" style={{ left: cardPos.ax, top: cardPos.ay }} aria-hidden="true" />
            )}
            <div className="grid grid-cols-[44px_1fr] gap-3">
              <FlowerIcon flower="cuc" color="#fdbb2e" face="cuoi" size={44} />
              <div>
                {active.isNew && (
                  <span className="mb-1 inline-block rounded-full bg-brand px-2.5 py-0.5 text-[13px] font-bold text-on-brand">
                    Mới mở
                  </span>
                )}
                <h3 className="text-[17px] leading-[1.3] font-bold text-ink">{active.title}</h3>
                <p className="mt-1 text-[15px] leading-[1.45] text-ink-soft">{active.text}</p>
              </div>
            </div>
            <div className="mt-2 flex min-h-11 items-center justify-between gap-2">
              <span className="flex gap-1.5" aria-hidden="true">
                {active.of > 1 &&
                  Array.from({ length: active.of }, (_, i) => (
                    <i
                      key={i}
                      className={`block h-2 rounded-full ${
                        i === (active.step ?? 1) - 1 ? 'w-5 bg-brand' : 'w-2 bg-line'
                      }`}
                    />
                  ))}
              </span>
              <span className="flex shrink-0 items-center">
                {active.of > 1 && (
                  <button
                    type="button"
                    onClick={() => active.onQuit?.()}
                    className="min-h-11 rounded-full px-2.5 text-sm font-semibold whitespace-nowrap text-ink-soft hover:bg-selected"
                  >
                    Bỏ qua hết
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => active.onLater?.()}
                  className="min-h-11 rounded-full px-2.5 text-sm font-semibold whitespace-nowrap text-ink hover:bg-selected"
                >
                  {active.laterLabel || 'Để sau'}
                </button>
              </span>
            </div>
          </div>
        </div>
      )}
    </>,
    document.body,
  )
}
