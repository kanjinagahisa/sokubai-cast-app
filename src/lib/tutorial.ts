import { useSyncExternalStore } from 'react'

/** 案内を大きく作りかえて、全員にもう一度見せたいときは番号を上げる */
const KEY = 'sokubai-cast-tutorial-v1'

const listeners = new Set<() => void>()
const seen = new Set<string>()
let replay = false

function hasSeen(castId: string): boolean {
  if (seen.has(castId)) return true
  try {
    return localStorage.getItem(`${KEY}:${castId}`) !== null
  } catch {
    return false
  }
}

/** 設定から、使い方の案内をもう一度始める */
export function replayTutorial() {
  replay = true
  listeners.forEach((notify) => notify())
}

/** 最後まで見た・スキップした。この端末では、次から自動で始まらない */
export function finishTutorial(castId: string) {
  replay = false
  seen.add(castId)
  try {
    localStorage.setItem(`${KEY}:${castId}`, '1')
  } catch {
    // 保存できない環境でも、開いているあいだは出さない
  }
  listeners.forEach((notify) => notify())
}

/** 使い方の案内を出すか（その人が初めてホームを開いたとき、または設定から選んだとき） */
export function useTutorialOpen(castId: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify)
      return () => listeners.delete(notify)
    },
    () => replay || !hasSeen(castId),
  )
}
