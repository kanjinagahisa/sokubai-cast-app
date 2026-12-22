import type {
  EquippedLoadout,
  MobageItem,
  MobageSlot,
  PartRarity,
} from '../types/avatar'

const asset = (rel: string) => `${import.meta.env.BASE_URL}assets/mobage/${rel}`

export function mobageSrc(file: string | null | undefined): string | null {
  if (!file) return null
  if (file.startsWith('http') || file.startsWith('/') || file.startsWith('.')) {
    return file.startsWith('assets/')
      ? `${import.meta.env.BASE_URL}${file}`
      : file
  }
  return asset(file)
}

export const MOBAGE_ITEMS: MobageItem[] = [
  // —— Characters (10) ——
  {
    id: 'char_f_casual',
    slot: 'character',
    name: 'カジュアル女子',
    rarity: 'N',
    unlock: 'initial',
    priceCoins: null,
    priceAchievementPt: null,
    file: 'characters/char_f_casual.webp',
  },
  {
    id: 'char_f_staff',
    slot: 'character',
    name: 'PRスタッフ制服',
    rarity: 'R',
    unlock: 'initial',
    priceCoins: 280,
    priceAchievementPt: null,
    file: 'characters/char_f_staff.webp',
  },
  {
    id: 'char_f_idol',
    slot: 'character',
    name: 'アイドルステージ',
    rarity: 'SR',
    unlock: 'login_bonus',
    priceCoins: null,
    priceAchievementPt: 120,
    file: 'characters/char_f_idol.webp',
  },
  {
    id: 'char_f_gothic',
    slot: 'character',
    name: 'ゴシックロリータ',
    rarity: 'SR',
    unlock: 'achievement_pt',
    priceCoins: null,
    priceAchievementPt: 160,
    file: 'characters/char_f_gothic.webp',
  },
  {
    id: 'char_f_royal',
    slot: 'character',
    name: 'ロイヤルプリンセス',
    rarity: 'SSR',
    unlock: 'rank_reward',
    priceCoins: null,
    priceAchievementPt: 320,
    file: 'characters/char_f_royal.webp',
  },
  {
    id: 'char_f_cyber',
    slot: 'character',
    name: 'サイバーPR',
    rarity: 'SR',
    unlock: 'coin',
    priceCoins: 480,
    priceAchievementPt: null,
    file: 'characters/char_f_cyber.webp',
  },
  {
    id: 'char_m_casual',
    slot: 'character',
    name: 'カジュアル男子',
    rarity: 'N',
    unlock: 'coin',
    priceCoins: 120,
    priceAchievementPt: null,
    file: 'characters/char_m_casual.webp',
  },
  {
    id: 'char_m_staff',
    slot: 'character',
    name: '男性スタッフ制服',
    rarity: 'R',
    unlock: 'coin',
    priceCoins: 260,
    priceAchievementPt: null,
    file: 'characters/char_m_staff.webp',
  },
  {
    id: 'char_m_prince',
    slot: 'character',
    name: 'シルバープリンス',
    rarity: 'SR',
    unlock: 'achievement_pt',
    priceCoins: null,
    priceAchievementPt: 180,
    file: 'characters/char_m_prince.webp',
  },
  {
    id: 'char_m_sovereign',
    slot: 'character',
    name: '黄金ソブリン',
    rarity: 'SSR',
    unlock: 'rank_reward',
    priceCoins: null,
    priceAchievementPt: 340,
    file: 'characters/char_m_sovereign.webp',
  },

  // —— Backgrounds (6) ——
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
  return MOBAGE_ITEMS.find((i) => i.id === id)
}

export function itemsBySlot(slot: MobageSlot): MobageItem[] {
  return MOBAGE_ITEMS.filter((i) => i.slot === slot)
}

export function initialMobageIds(): string[] {
  return MOBAGE_ITEMS.filter((i) => i.unlock === 'initial').map((i) => i.id)
}

export function defaultLoadout(): EquippedLoadout {
  return {
    character: 'char_f_staff',
    background: 'bg_pastel_cafe',
    frame: 'frame_pastel_lace',
    wings: 'wings_none',
    pet: 'pet_none',
    effect: 'fx_stars',
    mood: 'mood_original',
  }
}

/** Showcase SSR demo loadouts for 1-tap try-on */
export const DEMO_LOADOUTS: { id: string; label: string; loadout: EquippedLoadout }[] = [
  {
    id: 'demo-royal',
    label: 'ロイヤルプリンセス SSR',
    loadout: {
      character: 'char_f_royal',
      background: 'bg_gold_vip',
      frame: 'frame_gold_rococo',
      wings: 'extra_wings_angel',
      pet: 'extra_pet_cat',
      effect: 'fx_sparkles',
      mood: 'mood_royal_gold',
    },
  },
  {
    id: 'demo-gothic',
    label: 'ゴシックロリータ',
    loadout: {
      character: 'char_f_gothic',
      background: 'bg_gothic_ballroom',
      frame: 'frame_gothic_silver',
      wings: 'extra_wings_gothic',
      pet: 'pet_none',
      effect: 'fx_petals',
      mood: 'mood_midnight',
    },
  },
  {
    id: 'demo-prince',
    label: 'シルバープリンス',
    loadout: {
      character: 'char_m_prince',
      background: 'bg_starry_palace',
      frame: 'frame_gothic_silver',
      wings: 'wings_none',
      pet: 'extra_pet_cat',
      effect: 'fx_stars',
      mood: 'mood_cool_blue',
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
