import type { ReactNode } from 'react'

/*
 * 頭と顔につけるアイテムの絵。
 * head_… : (0,0) が頭のてっぺん、頭の幅が 100（左右 -50〜50）
 *          頭はほぼ半径 50 の円。y=20 で ±40、y=30 で ±46。まゆは y=52、目は y=71 あたり
 * face_… : (0,0) が両目のまん中、黒目の間が 100（左目 -50・右目 50）
 */
const INK = '#3a2018'
const line = { stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' } as const

function Band({ color }: { color: string }) {
  return (
    <path
      d="M-47 42C-44 14-25 1 0 1S44 14 47 42C39 20 23 9 0 9S-39 20-47 42Z"
      fill={color}
      {...line}
      strokeWidth={1.4}
    />
  )
}

function Flower({
  x,
  y,
  r,
  color,
}: {
  x: number
  y: number
  r: number
  color: string
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse
          key={a}
          cy={-r * 0.6}
          rx={r * 0.46}
          ry={r * 0.6}
          transform={`rotate(${a})`}
          fill={color}
          stroke="#a83a5c"
          strokeWidth={r * 0.08}
        />
      ))}
      <circle r={r * 0.28} fill="#ffd75e" />
    </g>
  )
}

function RabbitEar({ flip }: { flip?: boolean }) {
  return (
    <g
      transform={`scale(${flip ? -1 : 1} 1) translate(21 9) rotate(14) scale(0.9)`}
    >
      <path d="M-11 0C-17-26-12-60 1-62S17-24 11 0Z" fill="#fffaf5" {...line} />
      <path d="M-5-4C-9-26-6-49 1-51S10-24 6-4Z" fill="#ffb3c4" />
    </g>
  )
}

function CatEar({ flip }: { flip?: boolean }) {
  return (
    <g transform={`translate(0 6) scale(${flip ? -0.95 : 0.95} 0.95)`}>
      <path
        d="M12 2C18-14 32-30 41-33c5 11 6 34 3 51C36 8 24 2 12 2Z"
        fill="#33272c"
        {...line}
      />
      <path
        d="M22 0C26-10 33-19 37-22c3 8 3 20 2 31C34 5 29 1 22 0Z"
        fill="#ff9fb5"
      />
    </g>
  )
}

function Horn({ flip }: { flip?: boolean }) {
  return (
    <g transform={`translate(0 6) scale(${flip ? -0.9 : 0.9} 0.9)`}>
      <path
        d="M14 3C17-10 25-24 37-31c1 13-1 27-7 40C25 5 20 3 14 3Z"
        fill="#f2c14e"
        {...line}
      />
      <path
        d="M20-6l14 6M25-15l10 4"
        stroke="#b9802a"
        strokeWidth={2.5}
        fill="none"
      />
    </g>
  )
}

/** 左右同じ形のめがね。lens は右目を中心にした形 */
function Glasses({
  lens,
  bridge,
  frame,
}: {
  lens: ReactNode
  bridge: string
  frame: string
}) {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={bridge} fill="none" stroke={frame} strokeWidth={7} />
      <g transform="translate(50 0)">{lens}</g>
      <g transform="translate(-50 0) scale(-1 1)">{lens}</g>
    </g>
  )
}

const HEART =
  'M0 34C-22 18-42 4-42-13-42-34-12-40 0-19 12-40 42-34 42-13 42 4 22 18 0 34Z'
const STAR = 'M0-44 13-16 43-12 21 9 27 39 0 24-27 39-21 9-43-12-13-16Z'

const ART: Record<string, ReactNode> = {
  head_usagi: (
    <>
      <RabbitEar />
      <RabbitEar flip />
      <Band color="#fffaf5" />
    </>
  ),
  head_neko: (
    <>
      <CatEar />
      <CatEar flip />
      <Band color="#33272c" />
    </>
  ),
  head_oni: (
    <>
      <Horn />
      <Horn flip />
      <Band color="#a8201a" />
    </>
  ),
  head_ribbon: (
    <g transform="translate(29 13) rotate(26) scale(0.82)">
      <path
        d="M-4 4-16 32-4 27 2 34 4 6ZM4 4 16 32 7 29 1 35-2 6Z"
        fill="#b3202a"
        {...line}
      />
      <path
        d="M0 0C-14-20-35-23-37-14S-34 14-28 16-10 10 0 0ZM0 0C14-20 35-23 37-14S34 14 28 16 10 10 0 0Z"
        fill="#dc3440"
        {...line}
      />
      <path
        d="M-30-10C-22-8-12-4-6 0M30-10C22-8 12-4 6 0"
        stroke="#8c1620"
        strokeWidth={2}
        fill="none"
      />
      <rect
        x={-7}
        y={-8}
        width={14}
        height={16}
        rx={5}
        fill="#f2c14e"
        {...line}
      />
    </g>
  ),
  head_hachimaki: (
    <>
      <path d="M48 36 66 22 69 32 77 36 51 45Z" fill="#fff" {...line} />
      <path d="M48 40 65 52 59 57 60 67 46 48Z" fill="#e8ecf4" {...line} />
      <path
        d="M-49 34C-28 25 28 25 49 34 54 36 54 46 50 47 28 37-28 37-50 47-54 46-54 36-49 34Z"
        fill="#fff"
        {...line}
      />
      <path
        d="M-44 33l5 10M-30 29l5 10M-15 28l5 9M0 27l5 10M15 28l5 10M30 30l5 10M43 33l4 10"
        stroke="#2c58b0"
        strokeWidth={4.4}
      />
    </>
  ),
  head_cap: (
    <>
      <path
        d="M-52 38C-54 6-32-9 0-9S54 6 52 38C30 26-30 26-52 38Z"
        fill="#17244d"
        {...line}
      />
      <path
        d="M0-9C-13 0-17 14-17 29M0-9C13 0 17 14 17 29"
        stroke="#34457c"
        strokeWidth={1.6}
        fill="none"
      />
      <path
        d="M-52 36C-34 22 34 22 52 36 60 42 58 49 50 48 28 42-28 42-50 48-58 49-60 42-52 36Z"
        fill="#c4452c"
        {...line}
      />
      <path
        d="M-44 36C-28 28 28 28 44 36"
        stroke="#e8765a"
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cy={-9} rx={5} ry={3} fill="#c4452c" {...line} />
      <circle cy={11} r={11} fill="#fff" stroke="#d9a441" strokeWidth={2} />
      <text
        y={14.6}
        textAnchor="middle"
        fontSize={10}
        fontWeight={900}
        fontFamily="Arial, sans-serif"
        fill="#17244d"
      >
        PR
      </text>
    </>
  ),
  head_flower: (
    <g transform="translate(0 2) scale(0.94)">
      <path
        d="M-48 40C-38 10 38 10 48 40"
        stroke="#4d8a4b"
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
      <Flower x={-47} y={39} r={10} color="#ffe3ec" />
      <Flower x={47} y={39} r={10} color="#ffe3ec" />
      <Flower x={-36} y={26} r={12} color="#ff9dbb" />
      <Flower x={36} y={26} r={12} color="#ff9dbb" />
      <Flower x={-19} y={18} r={13} color="#fff" />
      <Flower x={19} y={18} r={13} color="#fff" />
      <Flower x={0} y={15} r={15} color="#ff9dbb" />
    </g>
  ),
  head_kitsune: (
    <>
      <path
        d="M-47 40C-38 16-6 10 22 12"
        stroke="#b3202a"
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
      />
      <g transform="translate(33 23) rotate(22) scale(0.76)">
        <path
          d="M-26-10-27-40-9-26C-3-28 3-28 9-26L27-40 26-10C28 8 12 30 0 34-12 30-28 8-26-10Z"
          fill="#fffaf2"
          {...line}
        />
        <path d="M-23-17-23-32-13-24ZM23-17 23-32 13-24Z" fill="#d2382c" />
        <path
          d="M-18-2C-14-9-7-8-4-1-9 2-14 2-18-2ZM18-2C14-9 7-8 4-1 9 2 14 2 18-2Z"
          fill={INK}
        />
        <path
          d="M-21 3-10 9M-20 10-10 13M21 3 10 9M20 10 10 13M0-22V-11"
          stroke="#d2382c"
          strokeWidth={3}
          strokeLinecap="round"
        />
        <path d="M-4 18H4L0 23Z" fill={INK} />
        <circle cy={-14} r={3.4} fill="#e8b13c" />
      </g>
    </>
  ),
  head_santa: (
    <g transform="translate(0 13)">
      <path
        d="M-46 26C-40-20-4-52 34-42 52-37 62-18 65 4 54-9 46-14 40-14 46 0 48 14 47 26Z"
        fill="#cf2a2a"
        {...line}
      />
      <path
        d="M34-38C22-34 14-22 12-8"
        stroke="#8f1717"
        strokeWidth={2.4}
        fill="none"
      />
      <path
        d="M-52 24C-30 8 30 8 52 24 58 32 56 40 48 40 26 28-26 28-48 40-56 40-58 32-52 24Z"
        fill="#fff"
        {...line}
      />
      <circle cx={65} cy={9} r={10} fill="#fff" {...line} />
    </g>
  ),
  head_crown: (
    <g transform="translate(0 10) scale(1.12 0.9)">
      <path
        d="M-34 14-41-24-19-7 0-36 19-7 41-24 34 14C16 6-16 6-34 14Z"
        fill="#f5c542"
        {...line}
      />
      <path
        d="M-34 14C-16 6 16 6 34 14L33 22C16 14-16 14-33 22Z"
        fill="#d9992a"
        {...line}
      />
      <path
        d="M-30 4-34-13M30 4 34-13"
        stroke="#fff3b8"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <circle cx={-41} cy={-26} r={4} fill="#fff3b8" {...line} />
      <circle cx={41} cy={-26} r={4} fill="#fff3b8" {...line} />
      <circle cy={-38} r={5} fill="#fff3b8" {...line} />
      <path d="M0-14 7-4 0 6-7-4Z" fill="#d7263d" {...line} strokeWidth={1.4} />
      <circle cx={-20} cy={4} r={3.5} fill="#3b82d6" />
      <circle cx={20} cy={4} r={3.5} fill="#3b82d6" />
    </g>
  ),
  face_sunglasses: (
    <Glasses
      frame="#16131a"
      bridge="M-16-12C-8-19 8-19 16-12"
      lens={
        <>
          <path
            d="M-40-24C-20-31 24-31 45-25 48 4 34 31 4 32-26 32-40 8-40-24Z"
            fill="#1c1a26"
            fillOpacity={0.93}
            stroke="#16131a"
            strokeWidth={5}
          />
          <path
            d="M-28-18 -6-20-24 14C-29 4-30-8-28-18Z"
            fill="#fff"
            opacity={0.24}
          />
        </>
      }
    />
  ),
  face_round: (
    <Glasses
      frame="#5a3a1c"
      bridge="M-13-4C-6-12 6-12 13-4"
      lens={
        <>
          <circle
            r={37}
            fill="#e6f3ff"
            fillOpacity={0.22}
            stroke="#5a3a1c"
            strokeWidth={6}
          />
          <path
            d="M-22-16C-17-23-9-27-2-27"
            stroke="#fff"
            strokeWidth={5}
            fill="none"
            opacity={0.85}
          />
        </>
      }
    />
  ),
  face_heart: (
    <Glasses
      frame="#c21f52"
      bridge="M-12-8C-6-14 6-14 12-8"
      lens={
        <>
          <path
            d={HEART}
            fill="#ff5c8d"
            fillOpacity={0.88}
            stroke="#c21f52"
            strokeWidth={5}
          />
          <path
            d="M-29-15C-27-23-20-26-14-24"
            stroke="#fff"
            strokeWidth={6}
            fill="none"
            opacity={0.85}
          />
        </>
      }
    />
  ),
  face_star: (
    <Glasses
      frame="#b87a10"
      bridge="M-9-10C-5-14 5-14 9-10"
      lens={
        <>
          <path
            d={STAR}
            fill="#ffcf3a"
            fillOpacity={0.92}
            stroke="#b87a10"
            strokeWidth={5}
          />
          <path
            d="M-5-24-11-9-25-7"
            stroke="#fff"
            strokeWidth={5}
            fill="none"
            opacity={0.85}
          />
        </>
      }
    />
  ),
  face_sakura: (
    <>
      <Flower x={-52} y={42} r={15} color="#ff9dbb" />
      <Flower x={52} y={42} r={15} color="#ff9dbb" />
    </>
  ),
  face_nose: (
    <>
      <circle
        cx={4}
        cy={34}
        r={14}
        fill="#e0322f"
        stroke="#961814"
        strokeWidth={3}
      />
      <circle cx={-1} cy={29} r={4} fill="#fff" opacity={0.85} />
    </>
  ),
}

/** 帽子などが、かみとおでこに落とす影。身につけたときだけ描く */
const SHADE: Record<string, string> = {
  head_cap: 'M-42 44C-26 38 26 38 42 44L40 53C26 47-26 47-40 53Z',
  head_santa: 'M-42 46C-26 36 26 36 42 46L40 56C26 47-26 47-40 56Z',
  head_hachimaki: 'M-44 42C-26 34 26 34 44 42L43 49C26 41-26 41-43 49Z',
  head_crown: 'M-38 26C-18 18 18 18 38 26L37 35C18 27-18 27-37 35Z',
}

export function AccessoryShade({ id }: { id: string }) {
  return SHADE[id] ? <path d={SHADE[id]} fill={INK} opacity={0.28} /> : null
}

export function AccessoryArt({ id }: { id: string }) {
  return <>{ART[id] ?? null}</>
}

/** 一覧に出すアイテム単体の絵 */
export function AccessoryThumb({
  id,
  className,
}: {
  id: string
  className?: string
}) {
  return (
    <svg
      viewBox={id.startsWith('head_') ? '-80 -72 160 156' : '-112 -72 224 144'}
      className={className}
      aria-hidden
    >
      <AccessoryArt id={id} />
    </svg>
  )
}
