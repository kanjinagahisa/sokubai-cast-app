import { useState, type FormEvent } from 'react'
import { useAppStore } from '../../store/AppStore'
import type { JobPosting, ProductCategory } from '../../types'
import { CATEGORIES, AREAS } from '../../lib/ranks'

const emptyForm = {
  title: '',
  venue: '',
  area: '福岡' as string,
  category: '食品・飲料' as ProductCategory,
  date: '',
  startTime: '10:00',
  endTime: '17:00',
  headcount: 2,
  wageHint: '日当 B 目安',
  description: '',
  status: 'open' as JobPosting['status'],
}

export function AdminJobs() {
  const { state, upsertJob, seedSampleJobs, setApplicationStatus } =
    useAppStore()
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const result = await upsertJob({
      ...(editingId ? { id: editingId } : {}),
      ...form,
      headcount: Number(form.headcount) || 1,
    } as Omit<JobPosting, 'createdAt' | 'updatedAt'> & { id?: string })
    setMsg(result.message)
    if (result.ok) {
      setForm(emptyForm)
      setEditingId(null)
    }
  }

  function startEdit(job: JobPosting) {
    setEditingId(job.id)
    setForm({
      title: job.title,
      venue: job.venue,
      area: job.area,
      category: job.category,
      date: job.date,
      startTime: job.startTime,
      endTime: job.endTime,
      headcount: job.headcount,
      wageHint: job.wageHint,
      description: job.description,
      status: job.status,
    })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-biz-muted)]">
            Jobs
          </p>
          <h1 className="font-display text-2xl font-black text-[var(--color-biz-primary)]">
            案件・シフト管理
          </h1>
        </div>
        <button
          type="button"
          onClick={() =>
            void seedSampleJobs().then((r) => setMsg(r.message))
          }
          className="rounded-full border border-[var(--color-biz-border)] bg-white px-3 py-1.5 text-xs font-bold text-[var(--color-biz-primary)]"
        >
          サンプル案件を投入
        </button>
      </div>

      {msg && (
        <p className="rounded-xl bg-[var(--color-biz-accent-light)] px-3 py-2 text-xs font-bold text-[#6B5428]">
          {msg}
        </p>
      )}

      <form
        onSubmit={onSubmit}
        className="grid gap-3 rounded-[20px] bg-white p-4 shadow-card md:grid-cols-2"
      >
        <h2 className="md:col-span-2 text-sm font-bold text-slate-800">
          {editingId ? '案件を編集' : '新規案件'}
        </h2>
        {(
          [
            ['title', 'タイトル'],
            ['venue', '会場'],
            ['date', '日付 (YYYY-MM-DD)'],
            ['wageHint', '日当ヒント'],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="block text-xs font-bold text-slate-600">
            {label}
            <input
              className="field mt-1"
              value={form[key]}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              required={key === 'title' || key === 'date'}
            />
          </label>
        ))}
        <label className="block text-xs font-bold text-slate-600">
          エリア
          <select
            className="field mt-1"
            value={form.area}
            onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))}
          >
            {AREAS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-bold text-slate-600">
          カテゴリ
          <select
            className="field mt-1"
            value={form.category}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                category: e.target.value as ProductCategory,
              }))
            }
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-bold text-slate-600">
          開始
          <input
            className="field mt-1"
            value={form.startTime}
            onChange={(e) =>
              setForm((f) => ({ ...f, startTime: e.target.value }))
            }
          />
        </label>
        <label className="block text-xs font-bold text-slate-600">
          終了
          <input
            className="field mt-1"
            value={form.endTime}
            onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
          />
        </label>
        <label className="block text-xs font-bold text-slate-600">
          人数
          <input
            type="number"
            min={1}
            className="field mt-1"
            value={form.headcount}
            onChange={(e) =>
              setForm((f) => ({ ...f, headcount: Number(e.target.value) }))
            }
          />
        </label>
        <label className="block text-xs font-bold text-slate-600">
          ステータス
          <select
            className="field mt-1"
            value={form.status}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                status: e.target.value as JobPosting['status'],
              }))
            }
          >
            <option value="open">open</option>
            <option value="closed">closed</option>
            <option value="draft">draft</option>
          </select>
        </label>
        <label className="md:col-span-2 block text-xs font-bold text-slate-600">
          説明
          <textarea
            className="field mt-1"
            rows={3}
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
          />
        </label>
        <div className="md:col-span-2 flex gap-2">
          <button type="submit" className="btn-biz-primary !rounded-full px-5">
            {editingId ? '更新' : '作成'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null)
                setForm(emptyForm)
              }}
              className="rounded-full border px-4 text-xs font-bold text-slate-600"
            >
              キャンセル
            </button>
          )}
        </div>
      </form>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-slate-800">案件一覧</h2>
        <ul className="space-y-2">
          {state.jobs.map((job) => (
            <li
              key={job.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 shadow-card"
            >
              <div>
                <p className="font-bold text-slate-900">{job.title}</p>
                <p className="text-xs text-slate-500">
                  {job.date} · {job.venue} · {job.status}
                </p>
              </div>
              <button
                type="button"
                onClick={() => startEdit(job)}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700"
              >
                編集
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-slate-800">応募一覧</h2>
        <ul className="space-y-2">
          {state.applications.map((app) => {
            const job = state.jobs.find((j) => j.id === app.jobId)
            const cast = state.casts.find((c) => c.id === app.castId)
            return (
              <li
                key={app.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 shadow-card"
              >
                <div>
                  <p className="font-bold text-slate-900">
                    {cast?.avatarName ?? app.castId} → {job?.title ?? app.jobId}
                  </p>
                  <p className="text-xs text-slate-500">
                    {app.status} · {app.note || 'メモなし'}
                  </p>
                </div>
                <div className="flex gap-1">
                  {(['accepted', 'rejected', 'applied'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => void setApplicationStatus(app.id, st)}
                      className={`rounded-full px-2 py-1 text-[10px] font-bold ${
                        app.status === st
                          ? 'bg-[var(--color-biz-primary)] text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
