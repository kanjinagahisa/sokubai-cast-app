import type {
  EquippedLoadout,
  MobageItem,
  MobageSlot,
  PartRarity,
} from '../types/avatar'
import { ACCESSORY_ITEMS } from './accessoryItems'
import { CHARACTER_ITEMS, legacyCharacterId } from './castCharacters'

const asset = (rel: string) => `${import.meta.env.BASE_URL}assets/mobage/${rel}`

export function mobageSrc(file: string | null | undefined): string | null {
  if (!file) return null
  if (file.startsWith('assets/')) return `${import.meta.env.BASE_URL}${file}`
  if (file.startsWith('http') || file.startsWith('/') || file.startsWith('.')) {
    return file
  }
  return asset(file)
}

export const MOBAGE_ITEMS: MobageItem[] = [
  // —— キャラ（20人。castCharacters.ts で管理） ——
  ...CHARACTER_ITEMS,

  // —— 頭・顔のアイテム（絵は components/Accessories.tsx） ——
  ...ACCESSORY_ITEMS,

  // —— Backgrounds (6) ——
  {
    id: 'bg_sakura_street',
    slot: 'background',
    name: '桜の通り',
    rarity: 'N',
    unlock: 'initial',
    priceCoins: null,
    priceAchievementPt: null,
    file: 'assets/home/season/bg_spring.webp',
  },
  {
    id: 'bg_pastel_cafe',
    slot: 'background',
    name: 'パステルカフェ',
    rarity: 'N',
    unlock: 'initial',
    priceCoins: null,
    priceAchievementPt: null,
    file: 'backgrounds/bg_pastel_cafe.webp',
  },
  {
    id: 'bg_event_stage',
    slot: 'background',
    name: 'イベントステージ',
    rarity: 'R',
    unlock: 'coin',
    priceCoins: 220,
    priceAchievementPt: null,
    file: 'backgrounds/bg_event_stage.webp',
  },
  {
    id: 'bg_gothic_ballroom',
    slot: 'background',
    name: 'ゴシック舞踏会',
    rarity: 'SR',
    unlock: 'achievement_pt',
    priceCoins: null,
    priceAchievementPt: 140,
    file: 'backgrounds/bg_gothic_ballroom.webp',
  },
  {
    id: 'bg_starry_palace',
    slot: 'background',
    name: '星空パレス',
    rarity: 'SR',
    unlock: 'achievement_pt',
    priceCoins: null,
    priceAchievementPt: 150,
    file: 'backgrounds/bg_starry_palace.webp',
  },
  {
    id: 'bg_neon_lounge',
    slot: 'background',
    name: 'ネオンラウンジ',
    rarity: 'R',
    unlock: 'coin',
    priceCoins: 300,
    priceAchievementPt: null,
    file: 'backgrounds/bg_neon_lounge.webp',
  },
  {
    id: 'bg_gold_vip',
    slot: 'background',
    name: 'ゴールドVIP',
    rarity: 'SSR',
    unlock: 'rank_reward',
    priceCoins: null,
    priceAchievementPt: 280,
    file: 'backgrounds/bg_gold_vip.webp',
  },

  // —— Frames (3 + none) ——
  {
    id: 'frame_none',
    slot: 'frame',
    name: 'フレームなし',
    rarity: 'N',
    unlock: 'initial',
    priceCoins: null,
    priceAchievementPt: null,
    file: null,
  },
  {
    id: 'frame_pastel_lace',
    slot: 'frame',
    name: 'パステルレース',
    rarity: 'R',
    unlock: 'initial',
    priceCoins: 180,
    priceAchievementPt: null,
    file: 'frames/frame_pastel_lace.webp',
  },
  {
    id: 'frame_gothic_silver',
    slot: 'frame',
    name: 'ゴシックシルバー',
    rarity: 'SR',
    unlock: 'achievement_pt',
    priceCoins: null,
    priceAchievementPt: 110,
    file: 'frames/frame_gothic_silver.webp',
  },
  {
    id: 'frame_gold_rococo',
    slot: 'frame',
    name: 'ゴールドロココ',
    rarity: 'SSR',
    unlock: 'rank_reward',
    priceCoins: null,
    priceAchievementPt: 240,
    file: 'frames/frame_gold_rococo.webp',
  },

  // —— Wings (2 + none) ——
  {
    id: 'wings_none',
    slot: 'wings',
    name: '羽根なし',
    rarity: 'N',
    unlock: 'initial',
    priceCoins: null,
    priceAchievementPt: null,
    file: null,
  },
  {
    id: 'extra_wings_angel',
    slot: 'wings',
    name: 'ホワイトエンジェル',
    rarity: 'SSR',
    unlock: 'achievement_pt',
    priceCoins: null,
    priceAchievementPt: 220,
    file: 'extras/extra_wings_angel.webp',
  },
  {
    id: 'extra_wings_gothic',
    slot: 'wings',
    name: 'ゴシックブラックウィング',
    rarity: 'SSR',
    unlock: 'achievement_pt',
    priceCoins: null,
    priceAchievementPt: 220,
    file: 'extras/extra_wings_gothic.webp',
  },

  // —— Pet (1 + none) ——
  {
    id: 'pet_none',
    slot: 'pet',
    name: 'ペットなし',
    rarity: 'N',
    unlock: 'initial',
    priceCoins: null,
    priceAchievementPt: null,
    file: null,
  },
  {
    id: 'extra_pet_cat',
    slot: 'pet',
    name: '相棒にゃんこ',
    rarity: 'SR',
    unlock: 'attendance_bonus',
    priceCoins: null,
    priceAchievementPt: 90,
    file: 'extras/extra_pet_cat.webp',
  },

  // —— Effects (6) ——
  {
    id: 'fx_none',
    slot: 'effect',
    name: 'エフェクトなし',
    rarity: 'N',
    unlock: 'initial',
    priceCoins: null,
    priceAchievementPt: null,
    file: null,
  },
  {
    id: 'fx_stars',
    slot: 'effect',
    name: 'きらめきスター',
    rarity: 'N',
    unlock: 'initial',
    priceCoins: 80,
    priceAchievementPt: null,
    file: null,
    description: '4尖スターがきらめく',
  },
  {
    id: 'fx_petals',
    slot: 'effect',
    name: '薔薇の花びら',
    rarity: 'R',
    unlock: 'coin',
    priceCoins: 160,
    priceAchievementPt: null,
    file: null,
  },
  {
    id: 'fx_sparkles',
    slot: 'effect',
    name: 'ゴールドスパークル',
    rarity: 'R',
    unlock: 'coin',
    priceCoins: 180,
    priceAchievementPt: null,
    file: null,
  },
  {
    id: 'fx_hearts',
    slot: 'effect',
    name: 'ハートバブル',
    rarity: 'SR',
    unlock: 'achievement_pt',
    priceCoins: null,
    priceAchievementPt: 70,
    file: null,
  },
  {
    id: 'fx_feathers',
    slot: 'effect',
    name: 'エンジェルフェザー',
    rarity: 'SR',
    unlock: 'achievement_pt',
    priceCoins: null,
    priceAchievementPt: 80,
    file: null,
  },

  // —— Moods (5) ——
  {
    id: 'mood_original',
    slot: 'mood',
    name: 'オリジナル',
    rarity: 'N',
    unlock: 'initial',
    priceCoins: null,
    priceAchievementPt: null,
    file: null,
    filter: 'none',
  },
  {
    id: 'mood_pastel_rose',
    slot: 'mood',
    name: 'パステルローズ',
    rarity: 'N',
    unlock: 'coin',
    priceCoins: 60,
    priceAchievementPt: null,
    file: null,
    filter: 'hue-rotate(-12deg) saturate(1.15) brightness(1.06)',
  },
  {
    id: 'mood_cool_blue',
    slot: 'mood',
    name: 'クールブルー',
    rarity: 'N',
    unlock: 'coin',
    priceCoins: 60,
    priceAchievementPt: null,
    file: null,
    filter: 'hue-rotate(185deg) saturate(0.95) brightness(1.02)',
  },
  {
    id: 'mood_royal_gold',
    slot: 'mood',
    name: 'ロイヤルゴールド',
    rarity: 'R',
    unlock: 'coin',
    priceCoins: 140,
    priceAchievementPt: null,
    file: null,
    filter: 'sepia(0.35) saturate(1.35) brightness(1.08)',
  },
  {
    id: 'mood_midnight',
    slot: 'mood',
    name: 'ミッドナイト',
    rarity: 'R',
    unlock: 'achievement_pt',
    priceCoins: null,
    priceAchievementPt: 50,
    file: null,
    filter: 'brightness(0.88) contrast(1.15) saturate(1.2) hue-rotate(210deg)',
  },
]

export const MOBAGE_ITEM_COUNT = MOBAGE_ITEMS.length

export function getMobageItem(id: string): MobageItem | undefined {
  const current = legacyCharacterId(id)
  return MOBAGE_ITEMS.find((i) => i.id === current)
}

export function itemsBySlot(slot: MobageSlot): MobageItem[] {
  return MOBAGE_ITEMS.filter((i) => i.slot === slot)
}

export function initialMobageIds(): string[] {
  return MOBAGE_ITEMS.filter((i) => i.unlock === 'initial').map((i) => i.id)
}

export function defaultLoadout(): EquippedLoadout {
  return {
    character: 'cast_f01',
    head: 'head_none',
    face: 'face_none',
    background: 'bg_sakura_street',
    frame: 'frame_none',
    wings: 'wings_none',
    pet: 'pet_none',
    effect: 'fx_none',
    mood: 'mood_original',
  }
}

/** 見本用のコーデ（デモのときだけ使う） */
export const DEMO_LOADOUTS: { id: string; label: string; loadout: EquippedLoadout }[] = [
  {
    id: 'demo-usagi',
    label: 'うさ耳×サングラス',
    loadout: {
      ...defaultLoadout(),
      head: 'head_usagi',
      face: 'face_sunglasses',
      effect: 'fx_petals',
    },
  },
  {
    id: 'demo-hime',
    label: '桜姫のごほうびコーデ',
    loadout: {
      ...defaultLoadout(),
      character: 'cast_f10',
      head: 'head_crown',
      wings: 'extra_wings_angel',
      pet: 'extra_pet_cat',
      effect: 'fx_sparkles',
    },
  },
]

export function rarityTone(r: PartRarity): string {
  if (r === 'SSR') return 'from-amber-200 via-rose-200 to-violet-200'
  if (r === 'SR') return 'from-amber-100 to-yellow-50'
  if (r === 'R') return 'from-sky-100 to-white'
  return 'from-slate-50 to-white'
}

export function rarityBadgeClass(r: PartRarity): string {
  if (r === 'SSR') return 'bg-gradient-to-r from-amber-300 to-rose-300 text-[#4A2E20]'
  if (r === 'SR') return 'bg-[#FFE082] text-[#7A4E00]'
  if (r === 'R') return 'bg-[#DCEBFF] text-[#1E4D8C]'
  return 'bg-[#ECEFF1] text-[#546E7A]'
}

/** All unlockable item ids for "全アイテム試着モード" */
export function allItemIds(): string[] {
  return MOBAGE_ITEMS.map((i) => i.id)
}
