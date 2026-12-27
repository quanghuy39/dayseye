// Cảnh nền vườn mùa thu tương tác cho trang "Đã xóa gần đây" (mục 2.28).
// Chuyển động lá, gió, giỏ và sóc nằm trong src/lib/trashSceneMotion.js.
import { useEffect, useRef } from 'react'
import { mountTrashScene } from '../lib/trashSceneMotion.js'

const LEAF_PATH = 'M0 0C-12 -8 -11 -24 0 -33C11 -24 12 -8 0 0z'
const TINT = ['#d9745d', '#fdbb2e', '#c9573a', '#e8963a']

export function AutumnLeaf({ x, y, rotate = 0, scale = 1, tintIndex = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} fill={TINT[tintIndex % TINT.length]}>
      <path d={LEAF_PATH} />
      <path d="M0 5V-24" stroke="#74443a" strokeWidth="1.6" />
    </g>
  )
}

export default function TrashScene({ kind = 'nhat-ky', entryCount = 0, letterCount = 0 }) {
  const svgRef = useRef(null)
  const sceneRef = useRef(null)

  useEffect(() => {
    if (!svgRef.current) return undefined
    sceneRef.current = mountTrashScene(svgRef.current, { tab: kind, entryCount, letterCount })
    return () => {
      sceneRef.current?.destroy()
      sceneRef.current = null
    }
  }, [])

  useEffect(() => {
    sceneRef.current?.update({ tab: kind, entryCount, letterCount })
  }, [kind, entryCount, letterCount])

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className="fixed inset-x-0 bottom-0 z-0 h-[560px] w-full touch-pan-y overflow-hidden select-none"
    />
  )
}
