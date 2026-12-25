import { useState, type FormEvent } from 'react'
import { BookOpen, CircleCheck, LogOut, Settings, X } from 'lucide-react'
import { getFirebaseStatus, isFirebaseConfigured } from '../lib/firebase'
import {
  HOME_THEMES,
  setThemeOverride,
  useThemeOverride,
  type HomeTheme,
} from '../lib/homeTheme'
import { AREAS, WORK_DAYS } from '../lib/ranks'
import { replayTutorial } from '../lib/tutorial'
import { useAppStore } from '../store/AppStore'
import type { AppRole } from '../types'

const roles: { id: AppRole; label: string }[] = [
  { id: 'cast', label: 'キャスト' },
  { id: 'admin', label: '管理者・商談' },
  { id: 'login', label: 'ログイン画面' },
]

export function SettingsGearButton({ onBlue = false }: { onBlue?: boolean }) {
  const { setSettingsModalOpen } = useAppStore()
  return (
    <button
      type="button"
      onClick={() => setSettingsModalOpen(true)}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full shadow-card transition ${
        onBlue
          ? 'border border-white/40 bg-white/20 text-white hover:bg-white/30'
          : 'border border-[var(--color-cast-border)] bg-white text-[var(--color-cast-muted)] hover:text-[var(--color-cast-text)]'
      }`}
      aria-label="設定"
    >
      <Settings className="h-4 w-4" />
    </button>
  )
}

function isWorkDay(day: string): day is (typeof WORK_DAYS)[number] {
  return (WORK_DAYS as readonly string[]).includes(day)
}

function CheckChips({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly string[]
  value: readonly string[]
  onChange: (next: string[]) => void
}) {
  return (
    <fieldset>
      <legend className="text-xs font-bold text-[var(--color-cast-muted)]">
        {label}
      </legend>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option}
            className="cursor-pointer rounded-full border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 has-checked:border-[#1e4fd6] has-checked:bg-[#1e4fd6] has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-[#1e4fd6]/50"
          >
            <input
              type="checkbox"
              className="sr-only"
              checked={value.includes(option)}
              onChange={(e) =>
                onChange(
                  e.target.checked
                    ? [...value, option]
                    : value.filter((v) => v !== option),
                )
              }
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function ProfileForm({
  required = false,
  onSaved,
}: {
  /** 本名と電話番号も必須にする（承認待ちの人） */
  required?: boolean
  onSaved?: () => void
}) {
  const { currentCast, updateProfile } = useAppStore()
  const [avatarName, setAvatarName] = useState(currentCast.avatarName)
  const [realName, setRealName] = useState(currentCast.realName)
  const [phone, setPhone] = useState(currentCast.phone)
  const [areas, setAreas] = useState<string[]>(currentCast.areas)
  const [days, setDays] = useState(() =>
    currentCast.availability.split('・').filter(isWorkDay),
  )
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; message: string }>()

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setResult(undefined)
    const res = await updateProfile({
      avatarName,
      realName,
      phone,
      // 選んだ順ではなく、いつも同じ順で保存する
      areas: AREAS.filter((area) => areas.includes(area)),
      availability: WORK_DAYS.filter((day) => days.includes(day)).join('・'),
    })
    setSaving(false)
    setResult(res)
    if (res.ok) onSaved?.()
  }

  return (
    <form
      onSubmit={(e) => void onSubmit(e)}
      onChange={() => setResult(undefined)}
      className="space-y-3"
    >
      <label className="block text-xs font-bold text-[var(--color-cast-muted)]">
        アバター名（ほかのキャストにも見えます）
        <input
          required
          maxLength={20}
          value={avatarName}
          onChange={(e) => setAvatarName(e.target.value)}
          className="field mt-1.5"
        />
      </label>
      <label className="block text-xs font-bold text-[var(--color-cast-muted)]">
        本名（運営だけに見えます）
        <input
          required={required}
          maxLength={60}
          autoComplete="name"
          value={realName}
          onChange={(e) => setRealName(e.target.value)}
          className="field mt-1.5"
        />
      </label>
      <label className="block text-xs font-bold text-[var(--color-cast-muted)]">
        電話番号（運営だけに見えます）
        <input
          type="tel"
          required={required}
          maxLength={30}
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="field mt-1.5"
        />
      </label>
      <CheckChips
        label="活動できるエリア（いくつでも）"
        options={AREAS}
        value={areas}
        onChange={setAreas}
      />
      <CheckChips
        label="働ける日（いくつでも）"
        options={WORK_DAYS}
        value={days}
        onChange={(next) => setDays(next.filter(isWorkDay))}
      />
      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-[14px] bg-[#1e4fd6] py-2.5 text-sm font-bold text-white disabled:opacity-60"
      >
        {saving ? '保存しています…' : 'プロフィールを保存'}
      </button>
      {result && (
        <p
          role="status"
          className={`flex items-center justify-center gap-2 rounded-[14px] px-3 py-3 text-sm font-bold ${
            result.ok
              ? 'bg-emerald-50 text-emerald-800'
              : 'bg-rose-50 text-rose-700'
          }`}
        >
          {result.ok && <CircleCheck className="h-5 w-5 shrink-0" />}
          {result.message}
        </p>
      )}
    </form>
  )
}

export function SettingsModal() {
  const {
    state,
    currentCast,
    setRole,
    setCastTab,
    tryEnterAdmin,
    setCurrentCastId,
    setDemoAdminEmail,
    resetDemo,
    setSettingsModalOpen,
    signOut,
    isLive,
  } = useAppStore()
  const mode = getFirebaseStatus()
  const themeOverride = useThemeOverride()

  if (!state.settingsModalOpen) return null

  function onRole(role: AppRole) {
    if (isLive) return
    if (role === 'admin') {
      const result = tryEnterAdmin()
      if (!result.ok) {
        window.alert(result.message)
        setRole('login')
        return
      }
      setSettingsModalOpen(false)
      return
    }
    setRole(role)
    setSettingsModalOpen(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label="閉じる"
        onClick={() => setSettingsModalOpen(false)}
      />
      <div className="relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-[24px] bg-white p-5 shadow-elevated">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--color-cast-muted)]">
              SETTINGS
            </p>
            <h2 className="font-display text-lg font-black">
              {isLive ? 'アカウント設定' : 'デモ設定'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setSettingsModalOpen(false)}
            className="rounded-full p-2 text-[var(--color-cast-muted)] hover:bg-[var(--color-cast-bg)]"
            aria-label="閉じる"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {state.authUser && (
            <div className="rounded-[14px] bg-[var(--color-cast-bg)] px-3 py-2 text-xs">
              <p className="font-bold text-slate-800">
                {state.role === 'cast'
                  ? currentCast.avatarName
                  : state.authUser.displayName}
              </p>
              <p className="text-slate-500">{state.authUser.email}</p>
              <p className="mt-1 font-semibold text-[#1e4fd6]">
                {state.authUser.viewingAsCast
                  ? '運営（利用者画面を表示中）'
                  : state.authUser.role === 'admin'
                    ? '運営'
                    : 'キャスト'}
              </p>
            </div>
          )}

          {state.role === 'cast' && (
            <button
              type="button"
              onClick={() => {
                setSettingsModalOpen(false)
                setCastTab('home')
                replayTutorial()
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-[14px] border border-slate-200 bg-white py-2.5 text-sm font-bold text-slate-700"
            >
              <BookOpen className="h-4 w-4" />
              チュートリアルを見る
            </button>
          )}

          {isLive && state.role === 'cast' && <ProfileForm />}

          {!isLive && (
            <>
              <div>
                <p className="mb-2 text-xs font-bold text-[var(--color-cast-muted)]">
                  画面切替
                </p>
                <div className="flex flex-wrap gap-2">
                  {roles.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => onRole(r.id)}
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        state.role === r.id
                          ? 'bg-[var(--color-cast-text)] text-white'
                          : 'bg-[var(--color-cast-bg)] text-[var(--color-cast-muted)]'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-[var(--color-cast-muted)]">
                  ホームの背景（見比べ用）
                </span>
                <select
                  value={themeOverride ?? ''}
                  onChange={(e) =>
                    setThemeOverride((e.target.value || null) as HomeTheme | null)
                  }
                  className="field"
                >
                  <option value="">自動（日付に合わせる）</option>
                  {HOME_THEMES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-[var(--color-cast-muted)]">
                  表示キャスト（デモ切替）
                </span>
                <select
                  value={state.currentCastId}
                  onChange={(e) => setCurrentCastId(e.target.value)}
                  className="field"
                >
                  {state.casts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.avatarName}（{c.realName}）
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-[var(--color-cast-muted)]">
                  管理者メール（許可リスト照合）
                </span>
                <input
                  className="field"
                  value={state.demoAdminEmail}
                  onChange={(e) => setDemoAdminEmail(e.target.value)}
                />
              </label>
            </>
          )}

          <p className="rounded-[14px] bg-[var(--color-cast-bg)] px-3 py-2 text-[11px] font-semibold text-[var(--color-cast-muted)]">
            データ:{' '}
            {mode === 'demo' ? 'localStorage デモ' : 'Firebase接続'} · v8
          </p>

          {(isLive || isFirebaseConfigured) && (
            <button
              type="button"
              onClick={() => {
                void signOut().then(() => setSettingsModalOpen(false))
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-[14px] border border-slate-200 bg-white py-2.5 text-sm font-bold text-slate-700"
            >
              <LogOut className="h-4 w-4" />
              サインアウト
            </button>
          )}

          {!isLive && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('デモデータを初期状態に戻しますか？')) {
                  resetDemo()
                  setSettingsModalOpen(false)
                }
              }}
              className="w-full rounded-[14px] border border-rose-200 bg-rose-50 py-2.5 text-sm font-bold text-rose-700"
            >
              データを初期化
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
