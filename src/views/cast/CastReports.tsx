import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Paperclip, Send } from 'lucide-react'
import {
  CATEGORIES,
  PRODUCTIVITY_METRIC_LABELS,
  calculateDailyProductivityPoints,
  dailyPointsToWageRank,
  formatPoints,
  wageRankThresholdLabel,
} from '../../lib/ranks'
import { useAppStore } from '../../store/AppStore'
import type {
  ProductCategory,
  ProductivityMetrics,
  ReportStatus,
} from '../../types'

const emptyMetrics = (): ProductivityMetrics => ({
  salesUpTo3000: 0,
  sales3001to10000: 0,
  sales10001to30000: 0,
  salesOver30001: 0,
  dedicatedQrTransitions: 0,
  officialLineValidRegs: 0,
})

export function CastReports() {
  const { state, currentCast, submitReport } = useAppStore()
  const myReports = state.reports.filter((r) => r.castId === currentCast.id)
  const weights = state.settings.productivityWeights

  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [venue, setVenue] = useState('ゆめタウン博多')
  const [category, setCategory] = useState<ProductCategory>('食品・飲料')
  const [metrics, setMetrics] = useState<ProductivityMetrics>(emptyMetrics)
  const [notes, setNotes] = useState('')
  const [evidence, setEvidence] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const estimated = useMemo(
    () => calculateDailyProductivityPoints(metrics, weights),
    [metrics, weights],
  )
  const wageRank = dailyPointsToWageRank(
    estimated,
    state.settings.dailyWagePointThresholds,
  )

  function setMetric(key: keyof ProductivityMetrics, value: number) {
    setMetrics((m) => ({ ...m, [key]: Math.max(0, value) }))
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    submitReport({
      date,
      venue,
      category,
      metrics,
      notes,
      evidenceLabel: evidence,
    })
    setNotes('')
    setEvidence(null)
    setMetrics(emptyMetrics())
    setToast(
      `レポートを提出しました（試算 ${formatPoints(estimated)} pt / 日当ランク見込 ${wageRank}）。承認キューに追加されます。`,
    )
    window.setTimeout(() => setToast(null), 3200)
  }

  return (
    <div className="space-y-5 pb-4">
      <div>
        <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--color-cast-secondary)]">
          PERFORMANCE
        </p>
        <h1 className="font-display text-2xl font-black text-[var(--color-cast-text)]">
          実績レポート提出
        </h1>
        <p className="text-sm text-[var(--color-cast-muted)]">
          指標ごとに入力 → 日次生産性ポイントを自動試算。承認後に累計へ反映されます
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-[24px] bg-white p-4 shadow-card"
      >
        <Field label="実施日">
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="field"
          />
        </Field>
        <Field label="会場">
          <input
            required
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            className="field"
            placeholder="例: イオンモール香椎浜"
          />
        </Field>
        <Field label="商品カテゴリ">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ProductCategory)}
            className="field"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>

        <div className="rounded-[18px] bg-[var(--color-cast-bg)] p-3">
          <p className="mb-2 text-xs font-bold text-[var(--color-cast-text)]">
            生産性指標（件数）
          </p>
          <div className="space-y-2">
            {(Object.keys(PRODUCTIVITY_METRIC_LABELS) as (keyof ProductivityMetrics)[]).map(
              (key) => (
                <div
                  key={key}
                  className="flex items-center justify-between gap-2"
                >
                  <label className="min-w-0 flex-1 text-[11px] font-medium text-slate-600">
                    {PRODUCTIVITY_METRIC_LABELS[key]}
                    <span className="ml-1 text-orange-600">
                      ×{formatPoints(weights[key])}pt
                    </span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={metrics[key]}
                    onChange={(e) => setMetric(key, Number(e.target.value))}
                    className="field !w-20 !py-1.5 text-right"
                  />
                </div>
              ),
            )}
          </div>
          <p className="mt-2 text-[10px] text-slate-400">
            ※「定期便・サブスク 5pt」は採用していません
          </p>
        </div>

        <div className="rounded-[18px] bg-[var(--color-cast-surface-alt)] px-3 py-3 text-sm">
          <p className="text-xs font-semibold text-[var(--color-cast-muted)]">ポイント自動試算</p>
          <p className="font-numeric mt-0.5 text-3xl font-black text-[var(--color-cast-text)]">
            {formatPoints(estimated)}{' '}
            <span className="text-base font-bold text-[var(--color-cast-primary-dark)]">pt</span>
          </p>
          <p className="mt-1 text-xs text-[var(--color-cast-text)]">
            日当ランク見込:{' '}
            <span className="font-bold text-[var(--color-cast-secondary)]">{wageRank}</span>
            （{wageRankThresholdLabel(
              wageRank,
              state.settings.dailyWagePointThresholds,
            )}
            ／ ¥
            {state.settings.dailyWageLadder[wageRank].toLocaleString()}）
          </p>
        </div>

        <Field label="メモ">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="field"
            placeholder="声かけの工夫、課題など"
          />
        </Field>
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              setEvidence(`evidence_${Date.now().toString(36)}.jpg`)
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <Paperclip className="h-3.5 w-3.5" />
            {evidence ? evidence : '証拠画像を添付（デモ）'}
          </button>
          <button
            type="submit"
            className="btn-cast-primary"
          >
            <Send className="h-4 w-4" />
            提出する
          </button>
        </div>
      </form>

      <section>
        <h2 className="mb-2 font-display text-base font-bold text-slate-900">
          提出履歴
        </h2>
        <ul className="space-y-2">
          {myReports.map((report) => (
            <li
              key={report.id}
              className="rounded-[20px] bg-white p-3 shadow-card"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {report.venue} ・ {report.category}
                  </p>
                  <p className="text-xs text-slate-500">
                    {report.date} ・ 試算 {formatPoints(report.estimatedDailyPoints)} pt
                    {report.pointsAwarded > 0
                      ? ` ・ 確定 +${formatPoints(report.pointsAwarded)} pt`
                      : ''}
                    {report.dailyWageRank
                      ? ` ・ 日当 ${report.dailyWageRank}`
                      : ''}
                  </p>
                </div>
                <StatusBadge status={report.status} />
              </div>
              {report.notes && (
                <p className="mt-2 text-xs text-slate-600">{report.notes}</p>
              )}
              {report.rejectReason && (
                <p className="mt-2 rounded-lg bg-rose-50 px-2 py-1.5 text-xs text-rose-700">
                  差し戻し理由: {report.rejectReason}
                </p>
              )}
            </li>
          ))}
          {myReports.length === 0 && (
            <li className="rounded-2xl bg-slate-50 p-4 text-center text-sm text-slate-500">
              まだレポートがありません
            </li>
          )}
        </ul>
      </section>

      {toast && (
        <div className="fixed bottom-24 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-600">
        {label}
      </span>
      {children}
    </label>
  )
}

function StatusBadge({ status }: { status: ReportStatus }) {
  const map = {
    pending: { label: '承認待ち', className: 'bg-amber-100 text-amber-800' },
    approved: { label: '承認済み', className: 'bg-teal-100 text-teal-800' },
    rejected: { label: '差し戻し', className: 'bg-rose-100 text-rose-800' },
  } as const
  const item = map[status]
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${item.className}`}
    >
      {item.label}
    </span>
  )
}
