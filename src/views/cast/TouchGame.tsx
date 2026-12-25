import { useCallback, useEffect, useRef, useState } from 'react'
import { Heart, Star, Timer, Volume2, VolumeX, X } from 'lucide-react'
import { CharaFigure } from '../../components/CharaFigure'
import { getMobageItem, mobageSrc } from '../../data/mobageCatalog'
import { GAME_COINS, todayKey } from '../../lib/bonuses'
import { useHomeTheme } from '../../lib/homeTheme'
import {
  GAME_MS,
  newTouchGame,
  readBest,
  saveBest,
  STAR_SCORES,
  starsFor,
  stepTouchGame,
  tapWalker,
  type Walker,
} from '../../lib/touchGame'
import { useAppStore } from '../../store/AppStore'
import { homeAsset } from './castNav'
import { playSound, setSoundEnabled, soundEnabled } from './gachaSound'
import './TouchGame.css'

const BUBBLES = {
  keen: { icon: Heart, text: '気になる！' },
  gold: { icon: Star, text: '大好き！' },
  busy: { icon: Timer, text: '急いでる' },
}

const RESULT_LINES = ['', 'おつかれさま！', 'いい呼びこみ！', '呼びこみ名人！']

function Bubble({ kind }: { kind: keyof typeof BUBBLES }) {
  const { icon: Icon, text } = BUBBLES[kind]
  return (
    <span className={`tg-bubble tg-${kind}`}>
      <Icon aria-hidden="true" />
      {text}
    </span>
  )
}

/** 通りの背景。ホームの絵は右半分がボタンの下に隠れる前提なので、左半分を左右対称に並べて使う */
function Street({ src }: { src: string }) {
  const half = (
    <svg width="600" height="720" viewBox="0 0 600 720">
      <image href={src} width="1280" height="720" />
    </svg>
  )
  return (
    <svg
      className="tg-bg"
      viewBox="0 0 1200 720"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {half}
      <g transform="translate(1200 0) scale(-1 1)">{half}</g>
    </svg>
  )
}

function WalkerButton({
  walker,
  onTap,
}: {
  walker: Walker
  onTap: (id: number) => void
}) {
  const { id, kind, lane, revealed, tapped, walkMs } = walker
  const happy = tapped && tapped.points > 0
  return (
    <button
      type="button"
      className={`tg-walker ${happy ? 'is-happy' : tapped ? 'is-sorry' : ''}`}
      data-lane={lane}
      data-kind={revealed ? kind : undefined}
      style={{ animationDuration: `${walkMs}ms` }}
      // 動いている相手なので、指をはなすのを待たずに反応する
      onPointerDown={() => onTap(id)}
      onClick={(e) => e.detail === 0 && onTap(id)}
    >
      {tapped ? (
        <span className={`tg-bubble ${happy ? 'tg-thanks' : 'tg-busy'}`}>
          {happy ? 'ありがとう！' : 'ごめんね…'}
        </span>
      ) : revealed ? (
        <Bubble kind={kind} />
      ) : (
        <span className="tg-bubble" aria-label="考え中">
          …
        </span>
      )}
      {tapped && (
        <b className="tg-points">
          {tapped.points > 0 ? `+${tapped.points}` : tapped.points}
        </b>
      )}
      <CharaFigure character={walker.character} className="tg-figure" />
    </button>
  )
}

/** ミニゲーム「呼びこみタッチ」。通りを歩く人のうち、興味がありそうな人に声をかける */
export function TouchGame({ onExit }: { onExit: () => void }) {
  const { currentCast, claimGameBonus } = useAppStore()
  const theme = useHomeTheme()
  const { equipped, id: castId } = currentCast
  const [phase, setPhase] = useState<'ready' | 'play' | 'paused' | 'done'>(
    'ready',
  )
  const [game, setGame] = useState(() => newTouchGame(equipped.character))
  const live = useRef(game)
  const [best, setBest] = useState(() => readBest(castId))
  const [result, setResult] = useState({ coins: 0, record: false })
  const [sound, setSound] = useState(soundEnabled)
  const main = useRef<HTMLButtonElement>(null)

  const update = useCallback((next: typeof game) => {
    live.current = next
    setGame(next)
  }, [])

  // 始まってから絵を待たないよう、通る人を先に読み込む
  const { crowd } = game
  useEffect(() => {
    for (const id of crowd) {
      const src = mobageSrc(getMobageItem(id)?.file)
      if (src) new Image().src = src
    }
  }, [crowd])

  useEffect(() => main.current?.focus({ preventScroll: true }), [phase])

  useEffect(() => {
    if (phase !== 'play') return
    let last = performance.now()
    const timer = window.setInterval(() => {
      const now = performance.now()
      const next = stepTouchGame(live.current, now - last)
      last = now
      update(next)
      if (next.clock < GAME_MS) return
      window.clearInterval(timer)
      playSound('bell')
      const record = next.score > readBest(castId)
      if (record) {
        saveBest(castId, next.score)
        setBest(next.score)
      }
      setResult({
        coins: claimGameBonus(castId, starsFor(next.score)),
        record,
      })
      setPhase('done')
    }, 50)
    // ほかのアプリに切り替えたら止める
    const onHide = () => document.hidden && setPhase('paused')
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [phase, castId, claimGameBonus, update])

  const onTap = useCallback(
    (id: number) => {
      const [next, tap] = tapWalker(live.current, id)
      if (!tap) return
      update(next)
      if (tap === 'gold') playSound('stamp')
      else playSound(tap === 'keen' ? 'ball' : 'drum')
    },
    [update],
  )

  function start() {
    update(newTouchGame(equipped.character))
    setPhase('play')
  }

  const claimed = currentCast.lastGameDate === todayKey()
  const stars = starsFor(game.score)
  const running = phase === 'play' || phase === 'paused'

  return (
    <main className="tg" data-phase={phase}>
      <h1 className="sr-only">ミニゲーム 呼びこみタッチ</h1>
      <Street src={homeAsset(`season/bg_${theme}`)} />

      {running && (
        <div className="tg-field" inert={phase === 'paused'}>
          {game.walkers.map((w) => (
            <WalkerButton key={w.id} walker={w} onTap={onTap} />
          ))}
        </div>
      )}

      <header className="tg-hud">
        {running && (
          <>
            <p className="tg-time">
              のこり
              <b>{Math.ceil((GAME_MS - game.clock) / 1000)}</b>秒
              <i style={{ scale: `${1 - game.clock / GAME_MS} 1` }} />
            </p>
            <p className="tg-score">
              <b>{game.score}</b>点
            </p>
            {game.combo > 1 && (
              <p key={game.combo} className="tg-combo">
                {game.combo}人れんぞく
              </p>
            )}
          </>
        )}
        <span className="tg-tools">
          <button
            type="button"
            aria-label={sound ? '音を消す' : '音を出す'}
            onClick={() => {
              setSoundEnabled(!sound)
              setSound(!sound)
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            type="button"
            aria-label="やめてホームへ戻る"
            onClick={onExit}
          >
            <X />
          </button>
        </span>
      </header>

      {phase !== 'play' && (
        <div className="tg-cover">
          <section className="tg-panel" aria-live="polite">
            {phase === 'ready' && (
              <>
                <h2>呼びこみタッチ</h2>
                <p>
                  通りを歩く人のうち、興味がありそうな人だけに声をかけよう。30秒勝負！
                </p>
                <ul className="tg-rules">
                  <li>
                    <Bubble kind="keen" />
                    タッチで10点
                  </li>
                  <li>
                    <Bubble kind="gold" />
                    タッチで30点
                  </li>
                  <li>
                    <Bubble kind="busy" />
                    声をかけると10点マイナス
                  </li>
                </ul>
                <p className="tg-note">
                  続けて声をかけると、点が増えます。「…」の人は、まだ考え中です。
                </p>
                <p className="tg-reward">
                  {claimed
                    ? '今日のコインは受け取りずみ。何回でも遊べます。'
                    : `1日1回、最初の点数で${GAME_COINS[0]}〜${GAME_COINS[2]}コイン`}
                </p>
                {best > 0 && <p className="tg-best">自己ベスト {best}点</p>}
              </>
            )}

            {phase === 'paused' && (
              <>
                <h2>ひとやすみ中</h2>
                <p>のこり{Math.ceil((GAME_MS - game.clock) / 1000)}秒です。</p>
              </>
            )}

            {phase === 'done' && (
              <>
                <CharaFigure
                  character={equipped.character}
                  head={equipped.head}
                  face={equipped.face}
                  crop="face"
                  className="tg-face"
                />
                <h2>{RESULT_LINES[stars]}</h2>
                <p className="tg-stars" aria-label={`星${stars}つ`}>
                  {STAR_SCORES.map((s, i) => (
                    <Star key={s} className={i < stars ? 'is-on' : ''} />
                  ))}
                </p>
                <p className="tg-total">
                  <b>{game.score}</b>点
                </p>
                <p className="tg-best">
                  {result.record ? '自己ベスト更新！' : `自己ベスト ${best}点`}
                </p>
                <p>
                  声をかけた人 {game.caught}人・最高{game.bestCombo}人れんぞく
                </p>
                <p className="tg-reward">
                  {result.coins > 0
                    ? `${result.coins}コインもらいました！`
                    : '今日のコインは受け取りずみです'}
                </p>
              </>
            )}

            <div className="tg-actions">
              <button type="button" className="tg-sub" onClick={onExit}>
                ホームへ
              </button>
              <button
                ref={main}
                type="button"
                className="tg-go"
                onClick={phase === 'paused' ? () => setPhase('play') : start}
              >
                {phase === 'ready'
                  ? 'スタート'
                  : phase === 'paused'
                    ? 'つづける'
                    : 'もう一回'}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}
