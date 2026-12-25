import {
  approvedPoints,
  formatPoints,
  hourlyStepIndex,
  wageRankThresholdLabel,
} from '../../lib/ranks'
import { useAppStore } from '../../store/AppStore'
import type { DailyWageRank } from '../../types'

/** マイページの報酬の欄。
 *  アライアンスの人には金額を出さない（会社に払う金額で、本人の給料ではないため） */
export function PaySection() {
  const { state, currentCast } = useAppStore()
  const { hourlySteps, dailyWagePointThresholds } = state.settings

  if (currentCast.staffType === 'direct') {
    const points = approvedPoints(state.reports, currentCast.id)
    const current = hourlyStepIndex(points, hourlySteps)
    const next = hourlySteps[current + 1]
    return (
      <section className="wa-paper">
        <div className="wa-bar">
          <h2>時給</h2>
          <span className="text-xs font-bold">交通費は別に支給</span>
        </div>
        <div className="wa-wages p-3">
          {hourlySteps.map((step, i) => (
            <div key={i} className={i === current ? 'is-current' : undefined}>
              <b className="font-numeric !text-[15px]">¥{step.yen.toLocaleString()}</b>
              <span className="!text-[10px] text-[var(--wa-sub)]">
                {i === 0
                  ? 'スタート'
                  : `実績 ${step.minPoints.toLocaleString()}pt〜`}
              </span>
            </div>
          ))}
        </div>
        <p className="px-3 pb-3 text-xs font-bold text-[var(--wa-sub)]">
          承認された実績 {formatPoints(points)}pt
          {next
            ? `。あと${formatPoints(next.minPoints - points)}ptで時給${next.yen.toLocaleString()}円`
            : '。いちばん上の時給です'}
          <br />
          レポートが承認されると増えます。出勤ボーナスのPtは入りません。
        </p>
      </section>
    )
  }

  return (
    <section className="wa-paper">
      <div className="wa-bar">
        <h2>1日の評価</h2>
      </div>
      <div className="wa-wages p-3">
        {(['C', 'B', 'A', 'S'] as DailyWageRank[]).map((rank) => (
          <div
            key={rank}
            className={
              currentCast.dailyWageHintRank === rank ? 'is-current' : undefined
            }
          >
            <b>{rank}</b>
            <span className="!text-[10px] text-[var(--wa-sub)]">
              {wageRankThresholdLabel(rank, dailyWagePointThresholds)}
            </span>
          </div>
        ))}
      </div>
      <p className="px-3 pb-3 text-xs font-bold text-[var(--wa-sub)]">
        {currentCast.staffType === 'alliance'
          ? '報酬は、所属している会社に確認してください。'
          : '報酬は、運営が所属を確認したあとに表示されます。'}
      </p>
    </section>
  )
}
