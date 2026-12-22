import type { MobageItem, PartRarity, UnlockSource } from '../types/avatar'

function item(
  id: string,
  name: string,
  rarity: PartRarity,
  priceCoins: number | null,
  unlock: UnlockSource = 'coin',
): MobageItem {
  return {
    id,
    slot: id.startsWith('head_') ? 'head' : 'face',
    name,
    rarity,
    unlock,
    priceCoins,
    priceAchievementPt: null,
    file: null,
  }
}

/** 頭と顔につけるアイテム。絵は components/Accessories.tsx に同じ id で描く */
export const ACCESSORY_ITEMS: MobageItem[] = [
  item('head_none', 'なし', 'N', null, 'initial'),
  item('head_usagi', 'うさ耳', 'R', 300),
  item('head_neko', 'ねこ耳', 'R', 300),
  item('head_ribbon', '大きなリボン', 'N', 120),
  item('head_hachimaki', 'ねじりはちまき', 'N', 100),
  item('head_cap', 'PRキャップ', 'N', 150),
  item('head_flower', '花かんむり', 'R', 260),
  item('head_kitsune', 'きつねのお面', 'SR', 500),
  item('head_oni', '鬼のつの', 'R', 280),
  item('head_santa', 'サンタ帽', 'R', 250),
  item('head_crown', '金のかんむり', 'SSR', 1200),
  item('face_none', 'なし', 'N', null, 'initial'),
  item('face_sunglasses', 'サングラス', 'R', 300),
  item('face_round', '丸めがね', 'N', 150),
  item('face_heart', 'ハートのサングラス', 'SR', 450),
  item('face_star', '星のサングラス', 'SR', 450),
  item('face_sakura', '桜のほっぺシール', 'N', 100),
  item('face_nose', '赤いおはな', 'N', 100),
]
