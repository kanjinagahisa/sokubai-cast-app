import { useSyncExternalStore } from 'react'

/** 「今後表示しない」の保存先。案内を大きく作りかえて、全員にもう一度見せたいときは番号を上げる */
const KEY = 'sokubai-cast-tutorial-v2'

const listeners = new Set<() => void>()
/** アプリを開いてから、もう案内を閉じた人。開き直すと空に戻る */
const closed = new Set<string>()
let replay = false

/** この端末で「今後表示しない」にしているか */
export function isTutorialHidden(castId: string): boolean {
  try {
    return localStorage.getItem(`${KEY}:${castId}`) !== null
  } catch {
    return false
  }
}

/** ボタンから、使い方の案内をもう一度始める */
export function replayTutorial() {
  replay = true
  listeners.forEach((notify) => notify())
}

/** 案内を閉じる。hidden を渡すと「今後表示しない」の設定も変える */
export function closeTutorial(castId: string, hidden?: boolean) {
  replay = false
  closed.add(castId)
  try {
    if (hidden === true) localStorage.setItem(`${KEY}:${castId}`, '1')
    if (hidden === false) localStorage.removeItem(`${KEY}:${castId}`)
  } catch {
    // 保存できない環境でも、アプリを開いているあいだは出さない
  }
  listeners.forEach((notify) => notify())
}

/** 使い方の案内を出すか。「今後表示しない」にするまでは、アプリを開くたびに1回出る */
export function useTutorialOpen(castId: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify)
      return () => listeners.delete(notify)
    },
    () => replay || !(closed.has(castId) || isTutorialHidden(castId)),
  )
}
