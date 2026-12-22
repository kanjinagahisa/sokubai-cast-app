import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Volume2, VolumeX } from 'lucide-react'
import { CharaFigure } from '../../components/CharaFigure'
import { getCharacter } from '../../data/castCharacters'
import { mobageSrc, getMobageItem, rarityBadgeClass } from '../../data/mobageCatalog'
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
const NOREN_MS = 450

const rarityOf = (id: string): PartRarity => getMobageItem(id)?.rarity ?? 'N'

/** 福引のガラポン。玉の色がレア度（白 N・青 R・金 SR・虹 SSR） */
function LotteryDrum({
  rarities,
  spinMs,
}: {
  rarities: PartRarity[]
  spinMs: number
}) {
  const corners = Array.from({ length: 8 }, (_, i) => {
    const angle = ((i + 0.5) * Math.PI) / 4
    return [200 + 118 * Math.cos(angle), 160 + 118 * Math.sin(angle)]
  })
  return (
    <svg viewBox="0 0 400 420" className="gs-drum" aria-hidden>
      <defs>
        <linearGradient id="gs-rainbow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff5d7a" />
          <stop offset="0.35" stopColor="#ffd84a" />
          <stop offset="0.65" stopColor="#4ade9a" />
          <stop offset="1" stopColor="#6a8dff" />
        </linearGradient>
      </defs>
      <path d="M110 372 172 160h16L140 372ZM290 372 228 160h-16l48 212Z" fill="#7a2018" stroke="#3a0e0a" strokeWidth={4} />
      <rect x={62} y={366} width={276} height={24} rx={6} fill="#b3202a" stroke="#3a0e0a" strokeWidth={4} />
      <g
        className="gs-drum-body"
        style={
          {
            '--turns': `${Math.round(spinMs / 620) * 360}deg`,
            animationDuration: `${spinMs}ms`,
          } as CSSProperties
        }
      >
        <polygon points={corners.map((c) => c.join(',')).join(' ')} fill="#d99a4e" stroke="#4a2a12" strokeWidth={6} strokeLinejoin="round" />
        {corners.map(([x, y], i) => (
          <line key={i} x1={200} y1={160} x2={x} y2={y} stroke="#a86a2c" strokeWidth={4} />
        ))}
        <polygon
          points={corners
            .map(([x, y]) => `${200 + (x - 200) * 0.72},${160 + (y - 160) * 0.72}`)
            .join(' ')}
          fill="#f3cd8b"
          stroke="#4a2a12"
          strokeWidth={4}
        />
        <text x={200} y={136} textAnchor="middle" className="gs-drum-text">
          福引
        </text>
        <path d="M200 160V224" stroke="#4a2a12" strokeWidth={14} strokeLinecap="round" />
        <circle cx={200} cy={228} r={15} fill="#b3202a" stroke="#3a0e0a" strokeWidth={4} />
        <circle cx={200} cy={160} r={17} fill="#c99a45" stroke="#4a2a12" strokeWidth={4} />
      </g>
      {rarities.map((r, i) => (
        <g
          key={i}
          className="gs-ball"
          style={{ animationDelay: `${FIRST_BALL_MS + i * BALL_GAP_MS}ms` }}
        >
          <g transform={`translate(${200 + (i - (rarities.length - 1) / 2) * 62} 350)`}>
            {r === 'SSR' && <circle r={30} fill="#fff3b0" opacity={0.75} className="gs-ball-glow" />}
            <circle
              r={17}
              fill={{ N: '#fff', R: '#3f7fe0', SR: '#f2b824', SSR: 'url(#gs-rainbow)' }[r]}
              stroke="#4a2a12"
              strokeWidth={3}
            />
            <circle cx={-6} cy={-6} r={5} fill="#fff" opacity={0.85} />
          </g>
        </g>
      ))}
      <path d="M100 352h200l-14 44H114Z" fill="#e9c98d" stroke="#4a2a12" strokeWidth={5} strokeLinejoin="round" />
      <text x={200} y={382} textAnchor="middle" className="gs-tray-text">
        ソクバイ！
      </text>
    </svg>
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
      after(NOREN_MS + 850, () => playSound('stamp'))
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
      <div className="gs-curtain" aria-hidden />
      <div className="gs-banner gs-banner-l" aria-hidden>
        いらっしゃい！
      </div>
      <div className="gs-banner gs-banner-r" aria-hidden>
        大売出し！
      </div>

      {!current && (
        <div className="gs-spin">
          <h2>ソクバイ大抽選会</h2>
          <LotteryDrum rarities={rarities} spinMs={lastBallMs} />
          <p>{lucky ? '大当たりの予感…！' : 'さあ、だれが来るかな？'}</p>
        </div>
      )}

      {current && chara && (
        <div className="gs-reveal" key={index}>
          <div className="gs-rays" aria-hidden />
          <CharaFigure character={current.id} className="gs-chara" />
          {chara.rarity === 'SSR' && (
            <div className="gs-confetti" aria-hidden>
              {Array.from({ length: 28 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    left: `${(i * 37) % 100}%`,
                    animationDelay: `${0.5 + ((i * 7) % 12) / 10}s`,
                  }}
                />
              ))}
            </div>
          )}
          <p className="gs-shout">
            {current.refund ? 'また来ちゃいました！' : 'いらっしゃいませ！'}
          </p>
          <div className="gs-plate">
            <span
              className={`rounded-full px-3 py-0.5 text-sm font-black ${rarityBadgeClass(chara.rarity)}`}
            >
              {chara.rarity}
            </span>
            <p>{chara.title}</p>
            <h2>{chara.name}</h2>
          </div>
          <div className="gs-stamp" data-again={current.refund > 0}>
            {current.refund ? '再会' : 'ご成約'}
          </div>
          <div className="gs-noren" aria-hidden>
            <span>ソク</span>
            <span>バイ</span>
          </div>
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
