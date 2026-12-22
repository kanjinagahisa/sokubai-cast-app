import { useState, useSyncExternalStore } from 'react'

export type HomeTheme =
  | 'spring'
  | 'summer'
  | 'autumn'
  | 'halloween'
  | 'winter'
  | 'christmas'
  | 'newyear'

export const HOME_THEMES: { id: HomeTheme; label: string }[] = [
  { id: 'spring', label: '春（桜）' },
  { id: 'summer', label: '夏祭り（花火）' },
  { id: 'autumn', label: '秋（紅葉）' },
  { id: 'halloween', label: 'ハロウィン' },
  { id: 'winter', label: '冬（雪）' },
  { id: 'christmas', label: 'クリスマス' },
  { id: 'newyear', label: 'お正月' },
]

/**
 * 背景カレンダー。上から順に見て、最初に当てはまった期間の背景になる。
 * from / to は「月*100+日」（例: 12月25日 → 1225）で、両端の日を含む。
 */
export const THEME_CALENDAR: { theme: HomeTheme; from: number; to: number }[] = [
  { theme: 'newyear', from: 101, to: 107 },
  { theme: 'halloween', from: 1010, to: 1031 },
  { theme: 'christmas', from: 1201, to: 1225 },
  { theme: 'spring', from: 301, to: 531 },
  { theme: 'summer', from: 601, to: 831 },
  { theme: 'autumn', from: 901, to: 1130 },
]

export function themeForDate(date: Date): HomeTheme {
  const day = (date.getMonth() + 1) * 100 + date.getDate()
  return (
    THEME_CALENDAR.find((t) => day >= t.from && day <= t.to)?.theme ?? 'winter'
  )
}

// デモ用: 設定から背景を選んで見比べるための保存先
const KEY = 'sokubai-cast-home-theme'
const listeners = new Set<() => void>()
let override: HomeTheme | null = readOverride()

function readOverride(): HomeTheme | null {
  try {
    const saved = localStorage.getItem(KEY)
    return HOME_THEMES.find((t) => t.id === saved)?.id ?? null
  } catch {
    return null
  }
}

export function setThemeOverride(theme: HomeTheme | null) {
  override = theme
  try {
    if (theme) localStorage.setItem(KEY, theme)
    else localStorage.removeItem(KEY)
  } catch {
    // 保存できない環境でも、その場の切り替えは効く
  }
  listeners.forEach((notify) => notify())
}

export function useThemeOverride(): HomeTheme | null {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify)
      return () => listeners.delete(notify)
    },
    () => override,
  )
}

/** いま表示する背景（設定で選んだもの、なければ今日の日付のもの） */
export function useHomeTheme(): HomeTheme {
  const [today] = useState(() => themeForDate(new Date()))
  return useThemeOverride() ?? today
}
