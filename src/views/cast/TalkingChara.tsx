import { useEffect, useRef, useState } from 'react'
import { CharaFigure } from '../../components/CharaFigure'
import { getCharacter } from '../../data/castCharacters'
import { characterLine } from '../../data/castLines'
import type { HomeTheme } from '../../lib/homeTheme'
import type { TimeCardStatus } from '../../lib/timecards'
import type { EquippedLoadout } from '../../types/avatar'
import { HomeScene } from './HomeScene'

const SHOW_MS = 6000

// ホームに戻ってくるたびに同じあいさつから始まらないよう、画面を移っても数え続ける
let taps = 0

/** ホームの背景とキャラ。キャラを押すと、ふきだしでひとこと話す */
export function TalkingChara({
  theme,
  equipped,
  name,
  work,
}: {
  theme: HomeTheme
  equipped: EquippedLoadout
  name: string
  work: TimeCardStatus | 'none'
}) {
  const [talk, setTalk] = useState<{ id: number; text: string } | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const character = getCharacter(equipped.character)

  useEffect(() => {
    if (!talk) return
    const timer = window.setTimeout(() => setTalk(null), SHOW_MS)
    return () => window.clearTimeout(timer)
  }, [talk])

  const speak = () => {
    const text = characterLine(taps, {
      characterId: character.id,
      name,
      hour: new Date().getHours(),
      work,
      theme,
    })
    taps += 1
    setTalk({ id: taps, text })
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    button.current
      ?.querySelector('svg')
      ?.animate?.(
        { translate: ['0 0', '0 -2.2%', '0 0', '0 -0.8%', '0 0'] },
        { duration: 460, easing: 'ease-out' },
      )
  }

  return (
    <>
      <HomeScene theme={theme}>
        <button
          ref={button}
          type="button"
          className="gh-chara"
          onClick={speak}
          aria-label={`${character.name}に話しかける`}
        >
          <CharaFigure
            character={equipped.character}
            head={equipped.head}
            face={equipped.face}
          />
        </button>
      </HomeScene>
      <div className="gh-talk" role="status">
        {talk && (
          <p key={talk.id}>
            <b>{character.name}</b>
            {talk.text}
          </p>
        )}
      </div>
    </>
  )
}
