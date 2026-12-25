import { useEffect, useState } from 'react'

/** いまの時刻（ミリ秒）。画面の時計や「勤務中」の表示が古くならないよう、数秒ごとに変わる */
export function useNow(intervalMs = 5000): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs)
    return () => window.clearInterval(timer)
  }, [intervalMs])
  return now
}
