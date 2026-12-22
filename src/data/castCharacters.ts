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

/** 左目・右目・頭のてっぺんの座標と頭の幅から、アイテムの位置を決める */
function anchor(
  [leftX, leftY]: [number, number],
  [rightX, rightY]: [number, number],
  [headX, headY]: [number, number],
  headWidth: number,
): CharacterAnchor {
  return {
    face: { x: (leftX + rightX) / 2, y: (leftY + rightY) / 2 },
    eyeGap: Math.hypot(rightX - leftX, rightY - leftY),
    head: { x: headX, y: headY },
    headWidth,
    tilt: (Math.atan2(rightY - leftY, rightX - leftX) * 180) / Math.PI,
  }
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
}

export const CAST_CHARACTERS: CharacterDef[] = [
  { id: 'f01', name: 'さくら', title: '桜通りの看板娘', gender: '女性', rarity: 'N', intro: '元気なあいさつが得意。通りの人気者。', anchor: anchor([232, 200], [272, 194], [246, 123], 106), starter: true },
  { id: 'f02', name: 'すず', title: '夏祭りの売り子', gender: '女性', rarity: 'N', intro: '風鈴みたいに涼しい声で呼びこみ中。', anchor: anchor([231, 165], [264, 160], [247, 97], 93) },
  { id: 'f03', name: 'こはる', title: '春のかけだしPR', gender: '女性', rarity: 'N', intro: 'まだ新人。メモ帳はいつもびっしり。', anchor: anchor([230, 164], [262, 160], [245, 97], 93) },
  { id: 'f04', name: 'つむぎ', title: 'お茶屋の若おかみ', gender: '女性', rarity: 'R', intro: '一杯のお茶でお客さんと仲よくなる。', anchor: anchor([232, 155], [260, 153], [249, 97], 78) },
  { id: 'f05', name: 'みお', title: '港町の案内人', gender: '女性', rarity: 'R', intro: '道案内なら町でいちばん。', anchor: anchor([238, 161], [268, 156], [242, 97], 92) },
  { id: 'f06', name: 'もみじ', title: '秋祭りの太鼓打ち', gender: '女性', rarity: 'R', intro: '太鼓の音で会場の空気を変える。', anchor: anchor([230, 166], [265, 162], [239, 97], 87) },
  { id: 'f07', name: 'ゆき', title: '雪あかりの語り部', gender: '女性', rarity: 'SR', intro: '静かな語り口に、みんな足を止める。', anchor: anchor([230, 158], [259, 156], [244, 97], 81) },
  { id: 'f08', name: 'みやび', title: '藤の舞姫', gender: '女性', rarity: 'SR', intro: '舞いながら商品を紹介する名人。', anchor: anchor([238, 161], [267, 158], [242, 98], 88) },
  { id: 'f09', name: 'つきの', title: '月夜の姫君', gender: '女性', rarity: 'SSR', intro: '満月の夜だけお店に立つといううわさ。', anchor: anchor([231, 155], [258, 153], [246, 97], 76) },
  { id: 'f10', name: 'ひめか', title: '千本桜の姫', gender: '女性', rarity: 'SSR', intro: '歩いたあとに桜が咲く、伝説のPR。', anchor: anchor([237, 161], [267, 155], [241, 99], 87) },
  { id: 'm01', name: 'はやて', title: '桜通りの元気印', gender: '男性', rarity: 'N', intro: '荷物運びも声かけも全力。', anchor: anchor([234, 161], [262, 156], [244, 102], 83), starter: true },
  { id: 'm02', name: 'だいち', title: '焼きそば屋台の兄貴', gender: '男性', rarity: 'N', intro: '面倒見がよくて、後輩にモテる。', anchor: anchor([233, 185], [259, 181], [244, 132], 72) },
  { id: 'm03', name: 'ひなた', title: '朝市の青年', gender: '男性', rarity: 'N', intro: 'だれより早く来て会場をあたためる。', anchor: anchor([235, 162], [263, 157], [242, 101], 85) },
  { id: 'm04', name: 'そうま', title: '老舗の若だんな', gender: '男性', rarity: 'R', intro: 'ていねいな説明で信頼をつかむ。', anchor: anchor([234, 180], [257, 178], [246, 131], 67) },
  { id: 'm05', name: 'れん', title: '路地裏の絵師', gender: '男性', rarity: 'R', intro: 'POPを描かせたら右に出る者なし。', anchor: anchor([234, 160], [261, 155], [244, 102], 81) },
  { id: 'm06', name: 'なぎ', title: '海辺の案内役', gender: '男性', rarity: 'R', intro: 'おだやかで、待ち時間も楽しくする。', anchor: anchor([231, 193], [257, 190], [244, 141], 71) },
  { id: 'm07', name: 'しのぶ', title: '影ばしりの忍び', gender: '男性', rarity: 'SR', intro: '気づくと隣で商品をすすめている。', anchor: anchor([231, 166], [262, 164], [239, 103], 88) },
  { id: 'm08', name: 'つばさ', title: '風よびの天狗', gender: '男性', rarity: 'SR', intro: 'ひとあおぎで人の流れを呼ぶ。', anchor: anchor([232, 188], [258, 185], [244, 137], 68) },
  { id: 'm09', name: 'ぎんが', title: '星まつりの皇子', gender: '男性', rarity: 'SSR', intro: '願いごとを売り上げに変えるという。', anchor: anchor([233, 152], [258, 148], [242, 99], 72) },
  { id: 'm10', name: 'らいが', title: '雷神の跡つぎ', gender: '男性', rarity: 'SSR', intro: '声ひとつで会場がしびれる。', anchor: anchor([236, 162], [265, 158], [244, 102], 81) },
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
