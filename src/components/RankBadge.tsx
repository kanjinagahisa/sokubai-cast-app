import type { OverallRank, DailyWageRank } from '../types'
import { rankBadgeClass } from '../lib/ranks'

export function RankBadge({
  rank,
  size = 'md',
  label,
}: {
  rank: OverallRank | DailyWageRank
  size?: 'sm' | 'md' | 'lg'
  label?: string
}) {
  const sizeClass =
    size === 'lg'
      ? 'h-12 min-w-12 px-2 text-xl'
      : size === 'sm'
        ? 'h-7 min-w-7 px-1.5 text-[11px]'
        : 'h-9 min-w-9 px-1.5 text-sm'

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full font-extrabold tracking-wide ${sizeClass} ${rankBadgeClass(rank)}`}
      title={label ?? `${rank}ランク`}
    >
      {rank}
    </span>
  )
}

export function RankPill({
  rank,
  subtitle,
}: {
  rank: OverallRank | DailyWageRank
  subtitle?: string
}) {
  const titles: Record<string, string> = {
    S: 'ELITE',
    A: 'PREMIUM',
    B: 'RISING',
    C: 'STANDARD',
    D: 'ROOKIE',
    E: 'STARTER',
  }
  return (
    <span className={`rank-foil ${rankBadgeClass(rank)}`}>
      <span aria-hidden>✦</span>
      {rank}
      <span className="opacity-85">{subtitle ?? titles[rank]}</span>
    </span>
  )
}
