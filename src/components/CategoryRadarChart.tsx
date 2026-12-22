import type { CategoryScores, ProductCategory } from '../types'
import { CATEGORIES } from '../lib/ranks'

/** Multi-line labels so 375–390px never clips Japanese category names */
const LABEL_LINES: Record<ProductCategory, string[]> = {
  '食品・飲料': ['食品・飲料'],
  '健康グッズ': ['健康グッズ'],
  '美容・コスメ': ['美容・コスメ'],
  '家電・ガジェット': ['家電・', 'ガジェット'],
  'サービス案内': ['サービス', '案内'],
}

function polar(cx: number, cy: number, r: number, angleRad: number) {
  return {
    x: cx + r * Math.sin(angleRad),
    y: cy - r * Math.cos(angleRad),
  }
}

function ringPoints(cx: number, cy: number, r: number, n: number): string {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    const p = polar(cx, cy, r, a)
    return `${p.x.toFixed(2)},${p.y.toFixed(2)}`
  }).join(' ')
}

export function CategoryRadarChart({
  scores,
  className = '',
}: {
  scores: CategoryScores
  className?: string
}) {
  const cats = CATEGORIES
  const n = cats.length
  const top = [...cats].sort((a, b) => scores[b] - scores[a])[0]

  // Generous padding so outer JP labels never clip on ~375–390px
  const vbW = 360
  const vbH = 368
  const cx = vbW / 2
  const cy = 180
  const maxR = 90
  const levels = [0.2, 0.4, 0.6, 0.8, 1]

  const scorePts = cats.map((cat, i) => {
    const a = (i / n) * Math.PI * 2
    const r = (Math.max(0, Math.min(100, scores[cat])) / 100) * maxR
    return { cat, ...polar(cx, cy, r, a), angle: a, value: scores[cat] }
  })
  const scorePoly = scorePts
    .map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(' ')

  return (
    <div className={`w-full ${className}`}>
      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="mx-auto block h-auto w-full max-w-[360px]"
        role="img"
        aria-label="得意商材レーダーチャート"
      >
        <defs>
          <linearGradient id="radarFillGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#22D3EE" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.38" />
          </linearGradient>
          <radialGradient id="radarTopGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="radarTopBadge" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <filter id="radarSoft" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* Concentric pentagon grid */}
        {levels.map((lv) => (
          <polygon
            key={lv}
            points={ringPoints(cx, cy, maxR * lv, n)}
            fill="none"
            stroke={lv === 1 ? '#94A3B8' : '#CBD5E1'}
            strokeWidth={lv === 1 ? 1.4 : 1}
            opacity={lv === 1 ? 0.95 : 0.75}
          />
        ))}

        {/* Radial spokes */}
        {cats.map((_, i) => {
          const a = (i / n) * Math.PI * 2
          const tip = polar(cx, cy, maxR, a)
          return (
            <line
              key={`spoke-${i}`}
              x1={cx}
              y1={cy}
              x2={tip.x}
              y2={tip.y}
              stroke="#CBD5E1"
              strokeWidth={1}
            />
          )
        })}

        {/* Level ticks */}
        {[20, 40, 60, 80, 100].map((v) => {
          const p = polar(cx, cy, (v / 100) * maxR, Math.PI * 0.12)
          return (
            <text
              key={v}
              x={p.x + 3}
              y={p.y + 3}
              fontSize={8}
              fill="#94A3B8"
              fontWeight={700}
            >
              {v}
            </text>
          )
        })}

        {/* Score polygon */}
        <polygon
          points={scorePoly}
          fill="url(#radarFillGrad)"
          stroke="#1D4ED8"
          strokeWidth={2.4}
          strokeLinejoin="round"
          filter="url(#radarSoft)"
        />

        {/* Vertex dots + outer labels */}
        {scorePts.map((p) => {
          const isTop = p.cat === top
          const labelR = maxR + 40
          const lp = polar(cx, cy, labelR, p.angle)
          const lines = LABEL_LINES[p.cat]
          const ax = Math.sin(p.angle)
          const textAnchor =
            ax < -0.35 ? 'end' : ax > 0.35 ? 'start' : 'middle'
          const dy0 = lines.length > 1 ? -7 : 0
          const scoreY = lp.y + dy0 + lines.length * 11 + 2
          // TOP badge sits beside the score (e.g. "92  TOP") — never above the name
          const badgeW = 28
          const badgeH = 12
          const scoreApproxW = String(p.value).length * 7.2
          let badgeX = lp.x + 4
          if (textAnchor === 'middle') badgeX = lp.x + scoreApproxW / 2 + 4
          if (textAnchor === 'end') badgeX = lp.x + 4
          if (textAnchor === 'start') badgeX = lp.x + scoreApproxW + 4
          const badgeY = scoreY - 9

          return (
            <g key={p.cat}>
              {isTop && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={14}
                  fill="url(#radarTopGlow)"
                  opacity={0.85}
                />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={isTop ? 5.5 : 4}
                fill={isTop ? '#F59E0B' : '#FFFFFF'}
                stroke={isTop ? '#B45309' : '#1D4ED8'}
                strokeWidth={isTop ? 2.2 : 2}
              />

              <text
                x={lp.x}
                y={lp.y + dy0}
                textAnchor={textAnchor}
                fontSize={10}
                fontWeight={800}
                fill={isTop ? '#B45309' : '#334155'}
              >
                {lines.map((line, li) => (
                  <tspan key={`${p.cat}-${line}`} x={lp.x} dy={li === 0 ? 0 : 11}>
                    {line}
                  </tspan>
                ))}
              </text>
              <text
                x={lp.x}
                y={scoreY}
                textAnchor={textAnchor}
                fontSize={12}
                fontWeight={900}
                fill={isTop ? '#D97706' : '#1E3A8A'}
              >
                {p.value}
              </text>

              {isTop && (
                <g transform={`translate(${badgeX}, ${badgeY})`}>
                  <rect
                    x={0}
                    y={0}
                    width={badgeW}
                    height={badgeH}
                    rx={6}
                    fill="url(#radarTopBadge)"
                    stroke="#FDE68A"
                    strokeWidth={0.8}
                  />
                  <text
                    x={badgeW / 2}
                    y={9}
                    textAnchor="middle"
                    fontSize={8}
                    fontWeight={900}
                    fill="#78350F"
                  >
                    TOP
                  </text>
                </g>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
