import { useState } from 'react'
import { Briefcase, MapPin } from 'lucide-react'
import { PageTitle } from '../../components/WaParts'
import { approvedPoints, hourlyStepIndex } from '../../lib/ranks'
import { useAppStore } from '../../store/AppStore'

export function CastJobs() {
  const { state, currentCast, applyToJob } = useAppStore()
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [flash, setFlash] = useState<string | null>(null)

  const { hourlySteps } = state.settings
  // 金額を出すのは自社雇用の人だけ（アライアンスの報酬は、所属の会社が決める）
  const hourlyYen =
    currentCast.staffType === 'direct' &&
    hourlySteps[
      hourlyStepIndex(approvedPoints(state.reports, currentCast.id), hourlySteps)
    ].yen

  const openJobs = state.jobs.filter((j) => j.status === 'open')

  async function onApply(jobId: string) {
    const result = await applyToJob(jobId, notes[jobId]?.trim() || '')
    setFlash(result.message)
    window.setTimeout(() => setFlash(null), 2400)
  }

  return (
    <div className="space-y-3">
      <PageTitle title="案件をさがす" lead="行きたい現場を選んで応募しよう" />
      {flash && (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
          {flash}
        </p>
      )}
      {openJobs.length === 0 && (
        <p className="rounded-2xl bg-white p-4 text-sm text-slate-500 shadow-card">
          現在オープン中の案件はありません。
        </p>
      )}
      <ul className="wa-cards space-y-3">
        {openJobs.map((job) => {
          const applied = state.applications.some(
            (a) => a.jobId === job.id && a.castId === state.currentCastId,
          )
          return (
            <li
              key={job.id}
              className="wa-paper p-4"
            >
              <div className="flex items-start gap-2">
                <div className="wa-crest">
                  <Briefcase className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-slate-900">{job.title}</h3>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3 w-3" />
                    {job.venue} · {job.area}
                  </p>
                  <p className="mt-1 text-xs font-bold text-[#9a2119]">
                    {job.date} {job.startTime}–{job.endTime}
                    {hourlyYen &&
                      ` · 時給${hourlyYen.toLocaleString()}円＋交通費`}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {job.description}
                  </p>
                  {!applied && (
                    <div className="mt-3 space-y-2">
                      <input
                        className="field text-sm"
                        placeholder="応募メモ（任意）"
                        value={notes[job.id] ?? ''}
                        onChange={(e) =>
                          setNotes((n) => ({ ...n, [job.id]: e.target.value }))
                        }
                      />
                      <button
                        type="button"
                        onClick={() => void onApply(job.id)}
                        className="btn-cast-primary w-full"
                      >
                        この案件に応募
                      </button>
                    </div>
                  )}
                  {applied && (
                    <p className="mt-3 rounded-full bg-amber-50 px-3 py-1.5 text-center text-xs font-bold text-amber-700">
                      応募済み
                    </p>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
