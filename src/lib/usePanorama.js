// Chuyển giữa "Tháng này" và "Khu vườn" như đứng trên một ngọn đồi rồi quay sang nhìn chỗ khác.
// p là góc đang nhìn: 0 là "Tháng này", 1 là "Khu vườn", ở giữa là quãng có con suối.
// Lướt chậm: tay tới đâu cảnh đi tới đó, thả ra thì dừng, dừng được ở cả quãng giữa. Lướt nhanh rồi thả: sang hẳn cảnh kia.
// Mỗi lớp cảnh dời một quãng khác nhau theo p (xa dời ít, gần dời nhiều) nên thấy được chiều sâu.
// Lúc đứng yên, mỗi cảnh dùng đồi của riêng nó. Lúc quay thì thay bằng dải đồi nối liền (PanoramaHills.jsx),
// hai đầu dải trùng khít với đồi của hai cảnh nên không thấy lúc thay.
// Quan trọng: việc hiện, ẩn và dời các lớp đều ghi thẳng vào trang trong CÙNG một khung hình, không chờ React vẽ lại.
// Cảnh không xem luôn nằm ngoài màn hình, kể cả lúc đứng yên, nên không bao giờ chớp hình của cảnh kia.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { buildPanorama, getPan } from './panorama.js'
import { attachPanoramaInput, GLIDE_MS } from './panoramaInput.js'
import { isMotionReduced } from './scenePlay.js'

const mix = (a, b, t) => a + (b - a) * t
const clamp01 = (value) => Math.max(0, Math.min(1, value))

export function usePanorama({ view, stageRef, gardenLayout, onChange, onStart }) {
  const [settled, setSettled] = useState(view) // cảnh đang đứng yên, null là đang quay
  const p = useRef(view === 'garden' ? 1 : 0)
  const target = useRef(view)
  const sizes = useRef(null)
  const frame = useRef(0)
  const moving = useRef(false)
  const latest = useRef({})
  latest.current = { gardenLayout, onChange, onStart }

  // Đo chỗ của mặt trời, mây, đồi ở hai cảnh rồi dựng dải đồi nối. scroll: khu vườn đang lướt tới đâu.
  const measure = useCallback(() => {
    const stage = stageRef.current
    const garden = latest.current.gardenLayout
    if (!stage) return
    const box = stage.getBoundingClientRect()
    const isPhone = box.width < 768
    const spot = stage.querySelector('[data-sun-spot]').getBoundingClientRect()
    const cloudSpot = stage.querySelector('[data-cloud-spot]').getBoundingClientRect()
    const hill = [...stage.querySelectorAll('.month-hills')].find((svg) => svg.clientHeight > 0).getBoundingClientRect()
    const scroller = stage.querySelector('[data-big-garden-pan]')
    const scroll = scroller?.scrollLeft ?? 0
    const bridge = getPan(box.width)
    const s = {
      width: box.width,
      height: box.height,
      scroller,
      bridge, // từ "Tháng này" tới mép trái khu vườn
      pan: bridge + scroll, // đang ở giữa khu vườn thì lúc về phải đi ngược qua cả đoạn đã lướt
      layers: Object.fromEntries([...stage.querySelectorAll('[data-pan]')].map((el) => [el.dataset.pan, el])),
      month: { top: hill.top - box.top, height: hill.height, isPhone },
      sunFrom: { x: spot.left - box.left + spot.width / 2, y: spot.top - box.top + spot.height / 2, size: spot.width },
      cloudFrom: isPhone
        ? { x: box.width + 60, y: garden?.sky.cloud.y ?? 0 }
        : { x: cloudSpot.left - box.left, y: cloudSpot.top - box.top },
    }
    s.sunTo = garden ? { ...garden.sky.sun, size: (garden.sky.sun.rCore / 106) * 410 } : s.sunFrom
    s.cloudTo = garden?.sky.cloud ?? s.cloudFrom
    if (garden) {
      const hills = buildPanorama({ ...s, garden, scroll })
      Object.assign(s, { hideGarden: hills.hideGarden, hideMonth: hills.hideMonth })
      for (const path of stage.querySelectorAll('[data-hill]')) path.setAttribute('d', hills[path.dataset.hill])
      for (const el of stage.querySelectorAll('[data-hill-prop]')) {
        const { x, y, scale } = hills.props[el.dataset.hillProp]
        el.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`)
      }
    }
    sizes.current = s
  }, [stageRef])

  // Đặt mọi lớp vào đúng chỗ của góc nhìn p.
  const apply = useCallback(() => {
    const s = sizes.current
    if (!s) return
    const t = p.current
    const { width, pan, layers, sunFrom, sunTo, cloudFrom, cloudTo } = s
    const size = mix(sunFrom.size, sunTo.size, t)
    layers.sun.style.transform = `translate3d(${mix(sunFrom.x, sunTo.x, t) - size / 2}px, ${mix(sunFrom.y, sunTo.y, t) - size / 2}px, 0) scale(${size / 410})`
    layers.cloud.style.transform = `translate3d(${mix(cloudFrom.x, cloudTo.x, t)}px, ${mix(cloudFrom.y, cloudTo.y, t)}px, 0)`
    if (layers.number) layers.number.style.opacity = clamp01(1 - t * 7)

    const move = (name, x, opacity = 1, y = 0) => {
      const el = layers[name]
      if (!el) return
      // Đúng chỗ rồi thì bỏ transform, để cảnh đang xem không nằm trên một lớp riêng.
      el.style.transform = x || y ? `translate3d(${x}px, ${y}px, 0)` : ''
      el.style.opacity = opacity >= 1 ? '' : clamp01(opacity)
    }
    move('text', -t * width * 0.3, 1 - t * 7) // chữ mờ đi tại chỗ, không trượt như một trang giấy
    move('ui', (1 - t) * width * 0.2, t * 7 - 6)
    move('days', -t * pan) // cây của từng ngày đứng trên mặt đất
    const inside = pan * t - s.bridge // âm: khu vườn còn ở bên phải, dương: đã vào sâu trong khu vườn
    move('art', Math.max(0, -inside))
    if (moving.current && s.scroller && pan > s.bridge) s.scroller.scrollLeft = Math.max(0, inside)
    if (!moving.current) return
    move('ground', -t * pan)
    // Đồi xa dời chậm hơn mặt đất: đồi của khu vườn nhô lên dần, đồi của "Tháng này" chìm xuống dần.
    const rise = clamp01(t * 1.5)
    const sink = clamp01(t * 1.5 - 0.5)
    move('far-month', -t * width * 0.5, 1, sink * sink * (3 - 2 * sink) * (s.hideMonth ?? 0))
    move('far-garden', (1 - t) * width * 0.5, 1, (1 - rise * rise * (3 - 2 * rise)) * (s.hideGarden ?? 0))
  }, [])

  const begin = useCallback(() => {
    cancelAnimationFrame(frame.current)
    if (moving.current) return
    latest.current.onStart?.(p.current === 0)
    measure()
    moving.current = true
    apply()
    stageRef.current.dataset.view = 'moving' // index.css đổi sang dải đồi nối
    setSettled(null) // chỉ để dừng con vật và khóa phím Tab, chậm một chút cũng không sao
  }, [measure, apply, stageRef])

  const finish = useCallback(() => {
    p.current = target.current === 'garden' ? 1 : 0
    moving.current = false
    apply()
    if (stageRef.current) stageRef.current.dataset.view = target.current
    setSettled(target.current)
  }, [apply, stageRef])

  // Trôi tới góc to. speed: tốc độ của tay lúc thả, để chuyển động nối tiếp chứ không khựng.
  // to là 0 hoặc 1 thì tới nơi sẽ đứng yên ở cảnh đó, còn lại thì dừng ngắm ở quãng giữa.
  const glideTo = useCallback(
    (to, speed = 0) => {
      cancelAnimationFrame(frame.current)
      stageRef.current.removeAttribute('data-resting')
      stageRef.current.setAttribute('data-gliding', '') // nước suối tạm dừng lúc cảnh tự trôi
      const stop = () => {
        stageRef.current?.removeAttribute('data-gliding')
        if (to === 0 || to === 1) finish()
        else stageRef.current?.setAttribute('data-resting', '') // đang đứng ngắm ở quãng giữa
      }
      const from = p.current
      const rest = Math.abs(to - from)
      if (rest < 0.001) return stop()
      const byHand = speed && Math.sign(speed) === Math.sign(to - from)
      const time = byHand
        ? Math.max(300, Math.min(GLIDE_MS * 3, (3 * rest) / Math.abs(speed)))
        : Math.max(320, Math.min(1250, 1200 * Math.sqrt(rest) + 50))
      const limit = (3 * rest) / time
      const v = Math.max(-limit, Math.min(limit, speed)) * time
      let start = 0
      const step = (now) => {
        start ||= now
        const t = Math.min(1, (now - start) / time)
        // Đường cong đi từ tốc độ của tay, chậm dần rồi dừng êm.
        p.current = from + (to - from) * (3 * t * t - 2 * t ** 3) + v * (t - 2 * t * t + t ** 3)
        apply()
        if (t < 1) frame.current = requestAnimationFrame(step)
        else stop()
      }
      frame.current = requestAnimationFrame(step)
    },
    [apply, finish, stageRef],
  )

  // Đi hẳn sang một cảnh: bấm dấu chấm, phím mũi tên, nút quay lại của trình duyệt.
  const goTo = useCallback(
    (next) => {
      const changed = next !== target.current
      if (!changed && !moving.current) return
      target.current = next
      if (isMotionReduced()) finish()
      else {
        begin()
        glideTo(next === 'garden' ? 1 : 0)
      }
      if (changed) latest.current.onChange(next)
    },
    [begin, glideTo, finish],
  )

  // Địa chỉ đổi từ bên ngoài (nút quay lại của trình duyệt).
  useEffect(() => {
    if (target.current !== view) goTo(view)
  }, [view, goTo])

  // Lúc đứng yên: đổi cỡ màn hình, cuộn dọc hoặc có dữ liệu mới thì đo lại.
  useLayoutEffect(() => {
    const refresh = () => {
      if (moving.current) return
      measure()
      apply()
      stageRef.current.dataset.view = target.current
    }
    refresh()
    const stage = stageRef.current
    // Xoay máy khi đang đứng ở quãng giữa thì cũng đo lại.
    const observer = new ResizeObserver(() => {
      if (stage.hasAttribute('data-resting')) {
        measure()
        apply()
      } else refresh()
    })
    observer.observe(stage)
    observer.observe(stage.querySelector('[data-pan="text"]'))
    stage.addEventListener('scroll', refresh, { capture: true, passive: true })
    return () => {
      observer.disconnect()
      stage.removeEventListener('scroll', refresh, { capture: true })
    }
  }, [measure, apply, stageRef, gardenLayout])

  useEffect(
    () =>
      attachPanoramaInput({
        stage: stageRef.current,
        p,
        target,
        sizes,
        moving,
        frame,
        apply,
        begin,
        glideTo,
        goTo,
        latest,
      }),
    [apply, begin, glideTo, goTo, stageRef],
  )

  return { settled, goTo }
}
