import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'
import type { HomeTheme } from '../../lib/homeTheme'
import { homeAsset } from './castNav'
import { startHomeScene } from './sceneEngine'

function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query)
      media.addEventListener('change', notify)
      return () => media.removeEventListener('change', notify)
    },
    () => window.matchMedia(query).matches,
  )
}

/** 季節の背景。children（キャラ）は、奥の花びらと手前の花びらの間に入る */
export function HomeScene({
  theme,
  children,
}: {
  theme: HomeTheme
  children: ReactNode
}) {
  const portrait = useMedia('(max-aspect-ratio: 1/1)')
  const still = useMedia('(prefers-reduced-motion: reduce)')
  const suffix = portrait ? '' : '_wide'
  const image = homeAsset(`season/bg_${theme}${suffix}`)
  const mask = homeAsset(`season/wind${suffix}`)
  const background = useRef<HTMLCanvasElement>(null)
  const back = useRef<HTMLCanvasElement>(null)
  const front = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (still || !background.current || !back.current || !front.current) return
    return startHomeScene(
      { background: background.current, back: back.current, front: front.current },
      theme,
      image,
      mask,
    )
  }, [theme, image, mask, still])

  // key: 背景ごとに canvas を作り直す（前の絵が一瞬残るのを防ぐ）
  const key = `${theme}${suffix}${still}`
  return (
    <>
      <img className="gh-bg" src={image} alt="" />
      <canvas key={`bg-${key}`} ref={background} className="gh-canvas gh-canvas-bg" />
      <canvas key={`back-${key}`} ref={back} className="gh-canvas" />
      {children}
      <canvas key={`front-${key}`} ref={front} className="gh-canvas" />
    </>
  )
}
