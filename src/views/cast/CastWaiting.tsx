import { LogOut } from 'lucide-react'
import { ProfileForm } from '../../components/SettingsModal'
import { useAppStore } from '../../store/AppStore'

/** 運営が承認するまで（または停止中）に出す画面 */
export function CastWaiting() {
  const { currentCast, signOut } = useAppStore()
  const paused = currentCast.utageStatus === 'paused'

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <div className="space-y-5 rounded-[28px] bg-white p-6 shadow-elevated ring-1 ring-[var(--color-cast-border)]">
        <div>
          <h1 className="font-display text-xl font-black">
            {paused ? 'ご利用を停止しています' : '運営の承認をお待ちください'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {paused
              ? '再開については、運営にお問い合わせください。'
              : '登録ありがとうございます。運営が確認できるよう、本名と電話番号を入れて保存してください。承認されると、この画面が自動でホームに変わります。'}
          </p>
        </div>
        {!paused && <ProfileForm />}
        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex w-full items-center justify-center gap-2 rounded-[14px] border border-slate-200 bg-white py-2.5 text-sm font-bold text-slate-700"
        >
          <LogOut className="h-4 w-4" />
          サインアウト
        </button>
      </div>
    </main>
  )
}
