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
import {
  ReportPhotoList,
  ReportPhotoPicker,
} from '../../components/ReportPhotos'
import { PageTitle, useToast } from '../../components/WaParts'
import type { ReportPhoto } from '../../lib/reportPhotos'
import { useAppStore } from '../../store/AppStore'
import type {
  ProductCategory,
  ProductivityMetrics,
  ReportStatus,
} from '../../types'
import { NumberField } from '../../components/NumberField'

const emptyMetrics = (): ProductivityMetrics => ({
  salesUpTo3000: 0,
  sales3001to10000: 0,
  sales10001to30000: 0,
  salesOver30001: 0,
  dedicatedQrTransitions: 0,
  officialLineValidRegs: 0,
})

export function CastReports() {
  const { state, currentCast, submitReport, withdrawReport } = useAppStore()
  const myReports = state.reports.filter((r) => r.castId === currentCast.id)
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
  const [removingId, setRemovingId] = useState<string | null>(null)
  const [toastView, showToast] = useToast()

  const estimated = useMemo(
    () => calculateDailyProductivityPoints(metrics, weights),
    [metrics, weights],
  )
  const direct = currentCast.staffType === 'direct'
  const wageRank = dailyPointsToWageRank(
    estimated,
    state.settings.dailyWagePointThresholds,
  )

  function setMetric(key: keyof ProductivityMetrics, value: number) {
    setMetrics((m) => ({ ...m, [key]: Math.max(0, Math.floor(value) || 0) }))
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
        ? `${result.message}（試算 ${formatPoints(estimated)} pt${direct ? '' : ` / 1日の評価 ${wageRank}`}）。運営の承認をお待ちください。`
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
                <NumberField
                  min={0}
                  step={1}
                  value={metrics[key]}
                  onChange={(n) => setMetric(key, n)}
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
            {direct ? (
              '承認されると、時給を決める実績に入ります'
            ) : (
              <>
                1日の評価の見込み:{' '}
                <span className="font-bold text-[var(--color-cast-secondary)]">
                  {wageRank}
                </span>
                （
                {wageRankThresholdLabel(
                  wageRank,
                  state.settings.dailyWagePointThresholds,
                )}
                ）
              </>
            )}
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

      <section>
        <h2 className="wa-heading">提出履歴</h2>
        <ul className="space-y-2">
          {myReports.map((report) => (
            <li key={report.id} className="wa-paper p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {report.venue} ・ {report.category}
                  </p>
                  <p className="text-xs text-slate-500">
                    {report.date} ・ 試算{' '}
                    {formatPoints(report.estimatedDailyPoints)} pt
                    {report.pointsAwarded > 0
                      ? ` ・ 確定 +${formatPoints(report.pointsAwarded)} pt`
                      : ''}
                    {report.dailyWageRank && !direct
                      ? ` ・ 評価 ${report.dailyWageRank}`
                      : ''}
                  </p>
                </div>
                <StatusBadge status={report.status} />
              </div>
              {report.notes && (
                <p className="mt-2 text-xs text-slate-600">{report.notes}</p>
              )}
              <ReportPhotoList paths={report.photoPaths} />
              {report.rejectReason && (
                <p className="mt-2 rounded-lg bg-rose-50 px-2 py-1.5 text-xs text-rose-700">
                  差し戻し理由: {report.rejectReason}
                </p>
              )}
              {report.status === 'pending' && (
                <div className="mt-2 flex items-center justify-end gap-2 text-xs">
                  {removingId === report.id ? (
                    <>
                      <span className="mr-auto font-bold">
                        このレポートを消しますか？
                      </span>
                      <button
                        type="button"
                        className="btn-cast-pearl !px-3 !py-1.5 !text-xs"
                        onClick={() => setRemovingId(null)}
                      >
                        やめる
                      </button>
                      <button
                        type="button"
                        className="btn-cast-primary !px-3 !py-1.5 !text-xs"
                        onClick={async () => {
                          setRemovingId(null)
                          showToast((await withdrawReport(report.id)).message)
                        }}
                      >
                        消す
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn-cast-pearl !px-3 !py-1.5 !text-xs"
                      onClick={() => setRemovingId(report.id)}
                    >
                      提出を取り消す
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
          {myReports.length === 0 && (
            <li className="rounded-2xl bg-slate-50 p-4 text-center text-sm text-slate-500">
              提出したレポートがここに表示されます
            </li>
          )}
        </ul>
      </section>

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
