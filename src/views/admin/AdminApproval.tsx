import { useMemo, useState } from 'react'
import { AlertTriangle, Check, RotateCcw, ShieldAlert } from 'lucide-react'
import {
  dailyPointsToWageRank,
  formatPoints,
  wageRankThresholdLabel,
} from '../../lib/ranks'
import { ReportPhotoList } from '../../components/ReportPhotos'
import { useAppStore } from '../../store/AppStore'
import type { FraudAlert, PerformanceReport } from '../../types'

export function AdminApproval() {
  const { state, approveReport, rejectReport } = useAppStore()
  const [rejectingId, setRejectingId] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')

  const queue = useMemo(() => {
    return [...state.reports].sort((a, b) => {
      const order = { pending: 0, rejected: 1, approved: 2 }
      return order[a.status] - order[b.status]
    })
  }, [state.reports])

  const pendingCount = state.reports.filter((r) => r.status === 'pending').length
  const alertCount = state.reports.filter(
    (r) => r.status === 'pending' && r.fraudAlerts.length > 0,
  ).length

  function castName(id: string) {
    return state.casts.find((c) => c.id === id)?.avatarName ?? id
  }

  function realName(id: string) {
    return state.casts.find((c) => c.id === id)?.realName ?? ''
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--color-biz-accent)]">
          FRAUD GUARD
        </p>
        <h1 className="font-display text-2xl font-black text-[var(--color-biz-text)]">
          実績承認＆不正チェック
        </h1>
        <p className="text-sm text-[var(--color-biz-muted)]">
          承認するとキャストのポイント・アンロック条件が更新されます
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="承認待ち" value={String(pendingCount)} tone="amber" />
        <StatCard
          label="不正アラート付き"
          value={String(alertCount)}
          tone="rose"
        />
        <StatCard
          label="総レポート"
          value={String(state.reports.length)}
          tone="slate"
        />
      </div>

      {message && (
        <p
          role="status"
          className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700"
        >
          {message}
        </p>
      )}

      <ul className="space-y-3">
        {queue.map((report) => (
          <li
            key={report.id}
            className={`rounded-[24px] bg-white p-4 shadow-card ring-1 ${
              report.fraudAlerts.length > 0 && report.status === 'pending'
                ? 'ring-rose-200'
                : 'ring-[var(--color-biz-border)]'
            }`}
          >
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill status={report.status} />
                  <p className="font-bold text-slate-900">
                    {castName(report.castId)}
                    <span className="ml-2 text-xs font-medium text-slate-500">
                      ({realName(report.castId)})
                    </span>
                  </p>
                </div>
                <p className="mt-1 text-sm text-slate-700">
                  {report.date} ・ {report.venue} ・ {report.category}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  試算 {formatPoints(report.estimatedDailyPoints)} pt
                  {report.pointsAwarded > 0
                    ? ` ・ 確定 +${formatPoints(report.pointsAwarded)} pt`
                    : ''}
                  {(() => {
                    const staffType = state.casts.find(
                      (c) => c.id === report.castId,
                    )?.staffType
                    if (staffType === 'direct')
                      return ' ・ 自社雇用（時給の実績に入ります）'
                    const rank =
                      report.dailyWageRank ??
                      dailyPointsToWageRank(
                        report.estimatedDailyPoints,
                        state.settings.dailyWagePointThresholds,
                      )
                    const label = `${rank}（${wageRankThresholdLabel(
                      rank,
                      state.settings.dailyWagePointThresholds,
                    )}）`
                    return staffType === 'alliance'
                      ? ` ・ 会社に払う見込み ${label} ¥${state.settings.dailyWageLadder[rank].toLocaleString()}`
                      : ` ・ 1日の評価 ${label} ・ 所属が未設定`
                  })()}
                </p>
                {report.notes && (
                  <p className="mt-1 text-xs text-slate-500">{report.notes}</p>
                )}
                <ReportPhotoList paths={report.photoPaths} />
                {report.fraudAlerts.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {report.fraudAlerts.map((alert, idx) => (
                      <FraudBanner key={idx} alert={alert} />
                    ))}
                  </div>
                )}
                {report.rejectReason && (
                  <p className="mt-2 rounded-lg bg-rose-50 px-2 py-1.5 text-xs text-rose-700">
                    差し戻し理由: {report.rejectReason}
                  </p>
                )}
              </div>

              {report.status === 'pending' && (
                <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
                  <button
                    type="button"
                    onClick={() =>
                      void approveReport(report.id).then((r) =>
                        setMessage(r.message),
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-[14px] bg-[var(--color-biz-success)] px-4 py-2 text-sm font-bold text-white"
                  >
                    <Check className="h-4 w-4" />
                    承認
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRejectingId(report.id)
                      setReason('')
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-[14px] bg-rose-100 px-4 py-2 text-sm font-bold text-rose-800"
                  >
                    <RotateCcw className="h-4 w-4" />
                    差し戻し
                  </button>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>

      {rejectingId && (
        <RejectModal
          report={state.reports.find((r) => r.id === rejectingId)!}
          reason={reason}
          setReason={setReason}
          onClose={() => setRejectingId(null)}
          onConfirm={() => {
            void rejectReport(rejectingId, reason).then((r) =>
              setMessage(r.message),
            )
            setRejectingId(null)
          }}
        />
      )}
    </div>
  )
}

function FraudBanner({ alert }: { alert: FraudAlert }) {
  const tone =
    alert.severity === 'high'
      ? 'bg-rose-50 text-rose-900 ring-rose-200'
      : alert.severity === 'medium'
        ? 'bg-amber-50 text-amber-900 ring-amber-200'
        : 'bg-slate-50 text-slate-700 ring-slate-200'

  return (
    <div
      className={`flex items-start gap-2 rounded-xl px-3 py-2 text-xs ring-1 ${tone}`}
    >
      {alert.severity === 'high' ? (
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
      ) : (
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      )}
      <div>
        <p className="font-bold">不正検知: {alert.type}</p>
        <p>{alert.message}</p>
      </div>
    </div>
  )
}

function StatusPill({ status }: { status: PerformanceReport['status'] }) {
  const map = {
    pending: 'bg-amber-100 text-amber-800',
    approved: 'bg-teal-100 text-teal-800',
    rejected: 'bg-rose-100 text-rose-800',
  }
  const label = {
    pending: '承認待ち',
    approved: '承認済み',
    rejected: '差し戻し',
  }
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${map[status]}`}>
      {label[status]}
    </span>
  )
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone: 'amber' | 'rose' | 'slate'
}) {
  const tones = {
    amber: 'from-amber-50 to-orange-50 text-amber-900',
    rose: 'from-rose-50 to-orange-50 text-rose-900',
    slate: 'from-slate-50 to-teal-50 text-slate-800',
  }
  return (
    <div className={`rounded-2xl bg-gradient-to-br p-4 ${tones[tone]}`}>
      <p className="text-xs font-semibold opacity-70">{label}</p>
      <p className="font-display mt-1 text-3xl font-extrabold">{value}</p>
    </div>
  )
}

function RejectModal({
  report,
  reason,
  setReason,
  onClose,
  onConfirm,
}: {
  report: PerformanceReport
  reason: string
  setReason: (v: string) => void
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl">
        <h3 className="font-display text-lg font-bold">差し戻し理由</h3>
        <p className="mt-1 text-xs text-slate-500">
          {report.venue} / 獲得 {report.achievedCount}
        </p>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={4}
          className="field mt-3"
          placeholder="例: イベント画像を付けのうえ再提出してください"
        />
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600"
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-full bg-rose-600 px-4 py-2 text-sm font-bold text-white"
          >
            差し戻す
          </button>
        </div>
      </div>
    </div>
  )
}
