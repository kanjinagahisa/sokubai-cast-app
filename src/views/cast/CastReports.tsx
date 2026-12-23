import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Send } from 'lucide-react'
import {
  CATEGORIES,
  PRODUCTIVITY_METRIC_LABELS,
  calculateDailyProductivityPoints,
  dailyPointsToWageRank,
  formatPoints,
  wageRankThresholdLabel,
} from '../../lib/ranks'
import { ReportPhotoPicker } from '../../components/ReportPhotos'
import { PageTitle, useToast } from '../../components/WaParts'
import type { ReportPhoto } from '../../lib/reportPhotos'
import { useAppStore } from '../../store/AppStore'
import type { ProductCategory, ProductivityMetrics } from '../../types'

const emptyMetrics = (): ProductivityMetrics => ({
  salesUpTo3000: 0,
  sales3001to10000: 0,
  sales10001to30000: 0,
  salesOver30001: 0,
  dedicatedQrTransitions: 0,
  officialLineValidRegs: 0,
})

export function CastReports() {
  const { state, submitReport } = useAppStore()
  const weights = state.settings.productivityWeights

  const [date, setDate] = useState(() =>
    // 世界標準時だと朝9時まで前の日になるので、端末の日付を使う
    new Date().toLocaleDateString('sv-SE'),
  )
  const [venue, setVenue] = useState('ゆめタウン博多')
  const [category, setCategory] = useState<ProductCategory>('食品・飲料')
  const [metrics, setMetrics] = useState<ProductivityMetrics>(emptyMetrics)
  const [notes, setNotes] = useState('')
  const [photos, setPhotos] = useState<ReportPhoto[]>([])
  const [sending, setSending] = useState(false)
  // 提出するたびに画像の欄を新しくして、前の注意書きを残さない
  const [submitted, setSubmitted] = useState(0)
  const [toastView, showToast] = useToast()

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

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (sending) return
    setSending(true)
    const result = await submitReport({
      date,
      venue,
      category,
      metrics,
      notes,
      photos,
    })
    setSending(false)
    if (result.ok) {
      setNotes('')
      setPhotos([])
      setSubmitted((n) => n + 1)
      setMetrics(emptyMetrics())
    }
    showToast(
      result.ok
        ? `${result.message}（試算 ${formatPoints(estimated)} pt / 日当ランク見込 ${wageRank}）。運営の承認をお待ちください。`
        : result.message,
    )
  }

  return (
    <div className="wa-reports space-y-5 pb-4">
      <PageTitle
        title="実績レポート"
        lead="件数を入れるとポイントを自動で試算します。承認後に累計へ反映されます"
      />

      <form
        onSubmit={onSubmit}
        className="wa-report-form wa-paper space-y-3 p-4"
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

        <div className="wa-report-counts rounded-[18px] bg-[var(--color-cast-bg)] p-3">
          <p className="mb-2 text-xs font-bold text-[var(--color-cast-text)]">
            生産性指標（件数）
          </p>
          <div className="space-y-2">
            {(
              Object.keys(
                PRODUCTIVITY_METRIC_LABELS,
              ) as (keyof ProductivityMetrics)[]
            ).map((key) => (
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
            ))}
          </div>
          <p className="mt-2 text-[10px] text-slate-400">
            ※「定期便・サブスク 5pt」は採用していません
          </p>
        </div>

        <div className="wa-estimate">
          <p className="text-xs font-semibold text-[var(--color-cast-muted)]">
            ポイント自動試算
          </p>
          <p className="font-numeric mt-0.5 text-3xl font-black text-[var(--color-cast-text)]">
            {formatPoints(estimated)}{' '}
            <span className="text-base font-bold text-[var(--color-cast-primary-dark)]">
              pt
            </span>
          </p>
          <p className="mt-1 text-xs text-[var(--color-cast-text)]">
            日当ランク見込:{' '}
            <span className="font-bold text-[var(--color-cast-secondary)]">
              {wageRank}
            </span>
            （
            {wageRankThresholdLabel(
              wageRank,
              state.settings.dailyWagePointThresholds,
            )}
            ／ ¥{state.settings.dailyWageLadder[wageRank].toLocaleString()}）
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
        <div>
          <p className="mb-1 text-xs font-semibold text-slate-600">
            イベント画像
          </p>
          <ReportPhotoPicker
            key={submitted}
            photos={photos}
            onChange={setPhotos}
          />
        </div>
        <button
          type="submit"
          disabled={sending}
          className="btn-cast-primary w-full disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {sending ? '提出しています…' : '提出する'}
        </button>
      </form>

      {toastView}
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-600">
        {label}
      </span>
      {children}
    </label>
  )
}
