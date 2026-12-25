import { useState } from 'react'
import { useAppStore } from '../../store/AppStore'
import {
  PRODUCTIVITY_METRIC_LABELS,
  PROVISIONAL_LABEL,
  RANK_ORDER,
  formatPoints,
  wageRankThresholdLabel,
} from '../../lib/ranks'
import type {
  AdminStaffRole,
  AdminUser,
  DailyWageRank,
  HourlyStep,
  OverallRank,
  ProductivityMetrics,
} from '../../types'
import { NumberField } from '../../components/NumberField'

function ProvisionalBadge() {
  return (
    <span className="ml-2 inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900 ring-1 ring-amber-200">
      {PROVISIONAL_LABEL}
    </span>
  )
}

function ConfirmedBadge() {
  return (
    <span className="ml-2 inline-flex items-center rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-800 ring-1 ring-teal-200">
      確定ベース
    </span>
  )
}

export function AdminSettings() {
  const { state, updateSettings, setAdminUsers: saveAdminUsers } = useAppStore()
  const s = state.settings
  const [newEmail, setNewEmail] = useState('')
  const [newName, setNewName] = useState('')
  const [newRole, setNewRole] = useState<AdminStaffRole>('admin')

  const [adminMessage, setAdminMessage] = useState('')

  function setAdminUsers(users: AdminUser[]) {
    void saveAdminUsers(users).then((r) => setAdminMessage(r.message))
  }

  function addAdminUser() {
    const email = newEmail.trim().toLowerCase()
    if (!email || !email.includes('@')) return
    if (s.adminUsers.some((u) => u.email.toLowerCase() === email)) return
    const user: AdminUser = {
      id: `admin-${Date.now().toString(36)}`,
      email,
      displayName: newName.trim() || email,
      role: newRole,
      active: true,
    }
    setAdminUsers([...s.adminUsers, user])
    setNewEmail('')
    setNewName('')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--color-biz-accent)]">
          MASTER SETTINGS
        </p>
        <h1 className="font-display text-2xl font-black text-[var(--color-biz-text)]">
          マスタ・ランク設定
        </h1>
        <p className="text-sm text-[var(--color-biz-muted)]">
          デモでは localStorage に保存。未確定項目には「{PROVISIONAL_LABEL}」を明示しています。
        </p>
      </div>

      <section className="rounded-[24px] bg-white p-5 shadow-card">
        <h2 className="font-display flex flex-wrap items-center text-base font-bold text-[var(--color-biz-text)]">
          総合ランク閾値（累計pt）
          <ProvisionalBadge />
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          昇降格基準は未確定のたたき台です。確定後にマスタで差し替えます。
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {(['S', 'A', 'B', 'C', 'D'] as const).map((rank) => (
            <label key={rank} className="block">
              <span className="text-xs font-semibold text-slate-600">
                {rank} 以上
              </span>
              <NumberField
                min={0}
                value={s.rankThresholds[rank]}
                onChange={(n) =>
                  updateSettings({
                    rankThresholds: {
                      ...s.rankThresholds,
                      [rank]: n,
                    },
                  })
                }
                className="field mt-1"
              />
            </label>
          ))}
        </div>
        <label className="mt-4 block">
          <span className="text-xs font-semibold text-slate-600">
            通常案件アサインに必要な最低総合ランク
            <ProvisionalBadge />
          </span>
          <p className="mt-0.5 text-[11px] text-slate-500">
            例: Eランクは通常稼働不可、など。運用すり合わせ後に確定。
          </p>
          <select
            value={s.minRankForNormalAssignment}
            onChange={(e) =>
              updateSettings({
                minRankForNormalAssignment: e.target.value as OverallRank,
              })
            }
            className="field mt-1"
          >
            {RANK_ORDER.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
        <h2 className="font-display flex flex-wrap items-center text-base font-bold text-slate-900">
          指名料オプション
          <ProvisionalBadge />
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          金額・対象条件は内部設定です（クライアント提示用デッキでは非表示）。
        </p>
        <label className="mt-3 block">
          <span className="text-xs font-semibold text-slate-600">
            指名料（円）
          </span>
          <NumberField
            min={0}
            step={1000}
            value={s.nominationFeeYen}
            onChange={(n) => updateSettings({ nominationFeeYen: n })}
            className="field mt-1"
          />
        </label>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
        <h2 className="font-display flex flex-wrap items-center text-base font-bold text-slate-900">
          アライアンス：会社に払う1日の金額
          <ConfirmedBadge />
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          スタッフ1人・1日あたり、提携先の会社に払う金額です。その日のポイントで決まります。スタッフの画面に金額は出ません。
        </p>
        <div className="mt-3 space-y-3">
          {(['S', 'A', 'B', 'C'] as DailyWageRank[]).map((rank) => (
            <div
              key={rank}
              className="grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-[80px_1fr_1fr] sm:items-end"
            >
              <div>
                <p className="text-sm font-extrabold text-slate-900">{rank}</p>
                <p className="text-[10px] text-slate-500">
                  {wageRankThresholdLabel(rank, s.dailyWagePointThresholds)}
                </p>
              </div>
              {rank !== 'C' ? (
                <label className="block">
                  <span className="text-[11px] font-semibold text-slate-600">
                    しきい値（pt以上）
                  </span>
                  <NumberField
                    min={0}
                    step={1}
                    value={
                      s.dailyWagePointThresholds[
                        rank as keyof typeof s.dailyWagePointThresholds
                      ]
                    }
                    onChange={(n) =>
                      updateSettings({
                        dailyWagePointThresholds: {
                          ...s.dailyWagePointThresholds,
                          [rank]: n,
                        },
                      })
                    }
                    className="field mt-1"
                  />
                </label>
              ) : (
                <div className="text-[11px] text-slate-500">
                  Bしきい値未満がC
                </div>
              )}
              <label className="block">
                <span className="text-[11px] font-semibold text-slate-600">
                  1日の金額（円）
                </span>
                <NumberField
                  min={0}
                  step={1000}
                  value={s.dailyWageLadder[rank]}
                  onChange={(n) =>
                    updateSettings({
                      dailyWageLadder: {
                        ...s.dailyWageLadder,
                        [rank]: n,
                      },
                    })
                  }
                  className="field mt-1"
                />
              </label>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
        <h2 className="font-display flex flex-wrap items-center text-base font-bold text-slate-900">
          自社雇用：時給の段階
          <ProvisionalBadge />
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          時給のほかに交通費を払います。承認したレポートのポイントの合計で上がり、下がることはありません（出勤ボーナスは数えません）。
        </p>
        <div className="mt-3 space-y-3">
          {s.hourlySteps.map((step, i) => {
            const save = (patch: Partial<HourlyStep>) =>
              updateSettings({
                hourlySteps: s.hourlySteps.map((old, j) =>
                  j === i ? { ...old, ...patch } : old,
                ),
              })
            return (
              <div
                key={i}
                className="grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-[80px_1fr_1fr] sm:items-end"
              >
                <p className="text-sm font-extrabold text-slate-900">
                  {i + 1}段目
                </p>
                {i === 0 ? (
                  <p className="text-[11px] text-slate-500">
                    スタートの時給（はじめから）
                  </p>
                ) : (
                  <label className="block">
                    <span className="text-[11px] font-semibold text-slate-600">
                      実績の合計（pt以上）
                    </span>
                    <NumberField
                      min={0}
                      step={50}
                      value={step.minPoints}
                      onChange={(minPoints) => save({ minPoints })}
                      className="field mt-1"
                    />
                  </label>
                )}
                <label className="block">
                  <span className="text-[11px] font-semibold text-slate-600">
                    時給（円）
                  </span>
                  <NumberField
                    min={0}
                    step={50}
                    value={step.yen}
                    onChange={(yen) => save({ yen })}
                    className="field mt-1"
                  />
                </label>
              </div>
            )
          })}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
        <h2 className="font-display flex flex-wrap items-center text-base font-bold text-slate-900">
          生産性ポイント配点
          <ConfirmedBadge />
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          小数点（0.2 / 0.5）対応。定期便・サブスク5ptは採用しません。
        </p>
        <div className="mt-3 space-y-2">
          {(
            Object.keys(PRODUCTIVITY_METRIC_LABELS) as (keyof ProductivityMetrics)[]
          ).map((key) => (
            <label
              key={key}
              className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="text-xs font-semibold text-slate-600">
                {PRODUCTIVITY_METRIC_LABELS[key]}
              </span>
              <NumberField
                min={0}
                step={0.1}
                value={s.productivityWeights[key]}
                onChange={(n) =>
                  updateSettings({
                    productivityWeights: {
                      ...s.productivityWeights,
                      [key]: n,
                    },
                  })
                }
                className="field sm:!w-28"
              />
            </label>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-slate-500">
          例: QR 3件×0.2 + LINE 2件×0.5 = {formatPoints(3 * 0.2 + 2 * 0.5)} pt
        </p>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
        <h2 className="font-display text-base font-bold text-slate-900">
          管理者 Google 許可リスト（adminUsers）
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          ProNoahドメイン限定は設けません。登録済みGoogleアカウント（会社アドレス・Gmailいずれも可）のみ管理者ログインを許可します。
        </p>
        {adminMessage && (
          <p
            role="status"
            className="mt-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700"
          >
            {adminMessage}
          </p>
        )}
        <ul className="mt-3 space-y-2">
          {s.adminUsers.map((user) => (
            <li
              key={user.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {user.displayName}
                </p>
                <p className="text-xs text-slate-500">{user.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={user.role}
                  onChange={(e) =>
                    setAdminUsers(
                      s.adminUsers.map((u) =>
                        u.id === user.id
                          ? { ...u, role: e.target.value as AdminStaffRole }
                          : u,
                      ),
                    )
                  }
                  className="rounded-full border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                >
                  <option value="owner">owner</option>
                  <option value="admin">admin</option>
                  <option value="reviewer">reviewer</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setAdminUsers(
                      s.adminUsers.map((u) =>
                        u.id === user.id ? { ...u, active: !u.active } : u,
                      ),
                    )
                  }
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    user.active
                      ? 'bg-teal-100 text-teal-800'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {user.active ? '有効' : '無効'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setAdminUsers(s.adminUsers.filter((u) => u.id !== user.id))
                  }
                  className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-rose-700"
                >
                  削除
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto_auto]">
          <input
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="email@gmail.com"
            className="field"
          />
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="表示名"
            className="field"
          />
          <select
            value={newRole}
            onChange={(e) => setNewRole(e.target.value as AdminStaffRole)}
            className="field"
          >
            <option value="admin">admin</option>
            <option value="owner">owner</option>
            <option value="reviewer">reviewer</option>
          </select>
          <button
            type="button"
            onClick={addAdminUser}
            className="rounded-full bg-slate-900 px-4 py-2 text-sm font-bold text-white"
          >
            追加
          </button>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
        <h2 className="font-display text-base font-bold text-slate-900">
          UTAGE オンボーディング
        </h2>
        <label className="mt-3 block">
          <span className="text-xs font-semibold text-slate-600">
            招待リンク
          </span>
          <input
            value={s.utageInviteLink}
            onChange={(e) =>
              updateSettings({ utageInviteLink: e.target.value })
            }
            className="field mt-1"
          />
        </label>
        <label className="mt-3 block">
          <span className="text-xs font-semibold text-slate-600">
            招待コード
          </span>
          <input
            value={s.utageInviteCode}
            onChange={(e) =>
              updateSettings({ utageInviteCode: e.target.value })
            }
            className="field mt-1"
          />
        </label>
      </section>
    </div>
  )
}
