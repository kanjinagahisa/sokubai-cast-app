/**
 * v4 Mobage sprite catalog compatibility layer.
 * Old SVG part APIs re-export from mobageCatalog.
 */
export {
  MOBAGE_ITEMS as AVATAR_PARTS,
  MOBAGE_ITEM_COUNT as AVATAR_PART_COUNT,
  getMobageItem as getPart,
  itemsBySlot as partsBySlot,
  initialMobageIds as initialPartIds,
  defaultLoadout as defaultEquipped,
  rarityTone,
  rarityBadgeClass,
  allItemIds,
  DEMO_LOADOUTS,
  mobageSrc,
} from './mobageCatalog'

export type { MobageItem as AvatarPart, EquippedLoadout as EquippedLayers } from '../types/avatar'
