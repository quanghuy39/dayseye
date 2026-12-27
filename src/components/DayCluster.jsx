// Khóm hoa của một ngày (1 đến 3 bông) trong khu vườn trang chủ, Lịch viết và hộp của ngày.
// Dùng DayPlant để vẽ từng bông; ngày có 1 bông thì vẽ giống hệt DayPlant.
import { CLUSTER_PLACE } from '../lib/garden.js'
import DayPlant from './DayPlant.jsx'

export default function DayCluster({ state, mood, flowers, stem, leaf, sprout = stem }) {
  if (!flowers || flowers.length <= 1) {
    return <DayPlant state={state} mood={mood} stem={stem} leaf={leaf} sprout={sprout} />
  }

  const list = flowers.slice(0, 3)
  const spots = CLUSTER_PLACE[list.length] ?? CLUSTER_PLACE[3]

  // Vẽ ngược lại để bông chính (phần tử 0) nằm sau cùng và hiện ở phía trước.
  return (
    <g className="cluster">
      {[...list]
        .map((flower, index) => ({ flower, spot: spots[index], index }))
        .reverse()
        .map(({ flower, spot: [dx, rotate, scale], index }) => (
          <g key={index} transform={`translate(${dx} 0) rotate(${rotate}) scale(${scale})`}>
            <DayPlant state={flower.state} mood={flower.mood} stem={stem} leaf={leaf} sprout={sprout} />
          </g>
        ))}
    </g>
  )
}
