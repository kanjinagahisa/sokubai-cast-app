import { useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { useAppStore } from '../store/AppStore'

/** 運営だけに出る、管理画面と利用者画面の切り替えボタン */
export function SwitchViewButton({ className = '' }: { className?: string }) {
  const { state, isLive, switchView } = useAppStore()
  const [busy, setBusy] = useState(false)
  const viewingAsCast = state.authUser?.viewingAsCast
  if (!isLive || (state.authUser?.role !== 'admin' && !viewingAsCast))
    return null

  async function onClick() {
    setBusy(true)
    const result = await switchView()
    setBusy(false)
    if (!result.ok) window.alert(result.message)
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => void onClick()}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-2 text-xs font-bold whitespace-nowrap text-slate-800 shadow-card disabled:opacity-60 ${className}`}
    >
      <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
      {busy ? '切り替え中…' : viewingAsCast ? '管理画面へ' : '利用者画面へ'}
    </button>
  )
}
