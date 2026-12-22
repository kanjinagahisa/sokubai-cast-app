import { TopBar } from './components/TopBar'
import { AppStoreProvider, useAppStore } from './store/AppStore'
import { CastShell } from './views/cast/CastShell'
import { AdminShell } from './views/admin/AdminShell'
import { LoginPreview } from './views/LoginPreview'

function AppRoutes() {
  const { state } = useAppStore()
  const shellClass =
    state.role === 'admin'
      ? 'app-shell-biz'
      : state.role === 'login'
        ? 'app-shell-login'
        : 'app-shell-cast'

  return (
    <div className={`${shellClass} min-h-screen`}>
      <TopBar />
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
