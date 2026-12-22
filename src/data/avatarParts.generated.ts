/**
 * Legacy SVG catalog removed in v4.
 * Re-exports Mobage sprite items for any leftover imports.
 */
export {
  MOBAGE_ITEMS as AVATAR_PARTS,
  MOBAGE_ITEM_COUNT as AVATAR_PART_COUNT,
} from './mobageCatalog'

export const AVATAR_PART_COUNTS = {
  character: 10,
  background: 6,
  frame: 4,
  wings: 3,
  pet: 2,
  effect: 6,
  mood: 5,
} as const
