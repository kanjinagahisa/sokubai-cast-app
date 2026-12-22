import { MOBAGE_ITEMS } from '../data/mobageCatalog'
import type { MobageItem } from '../types/avatar'

export interface LoginDayReward {
  day: number
  coins: number
  partId: string | null
  label: string
}

const LOGIN_COINS = [100, 150, 200, 250, 300, 400, 500] as const

function loginBonusPart(day: number): MobageItem | null {
  if (day === 3) {
    return MOBAGE_ITEMS.find((p) => p.id === 'char_f_idol') ?? null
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
    partId: 'char_f_royal',
    label: '10回出勤: ロイヤルプリンセス',
  },
]

export function todayKey(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const GACHA_COST_1 = 80
export const GACHA_COST_3 = 200

/** Gacha pool: purchasable / unlockable sprites (exclude pure none/mood-only starters) */
export function rollGachaPart(preferLuxury = true): MobageItem {
  const pool = MOBAGE_ITEMS.filter((p) => {
    if (p.id.endsWith('_none') || p.id === 'fx_none' || p.id === 'mood_original') {
      return false
    }
    if (preferLuxury) return p.rarity === 'SR' || p.rarity === 'SSR'
    return p.rarity === 'N' || p.rarity === 'R' || p.rarity === 'SR'
  })
  const weights = pool.map((p) => {
    if (p.rarity === 'SSR') return 1
    if (p.rarity === 'SR') return 4
    if (p.rarity === 'R') return 12
    return 30
  })
  const total = weights.reduce((a, b) => a + b, 0)
  let r = Math.random() * total
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i]
    if (r <= 0) return pool[i]
  }
  return pool[pool.length - 1]
}
