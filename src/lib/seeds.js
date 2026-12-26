// Gọi hàm collect_seeds ở Supabase, chống chạy trùng khi React StrictMode gọi effect 2 lần.
import { formatBackfillNotice, getSeedReasonLabel, summarizeSeedReward } from './seedMath.js'
import { supabase } from './supabase.js'

export { formatBackfillNotice, getSeedReasonLabel, summarizeSeedReward }

const pendingCollects = new Map()

export function collectSeeds(cacheKey = null) {
  if (cacheKey && pendingCollects.has(cacheKey)) return pendingCollects.get(cacheKey)

  const request = (async () => {
    const { data, error } = await supabase.rpc('collect_seeds')
    if (error) {
      if (cacheKey) pendingCollects.delete(cacheKey)
      throw error
    }
    return {
      total: typeof data?.total === 'number' ? data.total : 0,
      added: Array.isArray(data?.added) ? data.added : [],
    }
  })()

  if (cacheKey) pendingCollects.set(cacheKey, request)
  return request
}
