import { useState } from 'react'
import { Briefcase, MapPin } from 'lucide-react'
import { useAppStore } from '../../store/AppStore'

export function CastJobs() {
  const { state, applyToJob } = useAppStore()
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [flash, setFlash] = useState<string | null>(null)

  const openJobs = state.jobs.filter((j) => j.status === 'open')

  async function onApply(jobId: string) {
    const result = await applyToJob(jobId, notes[jobId]?.trim() || '')
    setFlash(result.message)
    window.setTimeout(() => setFlash(null), 2400)
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--color-cast-secondary)]">
          JOBS
        </p>
        <h2 className="font-display text-xl font-black text-[var(--color-cast-text)]">
          募集案件
        </h2>
      </div>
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
      <ul className="space-y-3">
        {openJobs.map((job) => {
          const applied = state.applications.some(
            (a) => a.jobId === job.id && a.castId === state.currentCastId,
          )
          return (
            <li
              key={job.id}
              className="rounded-[22px] bg-white p-4 shadow-card ring-1 ring-slate-100"
            >
              <div className="flex items-start gap-2">
                <div className="rounded-xl bg-[#e8efff] p-2 text-[#1e4fd6]">
                  <Briefcase className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-slate-900">{job.title}</h3>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3 w-3" />
                    {job.venue} · {job.area}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#1e4fd6]">
                    {job.date} {job.startTime}–{job.endTime} · {job.wageHint}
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
                        className="btn-cast-primary w-full !rounded-full !py-2.5 text-sm"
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
