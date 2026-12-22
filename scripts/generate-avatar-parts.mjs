/**
 * Generates src/data/avatarParts.generated.ts with exactly 305 unique parts.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const out = path.join(__dirname, '../src/data/avatarParts.generated.ts')

/** @typedef {'N'|'R'|'SR'|'SSR'} Rarity */
/** @typedef {'initial'|'coin'|'achievement_pt'|'login_bonus'|'attendance_bonus'|'rank_reward'} Unlock */

/**
 * @param {string} slot
 * @param {Array<{name:string, style:string, colors:string[], accent?:string, rarity:Rarity, unlock:Unlock, priceCoins?:number, priceAchievementPt?:number, fullBody?:boolean}>} defs
 */
function expand(slot, defs) {
  return defs.map((d, i) => ({
    id: `${slot}-${String(i + 1).padStart(3, '0')}`,
    slot,
    name: d.name,
    rarity: d.rarity,
    unlock: d.unlock,
    priceCoins: d.priceCoins ?? null,
    priceAchievementPt: d.priceAchievementPt ?? null,
    style: d.style,
    colors: d.colors,
    accent: d.accent ?? null,
    fullBody: d.fullBody ?? false,
  }))
}

const skinTones = [
  ['#FFE4C8', '#F0C2A0', '#E0A882'],
  ['#FFD9B8', '#E8B894', '#D4A07A'],
  ['#F5C9A8', '#DFA888', '#C99270'],
  ['#E8B898', '#D09878', '#B87A58'],
  ['#FFE8D6', '#F5D0B4', '#E8BC9A'],
  ['#F0C8A8', '#D8A888', '#C09070'],
  ['#FFDEC4', '#EBB898', '#D6A07C'],
  ['#EAD0B8', '#D4B090', '#BE9470'],
]

const body = expand('body', [
  { name: 'スタンダード立ち', style: 'neutral', colors: skinTones[0], rarity: 'N', unlock: 'initial' },
  { name: '元気ポーズ', style: 'energetic', colors: skinTones[1], rarity: 'N', unlock: 'coin', priceCoins: 80 },
  { name: 'アイドルポーズ', style: 'idol', colors: skinTones[2], rarity: 'R', unlock: 'coin', priceCoins: 220 },
  { name: '自信満々ポーズ', style: 'confident', colors: skinTones[3], rarity: 'R', unlock: 'achievement_pt', priceAchievementPt: 40 },
  { name: '明るい肌・元気', style: 'energetic', colors: skinTones[4], rarity: 'N', unlock: 'coin', priceCoins: 100 },
  { name: 'ナチュラル肌・標準', style: 'neutral', colors: skinTones[5], rarity: 'N', unlock: 'coin', priceCoins: 80 },
  { name: 'クール肌・自信', style: 'confident', colors: skinTones[6], rarity: 'R', unlock: 'attendance_bonus' },
  { name: 'ウォーム肌・アイドル', style: 'idol', colors: skinTones[7], rarity: 'SR', unlock: 'rank_reward' },
])

const hairStyles = [
  ['スパイキーショート', 'spiky'],
  ['爽やかショート', 'short'],
  ['ウルフカット', 'wolf'],
  ['ボブ', 'bob'],
  ['ロングストレート', 'long'],
  ['ツインテール', 'twintail'],
  ['ポニーテール', 'ponytail'],
  ['姫カット', 'hime'],
  ['ウェーブロング', 'wavy'],
  ['レイヤーロング', 'layered'],
]
const hairColors = [
  ['ブラウン', ['#6B3F2A', '#3D2418', '#A06A48']],
  ['ブラック', ['#2A1A14', '#120C0A', '#4A3228']],
  ['アッシュ', ['#8A7A72', '#5A4E48', '#B8AAA2']],
  ['ゴールド', ['#E8C060', '#C89830', '#FFE08A']],
  ['ピンク', ['#F0A0C0', '#D07098', '#FFC8E0']],
  ['シルバー', ['#C8D0D8', '#8A949E', '#E8EEF4']],
  ['バーガンディー', ['#8A2848', '#5A1830', '#B84868']],
  ['ツートン青', ['#3A4A6A', '#1A2438', '#E8B090']],
]
const hair = []
let hi = 0
// 10 styles × 4 colors = 40 so every hairstyle is represented
const hairColorPick = hairColors.slice(0, 4)
for (const [sName, style] of hairStyles) {
  for (const [cName, colors] of hairColorPick) {
    if (hair.length >= 40) break
    hi++
    const rarity =
      style === 'spiky' || style === 'short'
        ? 'N'
        : style === 'wolf' || style === 'bob' || style === 'ponytail'
          ? 'R'
          : style === 'long' || style === 'hime' || style === 'wavy'
            ? 'SR'
            : 'SSR'
    const unlock =
      hi === 1
        ? 'initial'
        : rarity === 'N' || rarity === 'R'
          ? 'coin'
          : rarity === 'SR'
            ? 'achievement_pt'
            : 'rank_reward'
    hair.push({
      id: `hair-${String(hi).padStart(3, '0')}`,
      slot: 'hair',
      name: `${cName}${sName}`,
      rarity,
      unlock,
      priceCoins: unlock === 'coin' ? (rarity === 'N' ? 120 : 280) : null,
      priceAchievementPt: unlock === 'achievement_pt' ? 80 : null,
      style,
      colors,
      accent: null,
      fullBody: false,
    })
  }
}

const eyeStyles = [
  ['クラシックきらめき', 'classic'],
  ['ビッグラウンド', 'round'],
  ['やさしたれ目', 'droop'],
  ['クールシャープ', 'sharp'],
  ['キャットアイ', 'cat'],
  ['ウインク', 'wink'],
  ['自信スマイル目', 'confident'],
  ['アイドルスパークル', 'idol'],
  ['半月スリープ', 'sleepy'],
  ['キラキラ星目', 'starry'],
]
const irisColors = [
  ['ブラウン', '#6B3A22'],
  ['ハニー', '#A86830'],
  ['レッド', '#C03040'],
  ['ブルー', '#3060C0'],
  ['バイオレット', '#7040B0'],
  ['ゴールド', '#D0A020'],
  ['エメラルド', '#208060'],
]
const eyes = []
let ei = 0
for (const [eName, style] of eyeStyles) {
  for (const [iName, iris] of irisColors) {
    if (eyes.length >= 30) break
    ei++
    const rarity = ei <= 8 ? 'N' : ei <= 18 ? 'R' : ei <= 26 ? 'SR' : 'SSR'
    eyes.push({
      id: `eyes-${String(ei).padStart(3, '0')}`,
      slot: 'eyes',
      name: `${iName}${eName}`,
      rarity,
      unlock: ei === 1 ? 'initial' : rarity === 'SSR' ? 'rank_reward' : rarity === 'SR' ? 'achievement_pt' : 'coin',
      priceCoins: rarity === 'N' || rarity === 'R' ? (rarity === 'N' ? 90 : 200) : null,
      priceAchievementPt: rarity === 'SR' ? 60 : null,
      style,
      colors: ['#4A2E20', iris, '#FFFFFF'],
      accent: '#FFB0C0',
      fullBody: false,
    })
  }
  if (eyes.length >= 30) break
}

const topDefs = [
  { name: '白タンクトップ（初期）', style: 'tank_white', colors: ['#F8FAFC', '#E2E8F0'], rarity: 'N', unlock: 'initial' },
  { name: 'ストライプシャツ＋茶ベスト', style: 'stripe_vest', colors: ['#F5F0E6', '#8B5A3C', '#E8E0D0'], rarity: 'N', unlock: 'coin', priceCoins: 150 },
  { name: 'サファリジャケット', style: 'safari', colors: ['#C4A574', '#8A7048', '#F5E6C8'], rarity: 'R', unlock: 'coin', priceCoins: 320 },
  { name: 'ソクバイ公式ポロ', style: 'polo_official', colors: ['#F28C45', '#D96C2B', '#202C43'], rarity: 'R', unlock: 'achievement_pt', priceAchievementPt: 50 },
  { name: 'ネイビーブレザー', style: 'blazer', colors: ['#1E3A5F', '#0F2440', '#F8FAFC'], rarity: 'R', unlock: 'coin', priceCoins: 400 },
  { name: 'タキシード', style: 'tuxedo', colors: ['#1A1A1A', '#111111', '#F8FAFC'], rarity: 'SR', unlock: 'achievement_pt', priceAchievementPt: 120 },
  { name: 'ビジネススーツ', style: 'suit', colors: ['#2C3E50', '#1A252F', '#E8EEF4'], rarity: 'R', unlock: 'coin', priceCoins: 380 },
  { name: '豪華赤着物', style: 'kimono_red', colors: ['#C41E3A', '#8B0000', '#FFD700'], rarity: 'SSR', unlock: 'achievement_pt', priceAchievementPt: 280, fullBody: true },
  { name: '黄金の君主装束', style: 'sovereign_gold', colors: ['#FFD700', '#B8860B', '#FFF8DC'], rarity: 'SSR', unlock: 'rank_reward', fullBody: true },
  { name: 'アイドルステージドレス', style: 'idol_dress', colors: ['#FF69B4', '#FF1493', '#FFFFFF'], rarity: 'SR', unlock: 'login_bonus', fullBody: true },
  { name: 'ゴシックコーデ', style: 'gothic', colors: ['#2D1B2E', '#1A0F1C', '#C0C0C0'], rarity: 'SR', unlock: 'achievement_pt', priceAchievementPt: 150, fullBody: true },
  { name: 'ピンクプリンセスドレス', style: 'princess', colors: ['#FFB6C1', '#FF69B4', '#FFF0F5'], rarity: 'SSR', unlock: 'achievement_pt', priceAchievementPt: 260, fullBody: true },
  { name: 'パティシエ制服', style: 'patissier', colors: ['#FFFFFF', '#F0F0F0', '#8B4513'], rarity: 'R', unlock: 'coin', priceCoins: 280 },
  { name: 'バリスタエプロン', style: 'barista', colors: ['#5D4037', '#3E2723', '#D7CCC8'], rarity: 'R', unlock: 'coin', priceCoins: 260 },
  { name: 'サイバーPRジャケット', style: 'cyber', colors: ['#00E5FF', '#006064', '#212121'], rarity: 'SR', unlock: 'achievement_pt', priceAchievementPt: 140 },
  { name: 'Sランク王室マント', style: 'royal_mantle', colors: ['#6A1B9A', '#4A148C', '#FFD700'], rarity: 'SSR', unlock: 'rank_reward', fullBody: true },
  { name: 'デニムジャケット', style: 'denim', colors: ['#3D5A80', '#293241', '#E0E1DD'], rarity: 'N', unlock: 'coin', priceCoins: 180 },
  { name: 'パーカーカジュアル', style: 'hoodie', colors: ['#4CAF50', '#2E7D32', '#C8E6C9'], rarity: 'N', unlock: 'coin', priceCoins: 160 },
  { name: 'ニットセーター', style: 'knit', colors: ['#E57373', '#C62828', '#FFCDD2'], rarity: 'N', unlock: 'coin', priceCoins: 170 },
  { name: 'オフィスカジュアル', style: 'office_casual', colors: ['#5C6BC0', '#3949AB', '#E8EAF6'], rarity: 'R', unlock: 'coin', priceCoins: 300 },
  { name: '浴衣・紺', style: 'yukata', colors: ['#1565C0', '#0D47A1', '#FFFFFF'], rarity: 'SR', unlock: 'attendance_bonus', fullBody: true },
  { name: 'チャイナドレス', style: 'china', colors: ['#D32F2F', '#B71C1C', '#FFD54F'], rarity: 'SR', unlock: 'achievement_pt', priceAchievementPt: 160, fullBody: true },
  { name: 'セーラー服', style: 'sailor', colors: ['#FFFFFF', '#1565C0', '#E53935'], rarity: 'R', unlock: 'coin', priceCoins: 340 },
  { name: 'ライブTシャツ', style: 'band_tee', colors: ['#212121', '#000000', '#E91E63'], rarity: 'N', unlock: 'coin', priceCoins: 140 },
  { name: 'レインコート', style: 'raincoat', colors: ['#29B6F6', '#0288D1', '#E1F5FE'], rarity: 'N', unlock: 'coin', priceCoins: 190 },
]
// pad tops to 55 with color variants
const topColorPacks = [
  ['#F28C45', '#D96C2B', '#FFF3E8'],
  ['#13A899', '#0F766E', '#E6F7F4'],
  ['#7E57C2', '#5E35B1', '#EDE7F6'],
  ['#EF5350', '#C62828', '#FFEBEE'],
  ['#42A5F5', '#1565C0', '#E3F2FD'],
  ['#FFA726', '#EF6C00', '#FFF3E0'],
  ['#66BB6A', '#2E7D32', '#E8F5E9'],
  ['#AB47BC', '#6A1B9A', '#F3E5F5'],
  ['#26C6DA', '#00838F', '#E0F7FA'],
  ['#8D6E63', '#4E342E', '#EFEBE9'],
]
const tops = expand('tops', topDefs)
while (tops.length < 55) {
  const i = tops.length
  const pack = topColorPacks[i % topColorPacks.length]
  const base = topDefs[i % topDefs.length]
  const rarity = i < 35 ? 'N' : i < 48 ? 'R' : 'SR'
  tops.push({
    id: `tops-${String(i + 1).padStart(3, '0')}`,
    slot: 'tops',
    name: `${base.name}・カラー${(i % 10) + 1}`,
    rarity,
    unlock: rarity === 'SR' ? 'achievement_pt' : 'coin',
    priceCoins: rarity === 'SR' ? null : rarity === 'R' ? 300 : 160,
    priceAchievementPt: rarity === 'SR' ? 100 : null,
    style: base.style,
    colors: pack,
    accent: base.colors[2] ?? null,
    fullBody: base.fullBody ?? false,
  })
}

const bottomDefs = [
  { name: 'グレーショートパンツ（初期）', style: 'shorts_gray', colors: ['#9E9E9E', '#757575'], rarity: 'N', unlock: 'initial' },
  { name: 'チノパン', style: 'chino', colors: ['#D2B48C', '#A08060'], rarity: 'N', unlock: 'coin', priceCoins: 120 },
  { name: 'スキニーデニム', style: 'jeans', colors: ['#3D5A80', '#293241'], rarity: 'N', unlock: 'coin', priceCoins: 140 },
  { name: 'プリーツスカート', style: 'pleated', colors: ['#5C6BC0', '#3949AB'], rarity: 'R', unlock: 'coin', priceCoins: 220 },
  { name: 'レーススカート', style: 'lace', colors: ['#F8BBD0', '#F48FB1'], rarity: 'R', unlock: 'coin', priceCoins: 260 },
  { name: '袴スタイル', style: 'hakama', colors: ['#1A237E', '#0D1470'], rarity: 'SR', unlock: 'achievement_pt', priceAchievementPt: 90 },
  { name: 'テーラードスラックス', style: 'slacks', colors: ['#37474F', '#263238'], rarity: 'R', unlock: 'coin', priceCoins: 240 },
  { name: 'オーバーオール', style: 'overalls', colors: ['#546E7A', '#37474F'], rarity: 'R', unlock: 'coin', priceCoins: 250 },
  { name: 'カーゴパンツ', style: 'cargo', colors: ['#6D4C41', '#4E342E'], rarity: 'N', unlock: 'coin', priceCoins: 150 },
  { name: 'フレアスカート', style: 'flare', colors: ['#EC407A', '#C2185B'], rarity: 'R', unlock: 'coin', priceCoins: 230 },
]
const bottoms = expand('bottoms', bottomDefs)
while (bottoms.length < 25) {
  const i = bottoms.length
  const base = bottomDefs[i % bottomDefs.length]
  const pack = topColorPacks[i % topColorPacks.length].slice(0, 2)
  bottoms.push({
    id: `bottoms-${String(i + 1).padStart(3, '0')}`,
    slot: 'bottoms',
    name: `${base.name.replace('（初期）', '')}・色${(i % 8) + 1}`,
    rarity: i < 16 ? 'N' : 'R',
    unlock: 'coin',
    priceCoins: i < 16 ? 130 : 220,
    priceAchievementPt: null,
    style: base.style,
    colors: pack,
    accent: null,
    fullBody: false,
  })
}

const shoeDefs = [
  { name: '裸足（初期）', style: 'barefoot', colors: ['#F0C2A0', '#E0A882'], rarity: 'N', unlock: 'initial' },
  { name: 'スニーカー', style: 'sneakers', colors: ['#FFFFFF', '#212121'], rarity: 'N', unlock: 'coin', priceCoins: 100 },
  { name: 'ローファー', style: 'loafers', colors: ['#5D4037', '#3E2723'], rarity: 'N', unlock: 'coin', priceCoins: 140 },
  { name: 'ブーツ', style: 'boots', colors: ['#3E2723', '#1B0000'], rarity: 'R', unlock: 'coin', priceCoins: 240 },
  { name: '厚底シューズ', style: 'platform', colors: ['#E91E63', '#880E4F'], rarity: 'R', unlock: 'coin', priceCoins: 280 },
  { name: 'パンプス', style: 'pumps', colors: ['#C62828', '#8E0000'], rarity: 'R', unlock: 'coin', priceCoins: 260 },
  { name: 'ドレスシューズ', style: 'dress', colors: ['#212121', '#000000'], rarity: 'R', unlock: 'coin', priceCoins: 250 },
  { name: '草履', style: 'zori', colors: ['#F5E6C8', '#8B4513'], rarity: 'SR', unlock: 'achievement_pt', priceAchievementPt: 70 },
  { name: 'ガラスの靴', style: 'glass', colors: ['#E0F7FA', '#80DEEA'], rarity: 'SSR', unlock: 'achievement_pt', priceAchievementPt: 200 },
  { name: 'サイバーブーツ', style: 'cyber_boots', colors: ['#00E5FF', '#212121'], rarity: 'SR', unlock: 'achievement_pt', priceAchievementPt: 110 },
]
const shoes = expand('shoes', shoeDefs)
while (shoes.length < 22) {
  const i = shoes.length
  const base = shoeDefs[i % shoeDefs.length]
  shoes.push({
    id: `shoes-${String(i + 1).padStart(3, '0')}`,
    slot: 'shoes',
    name: `${base.name.replace('（初期）', '')}・${i}`,
    rarity: i < 14 ? 'N' : 'R',
    unlock: 'coin',
    priceCoins: 120 + i * 8,
    priceAchievementPt: null,
    style: base.style,
    colors: topColorPacks[i % topColorPacks.length].slice(0, 2),
    accent: null,
    fullBody: false,
  })
}

const headDefs = [
  { name: 'なし', style: 'none', colors: ['transparent'], rarity: 'N', unlock: 'initial' },
  { name: '黒縁メガネ', style: 'glasses_black', colors: ['#212121', '#90A4AE'], rarity: 'N', unlock: 'coin', priceCoins: 120 },
  { name: '丸メガネ', style: 'glasses_round', colors: ['#5D4037', '#BCAAA4'], rarity: 'N', unlock: 'coin', priceCoins: 130 },
  { name: 'サングラス', style: 'sunglasses', colors: ['#212121', '#37474F'], rarity: 'R', unlock: 'coin', priceCoins: 220 },
  { name: 'リボン', style: 'ribbon', colors: ['#E91E63', '#F8BBD0'], rarity: 'N', unlock: 'coin', priceCoins: 100 },
  { name: 'バラのミニハット', style: 'rose_hat', colors: ['#C62828', '#FFD700'], rarity: 'SR', unlock: 'achievement_pt', priceAchievementPt: 90 },
  { name: 'ベレー帽', style: 'beret', colors: ['#B71C1C', '#5D4037'], rarity: 'R', unlock: 'coin', priceCoins: 200 },
  { name: 'ティアラ', style: 'tiara', colors: ['#FFD700', '#FFF8E1'], rarity: 'SR', unlock: 'login_bonus' },
  { name: '王冠', style: 'crown', colors: ['#FFD700', '#FF6F00'], rarity: 'SSR', unlock: 'rank_reward' },
  { name: '猫耳', style: 'cat_ears', colors: ['#FFCC80', '#5D4037'], rarity: 'R', unlock: 'coin', priceCoins: 240 },
  { name: 'PRヘッドセット', style: 'headset', colors: ['#212121', '#F28C45'], rarity: 'R', unlock: 'achievement_pt', priceAchievementPt: 45 },
  { name: 'ヘアバンド', style: 'headband', colors: ['#42A5F5', '#1565C0'], rarity: 'N', unlock: 'coin', priceCoins: 90 },
  { name: 'かんざし', style: 'kanzashi', colors: ['#FFD700', '#E91E63'], rarity: 'SR', unlock: 'achievement_pt', priceAchievementPt: 85 },
  { name: '天使の輪', style: 'halo', colors: ['#FFE082', '#FFD54F'], rarity: 'SSR', unlock: 'achievement_pt', priceAchievementPt: 220 },
]
const head = expand('head', headDefs)
while (head.length < 35) {
  const i = head.length
  const base = headDefs[(i % (headDefs.length - 1)) + 1]
  head.push({
    id: `head-${String(i + 1).padStart(3, '0')}`,
    slot: 'head',
    name: `${base.name}・${(i % 9) + 1}`,
    rarity: i < 22 ? 'N' : i < 30 ? 'R' : 'SR',
    unlock: i < 30 ? 'coin' : 'achievement_pt',
    priceCoins: i < 30 ? 110 + i * 5 : null,
    priceAchievementPt: i >= 30 ? 70 : null,
    style: base.style,
    colors: topColorPacks[i % topColorPacks.length].slice(0, 2),
    accent: null,
    fullBody: false,
  })
}

const handDefs = [
  { name: 'なし', style: 'none', colors: ['transparent'], rarity: 'N', unlock: 'initial' },
  { name: '試食トレイ', style: 'tray', colors: ['#ECEFF1', '#F28C45'], rarity: 'N', unlock: 'attendance_bonus' },
  { name: 'ハンドマイク', style: 'mic', colors: ['#212121', '#F28C45'], rarity: 'R', unlock: 'coin', priceCoins: 200 },
  { name: 'イベントボード', style: 'board', colors: ['#FFFFFF', '#F28C45'], rarity: 'N', unlock: 'coin', priceCoins: 120 },
  { name: '手鏡', style: 'mirror', colors: ['#FFD700', '#E1BEE7'], rarity: 'R', unlock: 'coin', priceCoins: 180 },
  { name: 'ドリンクカップ', style: 'cup', colors: ['#FFFFFF', '#8D6E63'], rarity: 'N', unlock: 'coin', priceCoins: 80 },
  { name: 'スマホ', style: 'phone', colors: ['#212121', '#90CAF9'], rarity: 'N', unlock: 'coin', priceCoins: 100 },
  { name: 'タブレット', style: 'tablet', colors: ['#37474F', '#90A4AE'], rarity: 'R', unlock: 'coin', priceCoins: 220 },
  { name: '花束', style: 'bouquet', colors: ['#E91E63', '#FFD54F'], rarity: 'SR', unlock: 'achievement_pt', priceAchievementPt: 80 },
  { name: '日本刀', style: 'katana', colors: ['#B0BEC5', '#4A2E20'], rarity: 'SSR', unlock: 'achievement_pt', priceAchievementPt: 240 },
  { name: 'ギター', style: 'guitar', colors: ['#8D6E63', '#FFD54F'], rarity: 'SR', unlock: 'coin', priceCoins: 400 },
  { name: 'ぬいぐるみ', style: 'plush', colors: ['#F8BBD0', '#FFFFFF'], rarity: 'R', unlock: 'login_bonus' },
  { name: '金トロフィー', style: 'trophy', colors: ['#FFD700', '#FF8F00'], rarity: 'SSR', unlock: 'rank_reward' },
  { name: 'シャンパングラス', style: 'champagne', colors: ['#E0F7FA', '#FFD700'], rarity: 'SR', unlock: 'achievement_pt', priceAchievementPt: 95 },
  { name: '扇子', style: 'fan', colors: ['#EF5350', '#FFD700'], rarity: 'R', unlock: 'coin', priceCoins: 210 },
  { name: '魔法の杖', style: 'wand', colors: ['#7E57C2', '#FFD700'], rarity: 'SSR', unlock: 'achievement_pt', priceAchievementPt: 210 },
]
const hand = expand('hand', handDefs)
while (hand.length < 33) {
  const i = hand.length
  const base = handDefs[(i % (handDefs.length - 1)) + 1]
  hand.push({
    id: `hand-${String(i + 1).padStart(3, '0')}`,
    slot: 'hand',
    name: `${base.name}・型${(i % 7) + 1}`,
    rarity: i < 20 ? 'N' : i < 28 ? 'R' : 'SR',
    unlock: i < 28 ? 'coin' : 'achievement_pt',
    priceCoins: i < 28 ? 100 + i * 6 : null,
    priceAchievementPt: i >= 28 ? 75 : null,
    style: base.style,
    colors: topColorPacks[i % topColorPacks.length].slice(0, 2),
    accent: null,
    fullBody: false,
  })
}

const bgDefs = [
  { name: 'スターターグレー', style: 'plain_gray', colors: ['#ECEFF1', '#CFD8DC'], rarity: 'N', unlock: 'initial' },
  { name: 'ブルースカイ', style: 'sky', colors: ['#81D4FA', '#E1F5FE'], rarity: 'N', unlock: 'coin', priceCoins: 100 },
  { name: 'スタイリッシュカフェ', style: 'cafe', colors: ['#8D6E63', '#D7CCC8', '#FFF8E1'], rarity: 'R', unlock: 'coin', priceCoins: 280 },
  { name: 'モールイベントブース', style: 'mall', colors: ['#FFCC80', '#FFE0B2', '#F28C45'], rarity: 'R', unlock: 'achievement_pt', priceAchievementPt: 40 },
  { name: 'ネオンステージ', style: 'neon', colors: ['#311B92', '#E040FB', '#00E5FF'], rarity: 'SR', unlock: 'achievement_pt', priceAchievementPt: 130 },
  { name: '桜吹雪', style: 'sakura', colors: ['#F8BBD0', '#FCE4EC', '#FFFFFF'], rarity: 'SR', unlock: 'login_bonus' },
  { name: '黄金の龍', style: 'gold_dragon', colors: ['#FFD700', '#BF360C', '#212121'], rarity: 'SSR', unlock: 'achievement_pt', priceAchievementPt: 300 },
  { name: 'バラ園', style: 'rose_garden', colors: ['#E91E63', '#F8BBD0', '#C8E6C9'], rarity: 'SR', unlock: 'achievement_pt', priceAchievementPt: 140 },
  { name: 'ゴシック市松', style: 'gothic_check', colors: ['#212121', '#F5F5F5', '#6A1B9A'], rarity: 'SSR', unlock: 'achievement_pt', priceAchievementPt: 250 },
  { name: 'シティナイト', style: 'city_night', colors: ['#0D1B2A', '#1B263B', '#FFD54F'], rarity: 'R', unlock: 'coin', priceCoins: 300 },
  { name: 'ビーチ', style: 'beach', colors: ['#4FC3F7', '#FFE082', '#FFFFFF'], rarity: 'R', unlock: 'coin', priceCoins: 260 },
  { name: '星空', style: 'starry', colors: ['#1A237E', '#311B92', '#FFE082'], rarity: 'SR', unlock: 'attendance_bonus' },
  { name: 'Sランク玉座', style: 'throne', colors: ['#4A148C', '#FFD700', '#212121'], rarity: 'SSR', unlock: 'rank_reward' },
]
const bg = expand('bg', bgDefs)
while (bg.length < 32) {
  const i = bg.length
  const base = bgDefs[i % bgDefs.length]
  bg.push({
    id: `bg-${String(i + 1).padStart(3, '0')}`,
    slot: 'bg',
    name: `${base.name}・バリエーション${(i % 6) + 1}`,
    rarity: i < 18 ? 'N' : i < 26 ? 'R' : 'SR',
    unlock: i < 26 ? 'coin' : 'achievement_pt',
    priceCoins: i < 26 ? 120 + i * 8 : null,
    priceAchievementPt: i >= 26 ? 100 : null,
    style: base.style,
    colors: topColorPacks[i % topColorPacks.length],
    accent: null,
    fullBody: false,
  })
}

const frameDefs = [
  { name: 'なし', style: 'none', colors: ['transparent'], rarity: 'N', unlock: 'initial' },
  { name: '浮かぶ音符', style: 'notes', colors: ['#7E57C2', '#FFD54F'], rarity: 'R', unlock: 'coin', priceCoins: 200 },
  { name: 'きらめきスター', style: 'stars', colors: ['#FFD700', '#FFF59D'], rarity: 'R', unlock: 'coin', priceCoins: 220 },
  { name: '舞い散る花びら', style: 'petals', colors: ['#F8BBD0', '#E91E63'], rarity: 'R', unlock: 'coin', priceCoins: 210 },
  { name: 'ピンクパール＆ローズ', style: 'pearl_rose', colors: ['#F8BBD0', '#FFD700', '#E91E63'], rarity: 'SSR', unlock: 'achievement_pt', priceAchievementPt: 220 },
  { name: '金箔オーネート', style: 'gold_foil', colors: ['#FFD700', '#BF360C'], rarity: 'SSR', unlock: 'achievement_pt', priceAchievementPt: 260 },
  { name: 'ネオンボーダー', style: 'neon_border', colors: ['#00E5FF', '#E040FB'], rarity: 'SR', unlock: 'achievement_pt', priceAchievementPt: 120 },
  { name: '炎のオーラ', style: 'flame', colors: ['#FF6D00', '#FFD600'], rarity: 'SR', unlock: 'achievement_pt', priceAchievementPt: 130 },
  { name: '桜フレーム', style: 'sakura_frame', colors: ['#F8BBD0', '#FFFFFF'], rarity: 'SR', unlock: 'login_bonus' },
  { name: 'Sランクホログラム', style: 'hologram', colors: ['#18FFFF', '#FFD700', '#EA80FC'], rarity: 'SSR', unlock: 'rank_reward' },
]
const frame = expand('frame', frameDefs)
while (frame.length < 25) {
  const i = frame.length
  const base = frameDefs[(i % (frameDefs.length - 1)) + 1]
  frame.push({
    id: `frame-${String(i + 1).padStart(3, '0')}`,
    slot: 'frame',
    name: `${base.name}・${(i % 5) + 1}`,
    rarity: i < 14 ? 'R' : i < 21 ? 'SR' : 'SSR',
    unlock: i < 14 ? 'coin' : 'achievement_pt',
    priceCoins: i < 14 ? 200 + i * 10 : null,
    priceAchievementPt: i >= 14 ? 110 + (i - 14) * 15 : null,
    style: base.style,
    colors: topColorPacks[i % topColorPacks.length].slice(0, 2),
    accent: null,
    fullBody: false,
  })
}

const all = [...body, ...hair, ...eyes, ...tops, ...bottoms, ...shoes, ...head, ...hand, ...bg, ...frame]

const counts = Object.fromEntries(
  ['body', 'hair', 'eyes', 'tops', 'bottoms', 'shoes', 'head', 'hand', 'bg', 'frame'].map((s) => [
    s,
    all.filter((p) => p.slot === s).length,
  ]),
)

if (all.length !== 305) {
  console.error('Expected 305 parts, got', all.length, counts)
  process.exit(1)
}

const ids = new Set(all.map((p) => p.id))
if (ids.size !== 305) {
  console.error('Duplicate ids')
  process.exit(1)
}

const src = `/* Auto-generated — do not edit by hand. ${all.length} parts. */
import type { AvatarPart } from '../types/avatar'

export const AVATAR_PARTS: AvatarPart[] = ${JSON.stringify(all, null, 2)} as AvatarPart[]

export const AVATAR_PART_COUNTS = ${JSON.stringify(counts, null, 2)} as const
`

fs.writeFileSync(out, src)
console.log('Wrote', out, 'parts=', all.length, counts)
