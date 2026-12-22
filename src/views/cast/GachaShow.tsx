import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Volume2, VolumeX } from 'lucide-react'
import { CharaFigure } from '../../components/CharaFigure'
import { getCharacter } from '../../data/castCharacters'
import { getMobageItem, mobageSrc } from '../../data/mobageCatalog'
import type { GachaReveal } from '../../types'
import type { PartRarity } from '../../types/avatar'
import {
  playSound,
  setSoundEnabled,
  soundEnabled,
  startRattle,
} from './gachaSound'
import './GachaShow.css'

const FIRST_BALL_MS = 1500
const BALL_GAP_MS = 750
const AFTER_BALL_MS = 1100
const NOREN_MS = 750

const rarityOf = (id: string): PartRarity => getMobageItem(id)?.rarity ?? 'N'

const art = (name: string) => mobageSrc(`assets/gacha/${name}.webp`) ?? undefined

// 福引の絵（1080×2340）の上での位置
const DRUM = { x: 497, y: 1025, squash: 0.838 }
const TRAY = [
  { x: 350, y: 1535 },
  { x: 440, y: 1546 },
  { x: 537, y: 1557 },
]

/** 福引の場面。正面の板が回り、玉が受け皿に落ちる。玉の色がレア度（白 N・青 R・金 SR・虹 SSR） */
function LotteryScene({
  rarities,
  spinMs,
}: {
  rarities: PartRarity[]
  spinMs: number
}) {
  const spots = rarities.length === 1 ? [TRAY[1]] : TRAY
  return (
    <svg
      viewBox="0 0 1080 2340"
      preserveAspectRatio="xMidYMid slice"
      className="gs-scene"
      aria-hidden
    >
      <defs>
        {/* 受け皿の手前のふちより上だけ見せて、玉が皿に入ったように見せる */}
        <clipPath id="gs-tray">
          <path d="M0 0H1080V1660L660 1585L552 1601L228 1551L0 1551Z" />
        </clipPath>
      </defs>
      <image href={art('fukubiki')} width={1080} height={2340} />
      {/* 正面は横に少しつぶれた八角形なので、正八角形に直した向きで回す */}
      <g transform={`translate(${DRUM.x} ${DRUM.y}) scale(${DRUM.squash} 1)`}>
        <g
          className="gs-drum"
          style={
            {
              '--turns': `${Math.max(2, Math.round(spinMs / 520)) * 360}deg`,
              animationDuration: `${spinMs}ms`,
            } as CSSProperties
          }
        >
          <image
            href={art('drum')}
            x={-237 / DRUM.squash}
            y={-280}
            width={474 / DRUM.squash}
            height={560}
            preserveAspectRatio="none"
          />
        </g>
      </g>
      <g clipPath="url(#gs-tray)">
        {rarities.map((r, i) => (
          <g key={i} transform={`translate(${spots[i].x} ${spots[i].y})`}>
            <g
              className="gs-ball"
              style={{ animationDelay: `${FIRST_BALL_MS + i * BALL_GAP_MS}ms` }}
            >
              {r === 'SSR' && <circle r={95} className="gs-ball-glow" />}
              <image
                href={art(`ball_${r.toLowerCase()}`)}
                x={-46}
                y={-46}
                width={92}
                height={92}
              />
            </g>
          </g>
        ))}
      </g>
    </svg>
  )
}

/** 舞い落ちる桜。SSRは金色の紙吹雪もまざる */
function Petals({ gold }: { gold: boolean }) {
  return (
    <div className="gs-petals" data-gold={gold} aria-hidden>
      {Array.from({ length: gold ? 30 : 14 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            animationDelay: `${-((i * 7) % 23) / 4}s`,
            animationDuration: `${4 + (i % 5) * 0.7}s`,
          }}
        />
      ))}
    </div>
  )
}

/** ガチャの演出。福引を回す → のれんが開いてキャラが1人ずつ登場 → onDone */
export function GachaShow({
  results,
  onDone,
}: {
  results: GachaReveal['results']
  onDone: () => void
}) {
  // -1: 福引を回している / 0〜: 何人目の登場か
  const [index, setIndex] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : -1,
  )
  const [sound, setSound] = useState(soundEnabled)
  const skipButton = useRef<HTMLButtonElement>(null)
  const rarities = results.map((r) => rarityOf(r.id))
  const lucky = rarities.includes('SSR')
  const lastBallMs = FIRST_BALL_MS + (results.length - 1) * BALL_GAP_MS

  useEffect(() => {
    skipButton.current?.focus()
    // のれんが開いたときに絵が遅れて出ないよう、先に読んでおく
    for (const { id } of results) {
      const src = mobageSrc(getMobageItem(id)?.file)
      if (src) new Image().src = src
      new Image().src = art(`bg_${rarityOf(id).toLowerCase()}`) ?? ''
    }
    for (const name of ['noren', 'stamp_new', 'stamp_ssr', 'stamp_again']) {
      new Image().src = art(name) ?? ''
    }
  }, [results])

  useEffect(() => {
    const timers: number[] = []
    const after = (ms: number, run: () => void) =>
      timers.push(window.setTimeout(run, ms))
    let stopRattle = () => {}
    if (index < 0) {
      stopRattle = startRattle()
      results.forEach((_, i) =>
        after(FIRST_BALL_MS + i * BALL_GAP_MS + 250, () => playSound('ball')),
      )
      after(lastBallMs, stopRattle)
      after(lastBallMs + AFTER_BALL_MS, () => setIndex(0))
    } else {
      after(NOREN_MS, () => {
        playSound('drum')
        if (rarityOf(results[index].id) === 'SSR') playSound('bell')
      })
      after(NOREN_MS + 900, () => playSound('stamp'))
    }
    return () => {
      stopRattle()
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [index, results, lastBallMs])

  function next() {
    if (index < 0) return
    if (index + 1 < results.length) setIndex(index + 1)
    else onDone()
  }

  const current = index >= 0 ? results[index] : null
  const chara = current && getCharacter(current.id)

  // 上下のバーより手前に出すため、画面のいちばん外側に置く
  return createPortal(
    <div
      className="gs"
      role="dialog"
      aria-modal="true"
      aria-label="ガチャの演出"
      data-rarity={current ? rarityOf(current.id) : undefined}
      data-lucky={!current && lucky}
      onClick={next}
    >
      {!current && (
        <div className="gs-spin" key="spin">
          <img className="gs-blur" src={art('fukubiki')} alt="" />
          <div className="gs-stage">
            <LotteryScene rarities={rarities} spinMs={lastBallMs} />
            <h2 className="sr-only">ソクバイ大抽選会</h2>
            <p className="gs-gold">
              {lucky ? '大当たりの予感…！' : 'さあ、だれが来るかな？'}
            </p>
          </div>
          <Petals gold={false} />
        </div>
      )}

      {current && chara && (
        <div className="gs-reveal" key={index}>
          <img
            className="gs-bg"
            src={art(`bg_${chara.rarity.toLowerCase()}`)}
            alt=""
          />
          <Petals gold={chara.rarity === 'SSR'} />
          <CharaFigure character={current.id} className="gs-chara" />
          <p className="gs-shout">
            {current.refund ? 'また来ちゃいました！' : 'いらっしゃいませ！'}
          </p>
          <div className="gs-plate">
            <span className="gs-rarity" data-rarity={chara.rarity}>
              {chara.rarity}
            </span>
            <p>{chara.title}</p>
            <h2>{chara.name}</h2>
          </div>
          <img
            className="gs-stamp"
            src={art(
              current.refund
                ? 'stamp_again'
                : chara.rarity === 'SSR'
                  ? 'stamp_ssr'
                  : 'stamp_new',
            )}
            alt={current.refund ? '再会' : 'ご成約'}
          />
          <div className="gs-noren" aria-hidden>
            <img src={art('noren')} alt="" />
            <img src={art('noren')} alt="" />
          </div>
          <div className="gs-flash" aria-hidden />
        </div>
      )}

      <div className="gs-tools" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          aria-pressed={sound}
          aria-label={sound ? '音を消す' : '音を出す'}
          onClick={() => {
            setSoundEnabled(!sound)
            setSound(!sound)
          }}
        >
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
        <button type="button" ref={skipButton} onClick={onDone}>
          スキップ
        </button>
      </div>
      {current && (
        <button type="button" className="gs-next">
          {index + 1 < results.length ? 'つぎの人へ' : '結果を見る'}
        </button>
      )}
    </div>,
    document.body,
  )
}
