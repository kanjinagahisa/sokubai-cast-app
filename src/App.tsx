import { useEffect, useState } from 'react'
import { TopBar } from './components/TopBar'
import { AppStoreProvider, useAppStore } from './store/AppStore'
import { CastWaiting } from './views/cast/CastWaiting'
import { CastShell } from './views/cast/CastShell'
import { AdminShell } from './views/admin/AdminShell'
import { LoginPreview } from './views/LoginPreview'

/** 裏で行う保存（着せ替え・コインなど）が失敗したときのお知らせ */
function SaveErrorNotice() {
  const [failures, setFailures] = useState(0)
  useEffect(() => {
    const onError = () => setFailures((n) => n + 1)
    window.addEventListener('sokubai:save-error', onError)
    return () => window.removeEventListener('sokubai:save-error', onError)
  }, [])
  useEffect(() => {
    if (!failures) return
    const t = window.setTimeout(() => setFailures(0), 6000)
    return () => window.clearTimeout(t)
  }, [failures])
  if (!failures) return null
  return (
    <p
      role="alert"
      className="fixed inset-x-4 bottom-4 z-[80] mx-auto max-w-md rounded-2xl bg-slate-900 px-4 py-3 text-center text-sm font-bold text-white shadow-elevated"
    >
      保存できなかったため、元に戻しました。もう一度お試しください。
    </p>
  )
}

function AppRoutes() {
  const { state, isLive, currentCast } = useAppStore()

  if (isLive && state.role === 'cast' && currentCast.utageStatus !== 'active') {
    return (
      <div className="app-shell-login min-h-screen">
        <SaveErrorNotice />
        {currentCast.id === 'pending' ? (
          <p className="pt-40 text-center text-sm font-bold text-slate-500">
            読み込んでいます…
          </p>
        ) : (
          <CastWaiting />
        )}
      </div>
    )
  }

  const shellClass =
    state.role === 'admin'
      ? 'app-shell-biz'
      : state.role === 'login'
        ? 'app-shell-login'
        : 'app-shell-cast'

  return (
    <div className={`${shellClass} min-h-screen`}>
      <TopBar />
      <SaveErrorNotice />
      {state.role === 'cast' && <CastShell />}
      {state.role === 'admin' && <AdminShell />}
      {state.role === 'login' && <LoginPreview />}
    </div>
  )
}

export default function App() {
  return (
    <AppStoreProvider>
      <AppRoutes />
    </AppStoreProvider>
  )
}
