import { MOBAGE_ITEMS } from '../data/mobageCatalog'
import type { MobageItem, PartRarity } from '../types/avatar'

export interface LoginDayReward {
  day: number
  coins: number
  partId: string | null
  label: string
}

const LOGIN_COINS = [100, 150, 200, 250, 300, 400, 500] as const

function loginBonusPart(day: number): MobageItem | null {
  if (day === 3) {
    return MOBAGE_ITEMS.find((p) => p.id === 'head_neko') ?? null
  }
  if (day === 7) {
    return MOBAGE_ITEMS.find((p) => p.id === 'extra_wings_angel') ?? null
  }
  return null
}

export function getLoginRewards(): LoginDayReward[] {
  return LOGIN_COINS.map((coins, i) => {
    const day = i + 1
    const part = loginBonusPart(day)
    return {
      day,
      coins,
      partId: part?.id ?? null,
      label: part ? `+${coins}コイン & ${part.name}` : `+${coins}コイン`,
    }
  })
}

export function getLoginRewardForDay(dayIndex: number): LoginDayReward {
  const rewards = getLoginRewards()
  return rewards[Math.min(Math.max(dayIndex, 0), 6)]
}

export const ATTENDANCE_COINS = 300
export const ATTENDANCE_PTS = 50

export const ATTENDANCE_MILESTONES: {
  count: number
  partId: string | null
  label: string
}[] = [
  {
    count: 3,
    partId: 'extra_pet_cat',
    label: '3回出勤: 相棒にゃんこ',
  },
  {
    count: 5,
    partId: 'frame_gothic_silver',
    label: '5回出勤: ゴシックシルバー',
  },
  {
    count: 10,
    partId: 'head_crown',
    label: '10回出勤: 金のかんむり',
  },
]

/** ミニゲームのコイン。1日1回、星1つ・2つ・3つの順 */
export const GAME_COINS = [30, 50, 80] as const

export function todayKey(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** キャラガチャ。実績Ptは総合ランクに使うので、減らないようにコインで回す */
export const GACHA_COST_1 = 150
export const GACHA_COST_3 = 400

/** 出る確率（%）。画面にも同じ数字を出す */
export const GACHA_RATES: Record<PartRarity, number> = {
  SSR: 4,
  SR: 14,
  R: 32,
  N: 50,
}

/** 持っているキャラが出たときに戻るコイン */
export const GACHA_REFUND: Record<PartRarity, number> = {
  SSR: 150,
  SR: 100,
  R: 60,
  N: 30,
}

/** 1回分を引く。先にレア度を決めて、その中から同じ確率で1人選ぶ */
export function rollGachaCharacter(): MobageItem {
  let r = Math.random() * 100
  let rarity: PartRarity = 'N'
  for (const key of ['SSR', 'SR', 'R', 'N'] as const) {
    r -= GACHA_RATES[key]
    if (r < 0) {
      rarity = key
      break
    }
  }
  const pool = MOBAGE_ITEMS.filter(
    (i) => i.slot === 'character' && i.rarity === rarity,
  )
  return pool[Math.floor(Math.random() * pool.length)]
}
