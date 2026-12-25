import { useState } from 'react'
import { UserCheck } from 'lucide-react'
import { areasLabel, NOT_ENTERED } from '../../lib/ranks'
import { useAppStore } from '../../store/AppStore'
import type { CastProfile, StaffType } from '../../types'

/** 登録の承認待ちと、停止中の人の一覧 */
export function AdminMembers() {
  const { state, setCastStatus } = useAppStore()
  const [message, setMessage] = useState('')
  const waiting = state.casts.filter(
    (c) => c.utageStatus === 'onboarding' || c.utageStatus === 'registered',
  )
  const paused = state.casts.filter((c) => c.utageStatus === 'paused')

  function change(
    cast: CastProfile,
    status: CastProfile['utageStatus'],
    staffType?: StaffType,
  ) {
    void setCastStatus(cast.id, status, staffType).then((r) =>
      setMessage(r.ok ? `${cast.avatarName}さんの${r.message}` : r.message),
    )
  }

  return (
    <>
      {message && (
        <p
          role="status"
          className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700"
        >
          {message}
        </p>
      )}
      {waiting.length > 0 && (
        <section className="rounded-[24px] bg-white p-4 shadow-card ring-1 ring-amber-200">
          <h2 className="font-display flex items-center gap-2 text-base font-bold">
            <UserCheck className="h-4 w-4" />
            登録の承認待ち（{waiting.length}人）
          </h2>
          <p className="mt-1 text-xs text-[var(--color-biz-muted)]">
            本名と電話番号を確認し、所属を選んで承認してください。所属で報酬の決まり方が変わります（あとから変えられます）。承認するまで、案件や掲示板は見られません。
          </p>
          <ul className="mt-3 space-y-2">
            {waiting.map((cast) => (
              <Row key={cast.id} cast={cast}>
                <button
                  type="button"
                  onClick={() => change(cast, 'active', 'direct')}
                  className="rounded-[14px] bg-[var(--color-biz-success)] px-4 py-2 text-sm font-bold text-white"
                >
                  自社雇用で承認
                </button>
                <button
                  type="button"
                  onClick={() => change(cast, 'active', 'alliance')}
                  className="rounded-[14px] bg-[var(--color-biz-primary)] px-4 py-2 text-sm font-bold text-white"
                >
                  アライアンスで承認
                </button>
                <button
                  type="button"
                  onClick={() => change(cast, 'paused')}
                  className="rounded-[14px] bg-rose-100 px-4 py-2 text-sm font-bold text-rose-800"
                >
                  断る
                </button>
              </Row>
            ))}
          </ul>
        </section>
      )}
      {paused.length > 0 && (
        <details className="rounded-[24px] bg-white p-4 shadow-card">
          <summary className="cursor-pointer text-sm font-bold">
            利用停止中（{paused.length}人）
          </summary>
          <ul className="mt-3 space-y-2">
            {paused.map((cast) => (
              <Row key={cast.id} cast={cast}>
                <button
                  type="button"
                  onClick={() => change(cast, 'active')}
                  className="rounded-[14px] bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700"
                >
                  利用を再開
                </button>
              </Row>
            ))}
          </ul>
        </details>
      )}
    </>
  )
}

function Row({
  cast,
  children,
}: {
  cast: CastProfile
  children: React.ReactNode
}) {
  return (
    <li className="flex flex-col gap-3 rounded-xl bg-[var(--color-biz-bg)] p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="font-bold">
          {cast.avatarName}
          <span className="ml-2 text-xs font-medium text-[var(--color-biz-muted)]">
            {cast.realName || '本名は未入力'}
          </span>
        </p>
        <p className="text-xs break-all text-[var(--color-biz-muted)]">
          {cast.phone || '電話は未入力'} ・ {cast.email}
        </p>
        <p className="mt-1 text-xs font-semibold">
          エリア: {areasLabel(cast.areas)} ・ 働ける日:{' '}
          {cast.availability || NOT_ENTERED}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">{children}</div>
    </li>
  )
}
