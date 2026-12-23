import { useState, type FormEvent } from 'react'
import { LoaderCircle } from 'lucide-react'
import { isFirebaseConfigured } from '../lib/firebase'
import { useAppStore } from '../store/AppStore'

export function LoginPreview() {
  const {
    state,
    setRole,
    setCurrentCastId,
    setDemoAdminEmail,
    tryEnterAdmin,
    signInEmail,
    signUpEmail,
    signInGoogle,
    isLive,
  } = useAppStore()
  const [adminError, setAdminError] = useState<string | null>(null)
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [busy, setBusy] = useState(false)
  const [authMsg, setAuthMsg] = useState<string | null>(null)

  async function onEmailAuth(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setAuthMsg(null)
    const result =
      mode === 'signin'
        ? await signInEmail(email, password)
        : await signUpEmail(email, password, displayName)
    setBusy(false)
    // 成功したら画面が切り替わる。読み込みの失敗は state.authError に出る
    if (!result.ok) setAuthMsg(result.message)
  }

  async function onGoogle() {
    setBusy(true)
    setAuthMsg(null)
    const result = await signInGoogle()
    setBusy(false)
    if (!result.ok) setAuthMsg(result.message)
  }

  if (!state.authReady && isLive) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-57px)] max-w-md items-center justify-center px-4">
        <p
          role="status"
          className="flex flex-col items-center gap-3 text-sm font-bold text-slate-600"
        >
          <LoaderCircle className="h-8 w-8 animate-spin text-[#1e4fd6]" />
          読み込んでいます。少しお待ちください…
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-57px)] max-w-md flex-col justify-center px-4 py-10">
      <div className="overflow-hidden rounded-[28px] bg-white shadow-elevated ring-1 ring-[var(--color-cast-border)]">
        <div className="bg-gradient-to-br from-[#1e4fd6] via-[#3b82f6] to-[#06b6d4] px-6 py-8 text-white">
          <p className="text-xs font-semibold tracking-[0.25em] text-white/80">
            SOKUBAI CAST
          </p>
          <h1 className="font-display mt-2 text-3xl font-black">
            ソクバイ！キャスト
          </h1>
          <p className="mt-2 text-sm text-white/90">
            働くを、ゲームに。実績を、価値に。
          </p>
        </div>

        <div className="space-y-4 p-6">
          {isFirebaseConfigured ? (
            <>
              <p className="text-sm text-slate-600">
                キャストの方は、メールで新規登録するか、Googleでログインしてください。
                運営の方は、登録済みのGoogleアカウントでログインしてください。
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  className={`flex-1 rounded-full py-2 text-xs font-bold ${
                    mode === 'signin'
                      ? 'bg-[#1e4fd6] text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  ログイン
                </button>
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className={`flex-1 rounded-full py-2 text-xs font-bold ${
                    mode === 'signup'
                      ? 'bg-[#1e4fd6] text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  新規登録
                </button>
              </div>

              <form onSubmit={onEmailAuth} className="space-y-3">
                {mode === 'signup' && (
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-600">
                      アバター名（ほかのキャストにも見えます）
                    </span>
                    <input
                      className="field mt-1"
                      required
                      maxLength={20}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="はるぴよ"
                    />
                  </label>
                )}
                <label className="block">
                  <span className="text-xs font-semibold text-slate-600">
                    メール
                  </span>
                  <input
                    type="email"
                    required
                    className="field mt-1"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-600">
                    パスワード
                  </span>
                  <input
                    type="password"
                    required
                    minLength={6}
                    className="field mt-1"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={
                      mode === 'signin' ? 'current-password' : 'new-password'
                    }
                  />
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className="btn-cast-primary w-full !rounded-full !py-3 disabled:opacity-60"
                >
                  {busy
                    ? '処理中…'
                    : mode === 'signin'
                      ? 'メールでログイン'
                      : 'メールで登録'}
                </button>
              </form>

              <button
                type="button"
                disabled={busy}
                onClick={() => void onGoogle()}
                className="btn-biz-primary w-full !rounded-full !py-3 disabled:opacity-60"
              >
                Googleでログイン
              </button>

              {(authMsg || state.authError) && (
                <p
                  role="alert"
                  className="rounded-xl bg-rose-50 px-3 py-2.5 text-sm font-bold text-rose-700"
                >
                  {authMsg || state.authError}
                </p>
              )}
            </>
          ) : (
            <>
              <p className="text-sm text-slate-600">
                デモモード（Firebase 未設定）。ロールを選んで画面をプレビューできます。
              </p>

              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  キャストとして入る
                </span>
                <select
                  value={state.currentCastId}
                  onChange={(e) => setCurrentCastId(e.target.value)}
                  className="field mt-1"
                >
                  {state.casts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.avatarName}（{c.utageStatus}）
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={() => setRole('cast')}
                className="btn-cast-primary w-full !rounded-full !py-3"
              >
                キャスト画面へ
              </button>

              <div className="rounded-2xl border border-slate-200 p-3">
                <p className="text-xs font-bold text-slate-800">
                  管理者ログイン（Google許可リスト）
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  デモでは許可リスト照合のみ。本番は Firebase Auth +
                  users/&#123;uid&#125;.role で判定します。
                </p>
                <label className="mt-2 block">
                  <span className="text-[11px] font-semibold text-slate-600">
                    Googleアカウント（デモ）
                  </span>
                  <select
                    value={state.demoAdminEmail}
                    onChange={(e) => {
                      setDemoAdminEmail(e.target.value)
                      setAdminError(null)
                    }}
                    className="field mt-1"
                  >
                    {state.settings.adminUsers.map((u) => (
                      <option key={u.id} value={u.email}>
                        {u.displayName} — {u.email}
                        {!u.active ? '（無効）' : ''}
                      </option>
                    ))}
                    <option value="outsider@example.com">
                      outsider@example.com（許可外・拒否デモ）
                    </option>
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const result = tryEnterAdmin()
                    setAdminError(result.ok ? null : result.message)
                  }}
                  className="btn-biz-primary mt-2 w-full !rounded-full !py-3"
                >
                  Googleで管理者ログイン（デモ）
                </button>
                {adminError && (
                  <p className="mt-2 rounded-lg bg-rose-50 px-2 py-1.5 text-xs text-rose-700">
                    {adminError}
                  </p>
                )}
              </div>

              <div className="rounded-2xl bg-slate-50 p-3 text-xs text-slate-600">
                <p className="font-bold text-slate-800">UTAGE 連携プレビュー</p>
                <p className="mt-1 break-all">{state.settings.utageInviteLink}</p>
                <p className="mt-1 font-semibold text-orange-600">
                  招待コード: {state.settings.utageInviteCode}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
