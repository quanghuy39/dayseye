// Chuyển động và vật lý dưới ao sen, lấy theo hàm pond/draw/water/physics/tick/spray/poke/drop
// trong docs/mau-giao-dien/giai-doan-9/hat-giong-cua-hang.html.
// Có hàm destroy() dừng toàn bộ requestAnimationFrame/timer/listener khi rời trang hoặc ẩn tab.
import { getPondItemSvg, pondBushSvg } from '../components/PondItemArt.jsx'
import { POND_GOOD_BY_KIND } from './pondItems.js'
import { isMotionReduced } from './scenePlay.js'

const SVG_NS = 'http://www.w3.org/2000/svg'
const DX = 14
const rr = (a, b) => a + Math.random() * (b - a)

// Hash ổn định từ UUID để các phụ kiện có độ lệch nhỏ cố định.
function idHash(id) {
  let h = 0
  const s = String(id ?? '')
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

export function createPondMotion(svg, { width: W, height: H, isNight, onMoveDecor }) {
  const c = (day, night) => (isNight ? night : day)
  const sy = H * (W < 760 ? 0.24 : 0.25)
  const gy = H * 0.84
  const PK = Math.max(0.8, Math.min(1.25, W / 1100))

  const sand = (x) => gy - 8 + Math.sin((x / W) * 7.5 + 0.6) * 7 + Math.sin((x / W) * 17) * 3
  const nCols = Math.ceil(W / DX) + 2
  const hs = Array(nCols).fill(0)
  const vs = Array(nCols).fill(0)

  let last = 0
  let rafId = 0
  let destroyed = false
  let food = []
  let bits = []
  let pets = []
  let decor = []
  const timers = new Set()
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

  const later = (fn, ms) => {
    const id = setTimeout(() => {
      timers.delete(id)
      if (!destroyed) fn()
    }, ms)
    timers.add(id)
    return id
  }

  // Vẽ khung cảnh nền ao sen (trời, mặt trời/trăng, đồi, bụi hoa, ánh sáng, cát, đá).
  let hills = ''
  for (let i = 0; i < 7; i++) {
    hills += `<g transform="translate(${W * (i / 6)} ${sy + 4}) scale(${0.9 * PK})">${pondBushSvg(isNight)}</g>`
  }
  let sd = `M0 ${H}`
  for (let x = 0; x <= W + 20; x += 20) sd += `L${x} ${sand(x)}`
  sd += `L${W + 20} ${H}z`

  svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
  svg.innerHTML = `<defs>
    <linearGradient id="pond-wt" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c('#8fdde2', '#2f7088')}"/>
      <stop offset=".45" stop-color="${c('#4fb3cd', '#1d4f6d')}"/>
      <stop offset="1" stop-color="${c('#2a7fa6', '#10304a')}"/>
    </linearGradient>
    <linearGradient id="pond-ry" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="${c(0.34, 0.14)}"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="${c('#cbe4e6', '#1d2a40')}"/>
  <circle cx="${W * (W < 760 ? 0.86 : 0.66)}" cy="${sy * (W < 760 ? 0.52 : 0.36)}" r="${sy * 0.24}" fill="${c('#fdbb2e', '#fbefc9')}"/>
  <path d="M0 ${sy}V${sy * 0.72}Q${W * 0.3} ${sy * 0.45} ${W * 0.6} ${sy * 0.7}T${W} ${sy * 0.62}V${sy}z" fill="${c('#9fbe5a', '#2a4256')}"/>
  ${hills}
  <g id="pond-water">
    <path id="pond-wb" fill="url(#pond-wt)"/>
    ${[0.08, 0.3, 0.52, 0.76]
      .map(
        (x, i) =>
          `<path class="pond-glint" style="animation-duration:${6 + i}s" d="M${W * x} ${sy}h${W * 0.07}l${-W * 0.12} ${H * 0.6}h${-W * 0.1}z" fill="url(#pond-ry)"/>`,
      )
      .join('')}
    <path d="${sd}" fill="${c('#ead7a4', '#54637a')}"/>
    <path d="M0 ${gy + 34}Q${W * 0.3} ${gy + 8} ${W * 0.6} ${gy + 34}T${W} ${gy + 24}V${H}H0z" fill="${c('#dcc48a', '#465469')}"/>
    ${[0.05, 0.35, 0.63, 0.95]
      .map(
        (x, i) =>
          `<ellipse cx="${W * x}" cy="${gy + 10}" rx="${(34 + (i % 2) * 18) * PK}" ry="${18 * PK}" fill="${c('#a9b8b2', '#3d4c61')}"/><ellipse cx="${W * x - 8}" cy="${gy + 3}" rx="${16 * PK}" ry="${6 * PK}" fill="#fff" opacity=".18"/>`,
      )
      .join('')}
  </g>
  <path id="pond-wl" fill="none" stroke="${c('#d8f7f7', '#5fa6bb')}" stroke-width="7" opacity=".9" pointer-events="none"/>
  <g id="pond-dec"></g><g id="pond-fd"></g><g id="pond-pt"></g><g id="pond-fx" pointer-events="none"></g>`

  const wlEl = svg.querySelector('#pond-wl')
  const wbEl = svg.querySelector('#pond-wb')
  const decLayer = svg.querySelector('#pond-dec')
  const fdLayer = svg.querySelector('#pond-fd')
  const ptLayer = svg.querySelector('#pond-pt')
  const fxLayer = svg.querySelector('#pond-fx')

  const surf = (x) => {
    const i = Math.max(0, Math.min(hs.length - 2, x / DX))
    const a = Math.floor(i)
    return sy + (hs[a] ?? 0) + ((hs[a + 1] ?? 0) - (hs[a] ?? 0)) * (i - a) + Math.sin(last / 900 + x / 85) * 2.6 + Math.sin(last / 1500 + x / 190) * 2
  }
  const slope = (x) => Math.atan2(surf(x + 16) - surf(x - 16), 32) * 57.3
  const push = (x, f, w = 3) => {
    const c0 = Math.round(x / DX)
    for (let i = -w; i <= w; i++) {
      if (vs[c0 + i] !== undefined) vs[c0 + i] += f * (1 - Math.abs(i) / (w + 1))
    }
  }
  const pt = (p) => {
    const g = POND_GOOD_BY_KIND[p.k]
    const x = p.x * W
    if (g.move === 'float' || g.move === 'top') return [x, surf(x) + 4 - (p.oy ?? 0)]
    if (g.move === 'walk') return [x, sand(x) + 22 * PK]
    if (g.move === 'put') return [x, sand(x) + (5 + (p.slot % 3) * 8) * PK - (p.oy ?? 0)]
    return [x, sy + 50 * PK + p.y * (gy - sy - 80 * PK)]
  }

  function water() {
    let d = ''
    for (let x = 0; x <= W + DX; x += DX) d += `${d ? 'L' : 'M'}${x} ${surf(x).toFixed(1)}`
    wlEl.setAttribute('d', d)
    wbEl.setAttribute('d', `${d}V${H}H0z`)
  }

  function createEntityEl(p, cl, layer) {
    const g = POND_GOOD_BY_KIND[p.k]
    const [x, y] = pt(p)
    const isDec = cl === 'dec'
    const el = document.createElementNS(SVG_NS, 'g')
    el.id = `pond-i-${p.id}`
    el.setAttribute(`data-${cl}`, p.id)
    el.setAttribute('transform', `translate(${x} ${y})`)
    el.style.cursor = isDec ? 'grab' : 'pointer'
    el.style.touchAction = 'none'
    if (isDec) {
      el.setAttribute('tabindex', '0')
      el.setAttribute('role', 'slider')
      el.setAttribute('aria-label', `Dời ${g.name}`)
      el.setAttribute('aria-valuemin', '4')
      el.setAttribute('aria-valuemax', '96')
      el.setAttribute('aria-valuenow', String(Math.round(p.x * 100)))
    }
    el.innerHTML = `<g class="f" transform="scale(${PK * p.dir} ${PK})">
      <g class="in">${isDec ? '<rect x="-30" y="-60" width="60" height="64" fill="transparent"/>' : '<circle r="30" fill="transparent"/>'}${getPondItemSvg(p.k, isNight)}</g>
    </g>
    ${isDec && g.move === 'put' ? `<ellipse class="md" cy="${4 * PK}" rx="${40 * PK}" ry="${8 * PK}" fill="${c('#e6d19c', '#505f75')}"/>` : ''}`
    layer.append(el)
    return el
  }

  function flushDecorSave(p) {
    if (!p) return
    p.pendingSave = false
    const nextX = Math.max(0.04, Math.min(0.96, Number(p.x.toFixed(4))))
    p.x = nextX
    p.el?.setAttribute('aria-valuenow', String(Math.round(nextX * 100)))
    if (typeof p.startX === 'number' && Math.abs(nextX - p.startX) > 0.004) {
      const prevX = p.startX
      p.startX = nextX
      onMoveDecor?.(p.id, nextX, prevX)
    } else {
      p.startX = nextX
    }
  }

  function flushAllPending() {
    for (const p of decor) {
      if (p.held || p.pendingSave) {
        p.held = false
        flushDecorSave(p)
      }
    }
  }

  // Chỉ thêm hình của món mới và bỏ hình của món đã cất hoặc bán; giữ nguyên các hình còn lại
  // để không bị mất focus bàn phím khi bấm mũi tên liên tiếp.
  function syncItems(dbItems) {
    const shown = dbItems.filter((item) => item.is_shown)
    const oldPets = new Map(pets.map((p) => [p.id, p]))
    const oldDecor = new Map(decor.map((p) => [p.id, p]))
    const nextPetIds = new Set()
    const nextDecorIds = new Set()
    const nextPets = []
    const nextDecor = []

    for (const item of shown) {
      const g = POND_GOOD_BY_KIND[item.kind]
      if (!g) continue
      const slot = idHash(item.id)
      if (g.role === 'animal') {
        nextPetIds.add(item.id)
        const prev = oldPets.get(item.id)
        if (prev) {
          nextPets.push(prev)
        } else {
          const rx = 0.12 + ((slot % 73) / 73) * (W >= 760 ? 0.56 : 0.76)
          const ry = 0.18 + (((slot >> 3) % 53) / 53) * 0.72
          const p = { id: item.id, k: item.kind, x: rx, y: ry, tx: rx, ty: ry, dir: slot % 2 ? 1 : -1, wait: 0, fast: 0, slot, hide: 0 }
          p.el = createEntityEl(p, 'pet', ptLayer)
          nextPets.push(p)
        }
      } else {
        nextDecorIds.add(item.id)
        const prev = oldDecor.get(item.id)
        const targetX = typeof item.x === 'number' ? Math.max(0.04, Math.min(0.96, item.x)) : 0.5
        if (prev) {
          // Không giật món đang được giữ hoặc đang trượt về chỗ cũ khi danh sách đồ thay đổi.
          if (!prev.held && !prev.pendingSave && Math.abs(prev.x - targetX) > 0.002) {
            prev.x = targetX
            prev.startX = targetX
            const [px, py] = pt(prev)
            prev.el?.setAttribute('transform', `translate(${px} ${py})`)
            prev.el?.setAttribute('aria-valuenow', String(Math.round(targetX * 100)))
          }
          nextDecor.push(prev)
        } else {
          const p = { id: item.id, k: item.kind, x: targetX, startX: targetX, y: 0.5, dir: 1, slot, oy: 0, vx: 0, vy: 0, r: 0, pendingSave: false }
          p.el = createEntityEl(p, 'dec', decLayer)
          nextDecor.push(p)
        }
      }
    }

    for (const old of pets) {
      if (!nextPetIds.has(old.id)) old.el?.remove()
    }
    for (const old of decor) {
      if (!nextDecorIds.has(old.id)) old.el?.remove()
    }

    pets = nextPets
    decor = nextDecor
  }

  function spray(x, y, n, make) {
    if (isMotionReduced()) return
    for (let i = 0; i < n && bits.length < 90; i++) {
      const e = document.createElementNS(SVG_NS, 'circle')
      const q = make(i)
      e.setAttribute('fill', q.f)
      if (q.s) {
        e.setAttribute('stroke', '#fff')
        e.setAttribute('stroke-opacity', 0.7)
      }
      fxLayer.append(e)
      bits.push({ x, y, life: 1, ...q, e })
    }
  }
  const dust = (x, y, n, dx, f) =>
    spray(x, y, n, (i) =>
      i % 3
        ? { f: c('#d9bf83', '#6b7b93'), r: rr(1.4, 3), vx: dx * rr(0.2, 0.8) + rr(-40, 40) * f, vy: -rr(30, 120) * f, g: 190, dr: 1.6, dl: 0.8 }
        : { f: c('#efdcae', '#66758d'), r: rr(7, 13), vx: dx * 0.3 + rr(-26, 26) * f, vy: -rr(8, 30) * f, g: -3, dr: 2, dl: 0.75, o: 0.5, gr: 9 },
    )
  const splash = (x, n, f) =>
    spray(x, surf(x), n, () => ({ f: c('#e6fbfb', '#8cc7d8'), r: rr(1.6, 3.8), vx: rr(-90, 90) * f, vy: -rr(70, 190) * f, g: 520, dr: 0.2, dl: 0.9, top: 1 }))

  function puff(x, y, kind) {
    if (isMotionReduced()) return
    const e = document.createElementNS(SVG_NS, 'g')
    e.setAttribute('transform', `translate(${x} ${y})`)
    e.innerHTML =
      kind === 'heart'
        ? '<path class="pond-up" d="M0 8C-16 -4 -8 -16 0 -7C8 -16 16 -4 0 8z" fill="#f3829b"/>'
        : [0, 1, 2, 3]
            .map(
              (i) =>
                `<circle class="pond-up" style="animation-delay:${i * 0.12}s" cx="${i * 9 - 14}" cy="${(i % 2) * 8}" r="${3 + (i % 3) * 2}" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-width="1.5"/>`,
            )
            .join('')
    fxLayer.append(e)
    later(() => e.remove(), 2200)
  }

  function poke(p) {
    if (!p || !p.el || isMotionReduced()) return
    const g = POND_GOOD_BY_KIND[p.k]
    const n = p.el.querySelector('.in')
    const [x, y] = pt(p)
    if (g.move === 'float') {
      push(x, 170, 3)
      splash(x, 9, 0.9)
    } else {
      puff(x, y - 16, 'b')
    }
    if (g.move === 'walk') dust(x, sand(x) + 20 * PK, 9, 0, 0.8)
    if (p.k === 'turtle') {
      p.hide = 2
      const limb = p.el.querySelector('.limb')
      if (limb) limb.style.opacity = 0
    } else if (g.move === 'swim') {
      p.fast = 0.9
      p.wait = 0
      p.tx = p.x < 0.5 ? 0.92 : 0.08
      p.ty = Math.random()
    } else if (n) {
      n.classList.remove('pond-hop')
      void n.getBoundingClientRect()
      n.classList.add('pond-hop')
    }
  }

  function drop(x) {
    if (food.length >= 12 || isMotionReduced()) return
    push(x, 90, 2)
    splash(x, 5, 0.7)
    for (let i = 0; i < 3; i++) {
      const e = document.createElementNS(SVG_NS, 'circle')
      e.setAttribute('r', 4.5)
      e.setAttribute('fill', '#c98a3c')
      fdLayer.append(e)
      food.push({ x: x + (i - 1) * 16, y: sy + 6 + i * 5, s: i, age: 0, el: e })
    }
  }

  function physics(dt, t) {
    for (let k = 0; k < 2; k++) {
      const q = dt / 2
      for (let i = 0; i < hs.length; i++) {
        const l = hs[i - 1] ?? hs[i]
        const n = hs[i + 1] ?? hs[i]
        vs[i] += ((l + n - 2 * hs[i]) * 420 - hs[i] * 16 - vs[i] * 1.5) * q
      }
      for (let i = 0; i < hs.length; i++) hs[i] = Math.max(-26, Math.min(26, hs[i] + vs[i] * q))
    }
    water()

    for (const p of decor) {
      if (!p.el) continue
      const g = POND_GOOD_BY_KIND[p.k]
      p.vx ??= 0
      p.vy ??= 0
      p.oy ??= 0
      p.r ??= 0
      let x = p.x * W
      const isTop = g.move === 'top'
      if (p.held) {
        p.vx += ((p.px - x) * (isTop ? 26 : 46) - p.vx * (isTop ? 6.5 : 9.5)) * dt
        const lift = isTop
          ? Math.max(-7, Math.min(20, surf(x) - p.py))
          : Math.max(0, Math.min(gy - sy - 90 * PK, sand(x) - p.py))
        p.vy += ((lift - p.oy) * 48 - p.vy * 10) * dt
      } else {
        p.vx *= Math.exp(-dt * (isTop ? 1.3 : p.oy > 2 ? 1.4 : 6))
        if (isTop) p.vy += (-p.oy * 46 - p.vy * 3.2) * dt
        else if (p.oy > 0 || p.vy > 0) p.vy += (-230 - p.vy * 1.5) * dt
      }
      x += p.vx * dt
      if (x < W * 0.04 || x > W * 0.96) {
        x = Math.max(W * 0.04, Math.min(W * 0.96, x))
        p.vx *= -0.35
      }
      p.x = x / W
      p.oy += p.vy * dt

      if (!isTop) {
        if (p.oy <= 0) {
          if (p.vy < -45) {
            dust(x, sand(x) + 4, Math.min(16, 5 - p.vy / 16), 0, Math.min(1.3, -p.vy / 130))
            p.sq = 1
            p.vy = p.held ? 0 : -p.vy * 0.16
          } else {
            p.vy = Math.max(0, p.vy)
          }
          p.oy = Math.max(0, p.oy)
        }
        const v = Math.abs(p.vx)
        if (p.oy < 5 && v > 45) {
          p.dq = (p.dq ?? 0) + v * dt
          while (p.dq > 17) {
            p.dq -= 17
            dust(x - Math.sign(p.vx) * 20 * PK, sand(x) + 4, 2, -p.vx * 0.55, 0.6)
          }
        }
        p.r += ((p.oy < 4 ? Math.sin(x / 13) * Math.min(5, v / 45) - p.vx * 0.02 : -p.vx * 0.055 + Math.sin(t / 520 + p.slot) * 3) - p.r) * Math.min(1, dt * 9)
      } else {
        const v = p.vx * dt
        push(x + Math.sign(v) * 26, -v * 2.6, 3)
        push(x - Math.sign(v) * 26, v * 1.7, 3)
        if (Math.abs(p.vx) > 190 && Math.random() < dt * 16) splash(x + Math.sign(v) * 28, 2, 0.55)
        p.r += (slope(x) - p.vx * 0.018 - p.r) * Math.min(1, dt * 8)
      }

      p.sq = Math.max(0, (p.sq ?? 0) - dt * 3)
      const sq = Math.sin(p.sq * 9) * p.sq * 0.13
      const [, y] = pt(p)
      const bump = !isTop && p.oy < 4 ? Math.abs(Math.sin(x / 11)) * Math.min(4, Math.abs(p.vx) / 60) : 0
      const bob = !isTop && p.oy > 6 ? Math.sin(t / 430 + p.slot) * 3 : 0
      p.el.setAttribute('transform', `translate(${x} ${y - bump + bob})`)
      p.el.firstElementChild.setAttribute('transform', `rotate(${Math.max(-24, Math.min(24, p.r))}) scale(${PK * (1 + sq)} ${PK * (1 - sq)})`)
      const m = p.el.querySelector('.md')
      if (m) m.style.opacity = p.oy < 3 && !p.held ? 1 : p.oy < 3 ? 0.5 : 0
      if (p.held && Math.abs(p.vx) > 70) {
        for (const q of decor) {
          if (q !== p && q.k === 'weed' && Math.abs(q.x * W - x) < 90) {
            q.r = (q.r ?? 0) + (Math.sign(p.vx) * 17 - (q.r ?? 0)) * Math.min(1, dt * 13)
          }
        }
      }
      // Lưu x sau khi đồ đã trượt dừng hẳn.
      if (p.pendingSave && !p.held && Math.abs(p.vx) < 2 && Math.abs(p.vy) < 2 && (isTop || p.oy < 0.5)) {
        p.vx = 0
        p.vy = 0
        flushDecorSave(p)
      }
    }

    for (const b of bits) {
      b.life -= dt * b.dl
      b.vy += b.g * dt
      const q = Math.exp(-b.dr * dt)
      b.vx *= q
      b.vy *= q
      b.x += b.vx * dt
      b.y += b.vy * dt
      if (b.gr) b.r += b.gr * dt
      if (b.life <= 0 || (b.top && b.vy > 0 && b.y > surf(b.x)) || (b.up && b.y < surf(b.x))) {
        if (b.top && b.life > 0) push(b.x, 14, 1)
        b.e.remove()
        b.dead = 1
        continue
      }
      b.e.setAttribute('cx', b.x)
      b.e.setAttribute('cy', b.y)
      b.e.setAttribute('r', b.r)
      b.e.setAttribute('opacity', Math.min(1, b.life * 1.6) * (b.o ?? 1))
    }
    bits = bits.filter((b) => !b.dead)
  }

  function tick(t) {
    rafId = 0
    if (destroyed || document.hidden || isMotionReduced()) return
    const dt = Math.min(0.033, (t - (last || t)) / 1000)
    last = t
    physics(dt, t)

    for (const f of food) {
      const bottomY = sand(f.x) - 2
      f.y = Math.min(bottomY, f.y + 42 * dt)
      f.el.setAttribute('transform', `translate(${f.x + Math.sin(t / 300 + f.s) * 4} ${f.y})`)
      // Thức ăn nằm trên cát 15 giây mà chưa con nào ăn thì mờ dần rồi biến mất.
      if (f.y >= bottomY - 0.5) {
        f.age = (f.age ?? 0) + dt
        if (f.age >= 15) {
          const fade = Math.max(0, 1 - (f.age - 15) / 0.6)
          f.el.setAttribute('opacity', fade.toFixed(2))
          if (f.age >= 15.6) {
            f.el.remove()
            f.dead = true
          }
        }
      }
    }
    if (food.some((f) => f.dead)) {
      food = food.filter((f) => !f.dead)
    }

    for (const p of pets) {
      if (!p.el) continue
      const g = POND_GOOD_BY_KIND[p.k]
      if (p.hide > 0) {
        p.hide -= dt
        if (p.hide <= 0) {
          const limb = p.el.querySelector('.limb')
          if (limb) limb.style.opacity = 1
        }
        continue
      }
      p.fast = Math.max(0, p.fast - dt)
      let sp = (g.kind === 'turtle' ? 0.035 : g.move === 'walk' ? 0.03 : g.move === 'float' ? 0.03 : 0.06) * (p.fast ? 4.5 : 1)
      const [px, py] = pt(p)
      if (g.move === 'swim' && !p.fast && food.length) {
        const f = food.reduce((a, b) => (Math.hypot(b.x - px, b.y - py) < Math.hypot(a.x - px, a.y - py) ? b : a))
        const d = Math.hypot(f.x - px, f.y - py)
        if (d < 330) {
          p.tx = f.x / W
          p.ty = Math.max(0, Math.min(1.08, (f.y - sy - 50 * PK) / (gy - sy - 80 * PK)))
          p.wait = 0
          sp *= 2.4
          if (d < 24 * PK) {
            f.el.remove()
            food = food.filter((q) => q !== f)
            puff(px, py - 20, 'heart')
          }
        }
      }
      if (p.wait > 0) {
        p.wait -= dt
        continue
      }
      const dx = p.tx - p.x
      const dy = (p.ty - p.y) * 0.5
      const d = Math.hypot(dx, dy)
      if (d < 0.012) {
        p.tx = 0.05 + Math.random() * 0.9
        p.ty = Math.random()
        p.wait = Math.random() * 1.8
        continue
      }
      if (g.move === 'swim') {
        for (const q of pets) {
          if (q !== p && POND_GOOD_BY_KIND[q.k].move === 'swim') {
            const [qx, qy] = pt(q)
            const ax = px - qx
            const ay = py - qy
            const ad = Math.hypot(ax, ay)
            if (ad < 54 * PK) {
              const f = ((54 * PK - ad) / (54 * PK)) * 0.12 * dt
              p.x += (ad ? ax / ad : (p.slot % 2) * 2 - 1) * f
              p.y += (ad ? ay / ad : (p.slot % 2) * 2 - 1) * f * 2.6
            }
          }
        }
      }
      p.y = Math.max(0, Math.min(1.08, p.y))
      p.x = Math.max(0.03, Math.min(0.97, p.x))
      p.x += (dx / d) * sp * dt * (1100 / Math.max(700, W))
      p.y += (dy / d) * sp * dt * 2.4
      if (Math.abs(dx) > 0.004) p.dir = dx > 0 ? 1 : -1
      const [x, y] = pt(p)
      const bob = g.move === 'walk' ? Math.abs(Math.sin(t / 110)) * -3 : g.move === 'float' ? 0 : Math.sin(t / 600 + p.slot) * 4
      p.el.setAttribute('transform', `translate(${x} ${y + bob})`)
      p.el.firstElementChild.setAttribute('transform', `${g.move === 'float' ? `rotate(${slope(x)}) ` : ''}scale(${PK * (g.move === 'walk' ? 1 : p.dir)} ${PK})`)
      if (g.move === 'float') push(x - p.dir * 24, 1.6 * sp * 30 * dt * 4, 1)
      if (g.move === 'walk' && Math.random() < dt * 5) dust(x - p.dir * 14, sand(x) + 24 * PK, 1, -p.dir * 20, 0.35)
    }

    const heldDecor = decor.find((p) => p.held)
    for (const p of pets) {
      if (!p.el) continue
      const g = POND_GOOD_BY_KIND[p.k]
      if (g.move === 'float' && p.wait > 0) {
        const [x, y] = pt(p)
        p.el.setAttribute('transform', `translate(${x} ${y})`)
        p.el.firstElementChild.setAttribute('transform', `rotate(${slope(x)}) scale(${PK * p.dir} ${PK})`)
      }
      if (heldDecor && g.move === 'swim' && !p.fast && !(p.hide > 0)) {
        const [a, b] = pt(p)
        const [x, y] = pt(heldDecor)
        if (Math.hypot(a - x, b - y + 30) < 95 * PK) {
          p.fast = 0.5
          p.wait = 0
          p.tx = Math.max(0.05, Math.min(0.95, p.x + (a > x ? 0.3 : -0.3)))
          p.ty = Math.max(0, Math.min(1, p.y + (b > y ? 0.2 : -0.2)))
        }
      }
    }

    rafId = requestAnimationFrame(tick)
  }

  function startLoop() {
    if (destroyed || document.hidden || isMotionReduced() || rafId) return
    last = 0
    rafId = requestAnimationFrame(tick)
  }

  function stopLoop() {
    cancelAnimationFrame(rafId)
    rafId = 0
    last = 0
  }

  // Kéo phụ kiện bằng ngón tay hoặc chuột. Chỉ gọi onMoveDecor sau khi thả tay.
  let drag = null
  let wipe = null

  const onTouchStart = (e) => {
    if (e.target.closest?.('[data-dec]') || e.touches[0]?.clientY > sy - 14) {
      e.preventDefault()
    }
  }
  const onPointerDown = (e) => {
    const decEl = e.target.closest?.('[data-dec]')
    const petEl = e.target.closest?.('[data-pet]')
    if (petEl) {
      poke(pets.find((x) => x.id === petEl.dataset.pet))
      return
    }
    if (decEl) {
      const target = decor.find((x) => x.id === decEl.dataset.dec)
      if (!target) return
      const [x, y] = pt(target)
      drag = target
      drag.startX = target.x
      drag.pendingSave = false
      drag.gx = e.clientX - x
      drag.gy = e.clientY - y
      drag.px = x
      drag.py = y
      drag.held = true
      svg.style.cursor = 'grabbing'
      svg.setPointerCapture?.(e.pointerId)
      if (POND_GOOD_BY_KIND[drag.k].move === 'put' && !isMotionReduced()) dust(x, sand(x) + 4, 6, 0, 0.6)
      return
    }
    if (e.clientY > sy - 14) {
      wipe = { x: e.clientX, y: e.clientY, d: 0 }
      svg.setPointerCapture?.(e.pointerId)
    }
  }
  const onPointerMove = (e) => {
    if (drag) {
      if (isMotionReduced()) {
        drag.x = Math.max(0.04, Math.min(0.96, (e.clientX - drag.gx) / W))
        const [x, y] = pt(drag)
        drag.el?.setAttribute('transform', `translate(${x} ${y})`)
        return
      }
      drag.px = e.clientX - drag.gx
      drag.py = e.clientY - drag.gy
      return
    }
    if (wipe && !isMotionReduced()) {
      const dx = e.clientX - wipe.x
      const dy = e.clientY - wipe.y
      wipe.d += Math.hypot(dx, dy)
      wipe.x = e.clientX
      wipe.y = e.clientY
      if (wipe.d < 8) return
      if (Math.abs(e.clientY - surf(e.clientX)) < 46) {
        push(e.clientX, dy * 5 - Math.abs(dx) * 1.4, 2)
        if (Math.abs(dx) > 14) splash(e.clientX, 1, 0.5)
      } else if (e.clientY > sand(e.clientX)) {
        dust(e.clientX, e.clientY, Math.abs(dx) > 3 ? 2 : 0, -dx * 6, 0.7)
      } else if (Math.random() < 0.4) {
        spray(e.clientX, e.clientY, 1, () => ({ f: 'rgb(255 255 255 / .22)', s: 1, r: rr(2, 5), vx: dx * 4, vy: dy * 2, g: -120, dr: 1.6, dl: 0.7, up: 1 }))
      }
    }
  }
  const onPointerUp = (e) => {
    if (drag) {
      const finished = drag
      finished.held = false
      drag = null
      svg.style.cursor = ''
      if (isMotionReduced()) {
        flushDecorSave(finished)
      } else {
        // Vẫn giữ vận tốc trượt, đợi physics() thấy đồ dừng hẳn rồi mới lưu x.
        finished.pendingSave = true
      }
    }
    if (wipe) {
      if (wipe.d < 8 && e.type === 'pointerup') {
        if (e.clientY < sand(e.clientX)) drop(e.clientX)
        else dust(e.clientX, e.clientY, 8, 0, 0.8)
      }
      wipe = null
    }
  }

  // Dùng bàn phím: Tab tới phụ kiện, mũi tên trái/phải để dời.
  const onKeyDown = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    const decEl = e.target.closest?.('[data-dec]')
    if (!decEl) return
    const target = decor.find((x) => x.id === decEl.dataset.dec)
    if (!target) return
    e.preventDefault()
    const prevX = target.x
    const delta = e.key === 'ArrowRight' ? 0.04 : -0.04
    const nextX = Math.max(0.04, Math.min(0.96, Number((prevX + delta).toFixed(4))))
    target.x = nextX
    target.startX = nextX
    target.pendingSave = false
    const [x, y] = pt(target)
    target.el?.setAttribute('transform', `translate(${x} ${y})`)
    target.el?.setAttribute('aria-valuenow', String(Math.round(nextX * 100)))
    onMoveDecor?.(target.id, nextX, prevX)
  }

  const onVisibility = () => {
    if (document.hidden) {
      flushAllPending()
      stopLoop()
    } else {
      startLoop()
    }
  }
  const onMotionChange = () => {
    if (isMotionReduced()) stopLoop()
    else startLoop()
  }

  svg.addEventListener('touchstart', onTouchStart, { passive: false })
  svg.addEventListener('pointerdown', onPointerDown)
  svg.addEventListener('pointermove', onPointerMove)
  svg.addEventListener('pointerup', onPointerUp)
  svg.addEventListener('pointercancel', onPointerUp)
  svg.addEventListener('keydown', onKeyDown)
  document.addEventListener('visibilitychange', onVisibility)
  motionQuery.addEventListener('change', onMotionChange)

  water()
  startLoop()

  return {
    syncItems,
    setDecorX(id, x) {
      const target = decor.find((item) => item.id === id)
      if (!target) return
      target.x = Math.max(0.04, Math.min(0.96, x))
      target.startX = target.x
      target.pendingSave = false
      const [px, py] = pt(target)
      target.el?.setAttribute('transform', `translate(${px} ${py})`)
      target.el?.setAttribute('aria-valuenow', String(Math.round(target.x * 100)))
    },
    destroy() {
      flushAllPending()
      destroyed = true
      stopLoop()
      timers.forEach(clearTimeout)
      timers.clear()
      svg.removeEventListener('touchstart', onTouchStart)
      svg.removeEventListener('pointerdown', onPointerDown)
      svg.removeEventListener('pointermove', onPointerMove)
      svg.removeEventListener('pointerup', onPointerUp)
      svg.removeEventListener('pointercancel', onPointerUp)
      svg.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('visibilitychange', onVisibility)
      motionQuery.removeEventListener('change', onMotionChange)
    },
  }
}
