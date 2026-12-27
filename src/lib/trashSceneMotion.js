// Chuyển động cảnh vườn mùa thu cho trang "Đã xóa gần đây" (mục 2.28):
// lá rơi, gió thổi giấy/thư/lá, kéo giỏ hứng tối đa 12 lá, sóc hoảng hốt, chạm cây rung lá.
// Một vòng requestAnimationFrame duy nhất, dừng hẳn khi ẩn tab hoặc rời trang.
import { isMotionReduced } from './scenePlay.js'

const TINT = ['#d9745d', '#fdbb2e', '#c9573a', '#e8963a']
const LEAF_PATH = 'M0 0C-12 -8 -11 -24 0 -33C11 -24 12 -8 0 0z'
const FULL_BASKET = 12
const SVG_NS = 'http://www.w3.org/2000/svg'

const CROWN = [
  [124, -300, 54, 1],
  [-122, -296, 56, 2],
  [56, -352, 68, 0],
  [-52, -350, 70, 1],
  [-84, -246, 74, 0],
  [86, -244, 76, 2],
  [0, -286, 94, 3],
]
const TUFT_CIRCLES = [
  [-38, -337, 17, 0],
  [42, -338, 18, 2],
  [-14, -331, 18, 1],
  [17, -332, 19, 0],
]

const leafSvg = (t) => `<path d="${LEAF_PATH}" fill="${TINT[t % 4]}"/><path d="M0 5V-24" stroke="#74443a" stroke-width="1.6"/>`
const PAGE_SVG = '<path d="M-17 -23H9L17 -15V23H-17z" fill="#fffdf6"/><path d="M9 -23V-15H17z" fill="#e3d6b4"/><path d="M-11 -12H4M-11 -4H11M-11 4H11M-11 12H5" stroke="#b9ae93" stroke-width="2" stroke-linecap="round"/>'
const ENV_SVG = '<rect x="-25" y="-17" width="50" height="34" rx="4" fill="#fff1cf"/><path d="M-25 -14L0 5L25 -14" fill="#ffe09a" stroke="#d9b978" stroke-width="1.6"/><circle cy="5" r="5" fill="#74443a"/>'
const SQUIRREL_SVG = '<g id="trash-sqb"><path d="M34 30C78 26 84 -34 52 -52C34 -62 22 -44 34 -34C48 -24 40 0 24 8z" fill="#a9643f"/><path d="M46 -44l12 -8M56 -28l13 -4M57 -10l13 3" stroke="#a9643f" stroke-width="5" stroke-linecap="round"/><ellipse cy="26" rx="27" ry="32" fill="#c07a40"/><ellipse cy="34" rx="16" ry="22" fill="#f9dcae"/><path d="M-26 -34L-31 -62L-10 -48zM26 -34L31 -62L10 -48z" fill="#c07a40"/><circle cy="-20" r="31" fill="#c07a40"/><ellipse cy="-8" rx="20" ry="16" fill="#f9dcae"/><circle cx="-13" cy="-26" r="12" fill="#fff"/><circle cx="13" cy="-26" r="14" fill="#fff"/><circle cx="-11" cy="-24" r="3.4"/><circle cx="10" cy="-28" r="3"/><path d="M-26 -44l12 -4M28 -48l-12 -3" stroke="#74443a" stroke-width="3.4" stroke-linecap="round"/><ellipse cy="-11" rx="4" ry="3" fill="#54322b"/><ellipse cy="2" rx="8" ry="9.5" fill="#74443a"/><path d="M-4 -6.5h8v7h-8z" fill="#fff"/><path d="M0 -6.5v7" stroke="#d8cfb4" stroke-width="1"/><ellipse cx="-27" cy="-3" rx="8" ry="10" fill="#a9643f"/><ellipse cx="27" cy="-3" rx="8" ry="10" fill="#a9643f"/><path d="M-42 -44q-5 6 0 10q5 -4 0 -10zM-46 -20q-4 5 0 8q4 -3 0 -8z" fill="#8fd3f4"/></g>'

export function mountTrashScene(svg, initialState) {
  let state = {
    tab: initialState.tab === 'thu' ? 'thu' : 'nhat-ky',
    entryCount: initialState.entryCount ?? 0,
    letterCount: initialState.letterCount ?? 0,
  }
  let width = 1200
  let height = 560
  let small = false
  let tree = { x: 1000, y: 480, s: 1 }
  let bx = 360
  let by = 0
  let caught = 0
  let leaves = []
  let ground = { w: 0, en: -1, ln: -1, list: [] }
  let basketDrag = null
  let windDrag = null
  let rafId = 0
  let last = 0
  let spawn = 0
  let destroyed = false
  const timers = new Set()

  const schedule = (fn, ms) => {
    const id = setTimeout(() => {
      timers.delete(id)
      if (!destroyed) fn()
    }, ms)
    timers.add(id)
    return id
  }

  const getGroundY = (x) => height - (small ? 84 : 92) + Math.sin((x / width) * 6) * 7
  const getBasketScale = () => (small ? 0.68 : 0.88)
  const getBasketBaseY = () => height - (small ? 96 : 34)
  const getMinBasketX = () => (small ? 54 : 300)
  const slideTransform = (tab) => (tab === state.tab ? 'translateX(0px)' : `translateX(${tab === 'nhat-ky' ? -width : width}px)`)

  function putGroundItem(o) {
    o.el?.setAttribute('transform', `translate(${o.x} ${o.y + o.h}) rotate(${o.r}) scale(${o.k})`)
  }

  function placeBasket() {
    const basket = svg.querySelector('#trash-basket')
    if (!basket) return
    basket.setAttribute('transform', `translate(${bx} ${getBasketBaseY() + by}) scale(${getBasketScale()})`)
  }

  function renderHeap() {
    const heap = svg.querySelector('#trash-heap')
    const bk = svg.querySelector('#trash-bk')
    if (!heap || !bk) return
    heap.innerHTML = Array.from({ length: caught }, (_, i) => {
      const r = i < 5 ? 0 : i < 9 ? 1 : 2
      const n = [5, 4, 3][r]
      const c = i - [0, 5, 9][r]
      return `<g transform="translate(${(c - (n - 1) / 2) * 24} ${-50 - r * 15}) rotate(${((i * 47) % 80) - 40}) scale(1.05)">${leafSvg(i)}</g>`
    }).join('')
    bk.classList.toggle('full', caught >= FULL_BASKET)
  }

  function once(el, cls, ms) {
    if (!el || isMotionReduced()) return
    el.classList.remove(cls)
    void el.getBoundingClientRect()
    el.classList.add(cls)
    schedule(() => el.classList.remove(cls), ms)
  }

  function addLeaf(x, y, vx = 0, vy = 0, st = 'fall') {
    const onGround = leaves.filter((l) => l.st === 'ground')
    const cap = small ? 14 : 26
    if (onGround.length > cap) onGround[0].st = 'die'
    leaves.push({
      x,
      y,
      vx,
      vy,
      r: Math.random() * 360,
      vr: (Math.random() - 0.5) * 4,
      t: leaves.length + Math.floor(Math.random() * 4),
      st,
      p: Math.random() * 6,
      k: (small ? 0.62 : 0.82) + Math.random() * 0.2,
      o: 1,
      rest: Math.random() * 36,
      el: null,
      soft: 0,
    })
  }

  function buildScene() {
    width = svg.parentElement?.clientWidth || window.innerWidth || 1200
    height = 560
    small = width < 768
    const s = small ? 0.58 : 0.98
    tree = {
      x: small ? width - 62 : width - Math.max(150, width / 2 - 450),
      y: height - (small ? 132 : 78),
      s,
    }
    const homeX = small ? 78 : Math.max(368, width / 2 - 390)
    if (!basketDrag) {
      bx = Math.max(getMinBasketX(), Math.min(width - 54, homeX))
      by = 0
    }
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`)

    const curve = (y, a, f, q) => {
      let p = `M0 ${height}`
      for (let x = 0; x <= width + 30; x += 30) {
        p += `L${x} ${y + Math.sin((x / width) * f + q) * a}`
      }
      return `${p}L${width} ${height}Z`
    }

    const eN = Math.min(10, Math.max(0, state.entryCount))
    const lN = Math.min(10, Math.max(0, state.letterCount))
    if (ground.w !== width || ground.en !== eN || ground.ln !== lN) {
      const mk = (t, count, k) =>
        Array.from({ length: count }, (_, i) => {
          const minX = small ? 48 : 300
          const maxSpan = Math.max(120, width - minX - (small ? 60 : 120))
          return {
            t,
            x: minX + ((i * 0.618 + 0.13 + k * 0.05) % 1) * maxSpan,
            y: height - (small ? 110 : 54) + ((i * 37 + k * 11) % 36),
            r: ((i * 53) % 70) - 35,
            h: 0,
            vx: 0,
            vh: 0,
            vr: 0,
            k: small ? 0.72 : 0.95,
            el: null,
          }
        })
      ground = { w: width, en: eN, ln: lN, list: [...mk('nhat-ky', eN, 0), ...mk('thu', lN, 1)] }
    }

    const itemsHtml = ['nhat-ky', 'thu']
      .map(
        (t) =>
          `<g class="trash-gi" data-g="${t}" style="transform:${slideTransform(t)}">${ground.list
            .filter((o) => o.t === t)
            .map(() => `<g>${t === 'nhat-ky' ? PAGE_SVG : ENV_SVG}</g>`)
            .join('')}</g>`,
      )
      .join('')

    const g1Y = small ? height - 196 : height - 160
    const g2Y = small ? height - 154 : height - 118
    const g3Y = small ? height - 126 : height - 84

    svg.innerHTML = `<path d="${curve(g1Y, 22, 5, 0)}" fill="var(--trash-g1)"/>
<path d="${curve(g2Y, 14, 7, 2)}" fill="var(--trash-g2)"/>
<g id="trash-tree" transform="translate(${tree.x} ${tree.y}) scale(${s})" style="cursor:pointer">
  <g id="trash-crown">
    <path d="M-24 0C-12 -80 -20 -150 -14 -230H14C20 -150 12 -80 26 0z" fill="#74443a"/>
    <path d="M-10 -150L-62 -226M10 -170L60 -232" stroke="#74443a" stroke-width="13" stroke-linecap="round"/>
    ${CROWN.map(([cx, cy, r, t]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${TINT[t]}"/>`).join('')}
    <g transform="translate(4 -352) scale(0.62)"><g id="trash-sq">${SQUIRREL_SVG}</g></g>
    <g id="trash-tuft">${TUFT_CIRCLES.map(([cx, cy, r, t]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${TINT[t]}"/>`).join('')}</g>
    <g transform="translate(0 -292)" stroke="#54322b" fill="none" stroke-width="5" stroke-linecap="round">
      <path d="M-30 -4q8 8 16 0M14 -4q8 8 16 0M-12 14q12 12 24 0"/>
    </g>
  </g>
</g>
<path d="${curve(g3Y, 8, 6, 1)}" fill="var(--trash-g3)"/>
<g id="trash-items">${itemsHtml}</g>
<g id="trash-lv"></g>
<g id="trash-basket" data-guide="trash-basket" style="cursor:grab">
  <g id="trash-bk">
    <path d="M-66 -52C-60 -124 60 -124 66 -52" fill="none" stroke="#74443a" stroke-width="8"/>
    <g id="trash-heap"></g>
    <path d="M-74 -54H74L60 0H-60z" fill="#a9643f"/>
    <path d="M-69 -36H69M-64 -18H64" stroke="#74443a" stroke-width="4"/>
    <rect x="-80" y="-62" width="160" height="14" rx="7" fill="#74443a"/>
  </g>
</g>
<g id="trash-gu"></g>`

    leaves.forEach((l) => {
      l.el = null
    })
    const itemEls = svg.querySelectorAll('.trash-gi > g')
    ground.list.forEach((o, i) => {
      o.el = itemEls[i] ?? null
      putGroundItem(o)
    })
    renderHeap()
    placeBasket()
  }

  function burstBasket() {
    const baseY = getBasketBaseY() - 56
    for (let i = 0; i < caught; i++) {
      addLeaf(bx + (Math.random() - 0.5) * 70, baseY, (Math.random() - 0.5) * 17, -7 - Math.random() * 7, 'wind')
    }
    caught = 0
    renderHeap()
    once(svg.querySelector('#trash-bk'), 'wob', 500)
    schedule(() => {
      const sq = svg.querySelector('#trash-sq')
      const crown = svg.querySelector('#trash-crown')
      if (!sq || !crown) return
      crown.classList.add('sqo')
      sq.classList.add('out')
      schedule(() => {
        svg.querySelector('#trash-sq')?.classList.remove('out')
        schedule(() => svg.querySelector('#trash-crown')?.classList.remove('sqo'), 200)
      }, 2700)
    }, 180)
  }

  function step(t) {
    rafId = 0
    if (destroyed || document.hidden || isMotionReduced()) return
    const dt = last ? Math.min(3, (t - last) / 16.7) : 1
    last = t

    spawn -= dt
    if (spawn < 0) {
      spawn = small ? 95 : 62
      const a = Math.random()
      addLeaf(a < 0.6 ? tree.x + (Math.random() - 0.5) * 280 * tree.s : Math.random() * width, a < 0.6 ? tree.y - 260 * tree.s : -20)
    }

    const box = svg.querySelector('#trash-lv')
    if (box) {
      const bs = getBasketScale()
      const baseY = getBasketBaseY()
      for (const l of leaves) {
        if (l.st === 'fall') {
          l.p += 0.035 * dt
          l.vx += (Math.sin(l.p) * 1.1 - l.vx) * 0.04 * dt
          l.vy += (1.25 - l.vy) * 0.05 * dt
          l.x += l.vx * dt
          l.y += l.vy * dt
          l.r += (l.vx * 1.6 + l.vr * 0.3) * dt
          const top = baseY + by - 60 * bs
          if (caught < FULL_BASKET && l.vy > 0 && Math.abs(l.x - bx) < 74 * bs && Math.abs(l.y - top) < 14) {
            caught += 1
            renderHeap()
            l.st = 'gone'
            continue
          }
          if (l.y > getGroundY(l.x) + l.rest - (small ? 54 : 0) && l.vy > 0) {
            l.st = 'ground'
            l.vx = 0
            l.vy = 0
          }
        } else if (l.st === 'wind') {
          l.vy += (l.soft ? 0.03 : 0.11) * dt
          l.vx *= 0.985 ** dt
          l.x += l.vx * dt
          l.y += l.vy * dt
          l.r += (l.soft ? l.vx * 1.5 : l.vx * 2.4 + 4) * dt
          if (l.vy > 0 && l.y > getGroundY(l.x) + l.rest - (small ? 54 : 0)) {
            l.st = 'ground'
            l.soft = 0
          }
        } else if (l.st === 'die') {
          l.o -= 0.03 * dt
          if (l.o <= 0) l.st = 'gone'
        }
        if (l.x < -60 || l.x > width + 60) l.st = 'gone'
        if (!l.el) {
          l.el = document.createElementNS(SVG_NS, 'g')
          l.el.innerHTML = leafSvg(l.t)
          box.append(l.el)
        }
        l.el.setAttribute('transform', `translate(${l.x} ${l.y}) rotate(${l.r}) scale(${l.k})`)
        if (l.o < 1) l.el.setAttribute('opacity', String(l.o))
      }

      for (const o of ground.list) {
        if (o.h < 0 || o.vh < 0) {
          o.vh += 0.045 * dt
          o.h += o.vh * dt
          o.x = Math.max(24, Math.min(width - 24, o.x + o.vx * dt))
          o.r += o.vr * dt
          if (o.h >= 0) {
            o.h = 0
            o.vh = 0
            o.vx = 0
            o.vr = 0
          }
          putGroundItem(o)
        }
      }

      leaves = leaves.filter((l) => {
        if (l.st === 'gone') {
          l.el?.remove()
          return false
        }
        return true
      })
    }

    if (!basketDrag && by) {
      by *= 0.82 ** dt
      if (Math.abs(by) < 0.5) by = 0
      placeBasket()
    }

    startLoop()
  }

  function startLoop() {
    if (destroyed || rafId || document.hidden || isMotionReduced()) return
    rafId = requestAnimationFrame(step)
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
    last = 0
  }

  function getPoint(e) {
    const r = svg.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }

  function onPointerDown(e) {
    if (isMotionReduced()) return
    const [x, y] = getPoint(e)
    if (e.target.closest('#trash-basket')) {
      basketDrag = { dx: x - bx, dy: y - by, x, y, mv: false }
      svg.setPointerCapture?.(e.pointerId)
    } else if (e.target.closest('#trash-tree')) {
      once(svg.querySelector('#trash-crown'), 'shk', 700)
      for (let i = 0; i < 7; i++) {
        addLeaf(tree.x + (Math.random() - 0.5) * 300 * tree.s, tree.y - (220 + Math.random() * 120) * tree.s)
      }
    } else if (y > height - (small ? 240 : 190)) {
      windDrag = { x, y, t: 0 }
      svg.setPointerCapture?.(e.pointerId)
    }
  }

  function onPointerMove(e) {
    const [x, y] = getPoint(e)
    if (basketDrag) {
      if (Math.hypot(x - basketDrag.x, y - basketDrag.y) > 6) basketDrag.mv = true
      if (basketDrag.mv) {
        bx = Math.max(getMinBasketX(), Math.min(width - 54, x - basketDrag.dx))
        by = Math.max(-190, Math.min(0, y - basketDrag.dy))
        placeBasket()
      }
    } else if (windDrag && !isMotionReduced()) {
      const vx = x - windDrag.x
      const now = performance.now()
      const hitLine = height - (small ? 260 : 210)
      if (y > hitLine && Math.abs(vx) > 1) {
        for (const l of leaves) {
          if (l.st !== 'gone' && Math.hypot(l.x - x, (l.y - y) * 0.8) < (small ? 80 : 125)) {
            l.st = 'wind'
            l.vx = Math.max(-2.6, Math.min(2.6, l.vx + vx * 0.05))
            l.vy = Math.min(l.vy, -0.5 - Math.random() * Math.min(1.1, Math.abs(vx) * 0.06))
            l.soft = 1
          }
        }
        for (const o of ground.list) {
          if (o.t === state.tab && Math.hypot(o.x - x, (o.y + o.h - y) * 0.8) < (small ? 70 : 105)) {
            o.vx = Math.max(-1.9, Math.min(1.9, o.vx + vx * 0.035))
            o.vh = Math.min(o.vh, -0.45 - Math.random() * 0.55)
            o.vr = o.vx * 0.7
          }
        }
      }
      if (Math.abs(vx) > 4 && now - windDrag.t > 260) {
        windDrag.t = now
        const g = document.createElementNS(SVG_NS, 'path')
        g.setAttribute('class', 'trash-gust')
        g.setAttribute('d', 'M-70 0C-30 -18 0 12 40 -4C66 -16 60 -34 46 -30')
        g.setAttribute('transform', `translate(${x} ${y - 10 - Math.random() * 30}) scale(${vx > 0 ? 1 : -1} 1)`)
        svg.querySelector('#trash-gu')?.append(g)
        schedule(() => g.remove(), 1100)
      }
      windDrag.x = x
      windDrag.y = y
    }
  }

  function onPointerUp() {
    if (basketDrag) {
      const drag = basketDrag
      basketDrag = null
      if (!drag.mv) {
        if (caught >= FULL_BASKET) burstBasket()
        else once(svg.querySelector('#trash-bk'), 'wob', 500)
      }
    }
    windDrag = null
  }

  function onTouchMove(e) {
    if ((basketDrag || windDrag) && e.cancelable) e.preventDefault()
  }

  function onVisibility() {
    if (document.hidden) stopLoop()
    else startLoop()
  }

  function onResize() {
    buildScene()
  }

  buildScene()
  startLoop()

  svg.addEventListener('pointerdown', onPointerDown)
  svg.addEventListener('pointermove', onPointerMove)
  svg.addEventListener('pointerup', onPointerUp)
  svg.addEventListener('pointercancel', onPointerUp)
  svg.addEventListener('touchmove', onTouchMove, { passive: false })
  document.addEventListener('visibilitychange', onVisibility)
  window.addEventListener('resize', onResize)

  return {
    update(next) {
      const prevTab = state.tab
      const prevE = state.entryCount
      const prevL = state.letterCount
      state = {
        tab: next.tab === 'thu' ? 'thu' : 'nhat-ky',
        entryCount: next.entryCount ?? 0,
        letterCount: next.letterCount ?? 0,
      }
      if (Math.min(10, prevE) !== Math.min(10, state.entryCount) || Math.min(10, prevL) !== Math.min(10, state.letterCount)) {
        buildScene()
      } else if (prevTab !== state.tab) {
        svg.querySelectorAll('.trash-gi').forEach((g) => {
          g.style.transform = slideTransform(g.dataset.g)
        })
      }
    },
    destroy() {
      destroyed = true
      stopLoop()
      for (const id of timers) clearTimeout(id)
      timers.clear()
      svg.removeEventListener('pointerdown', onPointerDown)
      svg.removeEventListener('pointermove', onPointerMove)
      svg.removeEventListener('pointerup', onPointerUp)
      svg.removeEventListener('pointercancel', onPointerUp)
      svg.removeEventListener('touchmove', onTouchMove)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', onResize)
    },
  }
}
