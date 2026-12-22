import type { MobageItem, PartRarity } from '../types/avatar'

/** キャラの絵の大きさ。20人とも同じ大きさの透明な台紙に、足元をそろえて置く */
export const CHARA_W = 480
export const CHARA_H = 720

/** アイテムをつける位置（台紙の上での座標） */
export interface CharacterAnchor {
  /** 両目のまん中 */
  face: { x: number; y: number }
  /** 左右の黒目の間の長さ */
  eyeGap: number
  /** 頭のてっぺん */
  head: { x: number; y: number }
  /** 髪を含めた頭の幅 */
  headWidth: number
  /** 顔のかたむき（度。右上がりがマイナス） */
  tilt: number
}

// 仮の絵は5種類の元絵の色ちがいなので、位置も元絵ごとに共通。
// 本番の絵に差し替えるときは、そのキャラの anchor も測り直す。
const GIRL: CharacterAnchor = {
  face: { x: 252, y: 197 },
  eyeGap: 40,
  head: { x: 246, y: 123 },
  headWidth: 106,
  tilt: -7,
}
const BOY_CASUAL: CharacterAnchor = {
  face: { x: 237, y: 228 },
  eyeGap: 56,
  head: { x: 217, y: 104 },
  headWidth: 172,
  tilt: -9,
}
const BOY_SUIT: CharacterAnchor = {
  face: { x: 239, y: 242 },
  eyeGap: 62,
  head: { x: 207, y: 107 },
  headWidth: 182,
  tilt: -13,
}
const BOY_FORMAL: CharacterAnchor = {
  face: { x: 232, y: 199 },
  eyeGap: 47,
  head: { x: 216, y: 101 },
  headWidth: 138,
  tilt: -9,
}
const BOY_CAPE: CharacterAnchor = {
  face: { x: 210, y: 189 },
  eyeGap: 43,
  head: { x: 196, y: 99 },
  headWidth: 130,
  tilt: -9,
}

interface CharacterDef {
  id: string
  name: string
  title: string
  gender: '女性' | '男性'
  rarity: PartRarity
  intro: string
  anchor: CharacterAnchor
  /** 最初から持っているキャラ */
  starter?: boolean
  /** 本番の絵が入ったら true にする */
  finalArt?: boolean
}

export const CAST_CHARACTERS: CharacterDef[] = [
  { id: 'f01', name: 'さくら', title: '桜通りの看板娘', gender: '女性', rarity: 'N', intro: '元気なあいさつが得意。通りの人気者。', anchor: GIRL, starter: true, finalArt: true },
  { id: 'f02', name: 'すず', title: '夏祭りの売り子', gender: '女性', rarity: 'N', intro: '風鈴みたいに涼しい声で呼びこみ中。', anchor: GIRL },
  { id: 'f03', name: 'こはる', title: '春のかけだしPR', gender: '女性', rarity: 'N', intro: 'まだ新人。メモ帳はいつもびっしり。', anchor: GIRL },
  { id: 'f04', name: 'つむぎ', title: 'お茶屋の若おかみ', gender: '女性', rarity: 'R', intro: '一杯のお茶でお客さんと仲よくなる。', anchor: GIRL },
  { id: 'f05', name: 'みお', title: '港町の案内人', gender: '女性', rarity: 'R', intro: '道案内なら町でいちばん。', anchor: GIRL },
  { id: 'f06', name: 'もみじ', title: '秋祭りの太鼓打ち', gender: '女性', rarity: 'R', intro: '太鼓の音で会場の空気を変える。', anchor: GIRL },
  { id: 'f07', name: 'ゆき', title: '雪あかりの語り部', gender: '女性', rarity: 'SR', intro: '静かな語り口に、みんな足を止める。', anchor: GIRL },
  { id: 'f08', name: 'みやび', title: '藤の舞姫', gender: '女性', rarity: 'SR', intro: '舞いながら商品を紹介する名人。', anchor: GIRL },
  { id: 'f09', name: 'つきの', title: '月夜の姫君', gender: '女性', rarity: 'SSR', intro: '満月の夜だけお店に立つといううわさ。', anchor: GIRL },
  { id: 'f10', name: 'ひめか', title: '千本桜の姫', gender: '女性', rarity: 'SSR', intro: '歩いたあとに桜が咲く、伝説のPR。', anchor: GIRL },
  { id: 'm01', name: 'はやて', title: '桜通りの元気印', gender: '男性', rarity: 'N', intro: '荷物運びも声かけも全力。', anchor: BOY_CASUAL, starter: true },
  { id: 'm02', name: 'だいち', title: '焼きそば屋台の兄貴', gender: '男性', rarity: 'N', intro: '面倒見がよくて、後輩にモテる。', anchor: BOY_CASUAL },
  { id: 'm03', name: 'ひなた', title: '朝市の青年', gender: '男性', rarity: 'N', intro: 'だれより早く来て会場をあたためる。', anchor: BOY_CASUAL },
  { id: 'm04', name: 'そうま', title: '老舗の若だんな', gender: '男性', rarity: 'R', intro: 'ていねいな説明で信頼をつかむ。', anchor: BOY_SUIT },
  { id: 'm05', name: 'れん', title: '路地裏の絵師', gender: '男性', rarity: 'R', intro: 'POPを描かせたら右に出る者なし。', anchor: BOY_CASUAL },
  { id: 'm06', name: 'なぎ', title: '海辺の案内役', gender: '男性', rarity: 'R', intro: 'おだやかで、待ち時間も楽しくする。', anchor: BOY_SUIT },
  { id: 'm07', name: 'しのぶ', title: '影ばしりの忍び', gender: '男性', rarity: 'SR', intro: '気づくと隣で商品をすすめている。', anchor: BOY_FORMAL },
  { id: 'm08', name: 'つばさ', title: '風よびの天狗', gender: '男性', rarity: 'SR', intro: 'ひとあおぎで人の流れを呼ぶ。', anchor: BOY_CAPE },
  { id: 'm09', name: 'ぎんが', title: '星まつりの皇子', gender: '男性', rarity: 'SSR', intro: '願いごとを売り上げに変えるという。', anchor: BOY_FORMAL },
  { id: 'm10', name: 'らいが', title: '雷神の跡つぎ', gender: '男性', rarity: 'SSR', intro: '声ひとつで会場がしびれる。', anchor: BOY_CAPE },
]

const itemId = (id: string) => `cast_${id}`

export const CHARACTER_ITEMS: MobageItem[] = CAST_CHARACTERS.map((c) => ({
  id: itemId(c.id),
  slot: 'character',
  name: c.name,
  rarity: c.rarity,
  unlock: c.starter ? 'initial' : 'gacha',
  priceCoins: null,
  priceAchievementPt: null,
  file: `assets/cast/${c.id}.webp`,
  description: c.title,
  temporaryArt: !c.finalArt,
}))

/** 旧キャラ（char_f_… / char_m_…）で保存されたデータは、最初の2人に読みかえる */
export function legacyCharacterId(id: string): string {
  if (id.startsWith('char_f_')) return 'cast_f01'
  if (id.startsWith('char_m_')) return 'cast_m01'
  return id
}

export function getCharacter(id: string): CharacterDef {
  const current = legacyCharacterId(id)
  return (
    CAST_CHARACTERS.find((c) => itemId(c.id) === current) ?? CAST_CHARACTERS[0]
  )
}
