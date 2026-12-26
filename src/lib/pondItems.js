// Gọi Supabase RPC cho trang Ao sen (mục 2.18).
import {
  canShowMore,
  getPondCounts,
  halfPrice,
  isPondAnimal,
  MAX_POND_ANIMALS,
  MAX_POND_DECOR,
  pickSellTarget,
  POND_GOOD_BY_KIND,
  POND_GOODS,
  POND_OPEN_DAYS,
} from './pondCatalog.js'
import { supabase } from './supabase.js'

export {
  canShowMore,
  getPondCounts,
  halfPrice,
  isPondAnimal,
  MAX_POND_ANIMALS,
  MAX_POND_DECOR,
  pickSellTarget,
  POND_GOOD_BY_KIND,
  POND_GOODS,
  POND_OPEN_DAYS,
}

export async function openPond() {
  const { data, error } = await supabase.rpc('open_pond')
  if (error) throw error
  return {
    writtenDays: data?.written_days ?? 0,
    total: typeof data?.total === 'number' ? data.total : 0,
    items: Array.isArray(data?.items) ? data.items : [],
    gifted: Boolean(data?.gifted),
  }
}

export async function buyPondItem({ id, kind, isShown = true, x = null }) {
  const { data, error } = await supabase.rpc('buy_item', {
    p_id: id,
    p_kind: kind,
    p_is_shown: isShown,
    p_x: x,
  })
  if (error) throw error
  return {
    total: typeof data?.total === 'number' ? data.total : 0,
    item: data?.item ?? null,
    alreadyBought: Boolean(data?.already_bought),
  }
}

export async function sellPondItem(id) {
  const { data, error } = await supabase.rpc('sell_item', { p_id: id })
  if (error) throw error
  return {
    total: typeof data?.total === 'number' ? data.total : 0,
    sold: Boolean(data?.sold),
    refund: data?.refund ?? 0,
  }
}

export async function updatePondItem(id, { isShown = null, x = null }) {
  const { data, error } = await supabase.rpc('update_item', {
    p_id: id,
    p_is_shown: isShown,
    p_x: x,
  })
  if (error) throw error
  return data
}
