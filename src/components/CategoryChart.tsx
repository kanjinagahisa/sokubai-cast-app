import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts'
import type { CategoryScores } from '../types'
import { CATEGORIES, hasScores } from '../lib/ranks'

export function CategoryChart({
  scores,
  compact = false,
  tone = 'cast',
}: {
  scores: CategoryScores
  compact?: boolean
  tone?: 'cast' | 'biz'
}) {
  const data = CATEGORIES.map((name) => ({
    subject: name.replace('・', '\n'),
    value: scores[name],
    fullMark: 100,
  }))
  const stroke = tone === 'biz' ? '#C6A66B' : '#F28C45'
  const fill = tone === 'biz' ? '#C6A66B' : '#F28C45'

  return (
    <div className={compact ? 'h-48 w-full' : 'h-64 w-full'}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data}>
          <PolarGrid stroke={tone === 'biz' ? '#E5EAF0' : '#E9E5DC'} />
          <PolarAngleAxis
            dataKey="subject"
            tick={{
              fill: tone === 'biz' ? '#748196' : '#7A8493',
              fontSize: compact ? 10 : 11,
              fontWeight: 600,
            }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            tick={false}
            axisLine={false}
          />
          <Radar
            name="強み"
            dataKey="value"
            stroke={stroke}
            fill={fill}
            fillOpacity={0.28}
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: stroke, strokeWidth: 0 }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function CategoryBars({
  scores,
  tone = 'cast',
  emphasizeTop = false,
}: {
  scores: CategoryScores
  tone?: 'cast' | 'biz'
  emphasizeTop?: boolean
}) {
  if (!hasScores(scores))
    return (
      <p
        className={`rounded-xl px-3 py-4 text-center text-xs font-semibold ${
          tone === 'biz'
            ? 'bg-[var(--color-biz-bg)] text-[var(--color-biz-muted)]'
            : 'bg-black/5 text-[var(--color-cast-muted)]'
        }`}
      >
        得意な商材: まだ実績なし
      </p>
    )

  const sorted = [...CATEGORIES].sort((a, b) => scores[b] - scores[a])
  const top = sorted[0]

  return (
    <div className="space-y-3">
      {CATEGORIES.map((cat) => {
        const isTop = emphasizeTop && cat === top
        return (
          <div key={cat}>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span
                className={`font-semibold ${
                  isTop
                    ? tone === 'biz'
                      ? 'text-[#C6A66B]'
                      : 'text-[#D96C2B]'
                    : tone === 'biz'
                      ? 'text-[#748196]'
                      : 'text-[#7A8493]'
                }`}
              >
                {cat}
                {isTop ? ' · TOP' : ''}
              </span>
              <span
                className={`font-numeric font-extrabold ${
                  tone === 'biz' ? 'text-[#182438]' : 'text-[#202C43]'
                }`}
              >
                {scores[cat] || '—'}
              </span>
            </div>
            <div
              className={`h-2.5 overflow-hidden rounded-full ${
                tone === 'biz' ? 'bg-[#E5EAF0]' : 'bg-[#E9E5DC]'
              }`}
            >
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${scores[cat]}%`,
                  background:
                    tone === 'biz'
                      ? 'linear-gradient(90deg, #C6A66B, #17263D)'
                      : 'linear-gradient(90deg, #F28C45, #13A899)',
                }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function SpecialtyHighlight({ scores }: { scores: CategoryScores }) {
  const top = [...CATEGORIES].sort((a, b) => scores[b] - scores[a])[0]
  return (
    <div className="rounded-[20px] bg-[var(--color-cast-surface-alt)] p-4 shadow-card">
      <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--color-cast-secondary)]">
        YOUR SPECIALTY
      </p>
      <p className="font-display mt-1 text-xl font-extrabold text-[var(--color-cast-text)]">
        {top}
      </p>
      <p className="font-numeric mt-1 text-3xl font-extrabold text-[var(--color-cast-primary-dark)]">
        {scores[top]}
        <span className="ml-1 text-sm font-bold text-[var(--color-cast-muted)]">
          / 100
        </span>
      </p>
    </div>
  )
}
