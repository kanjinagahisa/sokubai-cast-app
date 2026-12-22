export type PartRarity = 'N' | 'R' | 'SR' | 'SSR'

export type UnlockSource =
  | 'initial'
  | 'coin'
  | 'achievement_pt'
  | 'login_bonus'
  | 'attendance_bonus'
  | 'rank_reward'
  | 'demo'
  | 'gacha'

export type MobageSlot =
  | 'character'
  | 'head'
  | 'face'
  | 'background'
  | 'frame'
  | 'wings'
  | 'pet'
  | 'effect'
  | 'mood'

export interface MobageItem {
  id: string
  slot: MobageSlot
  name: string
  rarity: PartRarity
  unlock: UnlockSource
  priceCoins: number | null
  priceAchievementPt: number | null
  /** Relative path under public/, or null for none/mood-only */
  file: string | null
  /** CSS filter for mood presets */
  filter?: string
  description?: string
  /** 本番の絵に差し替える前の仮の絵 */
  temporaryArt?: boolean
}

/** 今つけているもの */
export interface EquippedLoadout {
  character: string
  /** 頭につけるもの（うさ耳など） */
  head: string
  /** 顔につけるもの（サングラスなど） */
  face: string
  background: string
  frame: string
  wings: string
  pet: string
  effect: string
  mood: string
}

/** @deprecated alias kept for gradual migration */
export type EquippedLayers = EquippedLoadout
export type AvatarSlot = MobageSlot
export type AvatarPart = MobageItem

export const MOBAGE_SLOT_LABELS: Record<MobageSlot, string> = {
  character: 'キャラ',
  head: '頭',
  face: '顔',
  background: '背景',
  frame: 'フレーム',
  wings: '羽根・オーラ',
  pet: 'ペット',
  effect: 'エフェクト',
  mood: '雰囲気カラー',
}

export const MOBAGE_TAB_ORDER: MobageSlot[] = [
  'character',
  'head',
  'face',
  'background',
  'frame',
  'wings',
  'pet',
  'effect',
  'mood',
]

export const RARITY_ORDER: PartRarity[] = ['N', 'R', 'SR', 'SSR']

/** Legacy SVG slots — unused in v4 renderer */
export const AVATAR_SLOT_ORDER: MobageSlot[] = MOBAGE_TAB_ORDER
export const AVATAR_SLOT_LABELS = MOBAGE_SLOT_LABELS
