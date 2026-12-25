import { useState } from 'react'
import { CircleCheck, LogOut } from 'lucide-react'
import { ProfileForm } from '../../components/SettingsModal'
import { SwitchViewButton } from '../../components/SwitchViewButton'
import { useAppStore } from '../../store/AppStore'

/** 運営が承認するまで（または停止中）に出す画面 */
export function CastWaiting() {
  const { currentCast, signOut } = useAppStore()
  const paused = currentCast.utageStatus === 'paused'
  const [editing, setEditing] = useState(
    !currentCast.realName ||
      !currentCast.phone ||
      currentCast.areas.length === 0 ||
      !currentCast.availability,
  )

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <div className="space-y-5 rounded-[28px] bg-white p-6 shadow-elevated ring-1 ring-[var(--color-cast-border)]">
        <div>
          <h1 className="font-display text-xl font-black">
            {paused
              ? 'ご利用を停止しています'
              : editing
                ? 'あと少しで登録完了です'
                : '運営の承認をお待ちください'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {paused
              ? '再開については、運営にお問い合わせください。'
              : editing
                ? '本名・電話番号・活動できるエリア・働ける日を入れて保存してください。'
                : '承認されると、この画面が自動でホームに変わります。'}
          </p>
        </div>
        {!paused && editing && (
          <ProfileForm required onSaved={() => setEditing(false)} />
        )}
        {!paused && !editing && (
          <div
            role="status"
            className="space-y-3 rounded-[20px] bg-emerald-50 p-5 text-center text-emerald-900"
          >
            <CircleCheck className="mx-auto h-12 w-12 text-emerald-600" />
            <p className="text-base font-black">登録が完了しました</p>
            <p className="text-sm">
              {currentCast.realName}さん（{currentCast.avatarName}）
              <br />
              {currentCast.phone}
              <br />
              {currentCast.areas.join('・')} ／ {currentCast.availability}
            </p>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="text-sm font-bold underline"
            >
              内容を直す
            </button>
          </div>
        )}
        <SwitchViewButton className="w-full justify-center" />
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
