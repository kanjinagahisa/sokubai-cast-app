import {
  Briefcase,
  Clock,
  MessageCircle,
  Search,
  Settings,
  ShieldCheck,
} from 'lucide-react'
import { needsPlaceCheck } from '../../lib/places'
import { needsFareCheck } from '../../lib/timecards'
import { useAppStore } from '../../store/AppStore'
import type { AdminTab } from '../../types'
import { AdminDirectory } from './AdminDirectory'
import { AdminApproval } from './AdminApproval'
import { AdminSettings } from './AdminSettings'
import { AdminJobs } from './AdminJobs'
import { AdminChat } from './AdminChat'
import { AdminTimecards } from './AdminTimecards'

const tabs: { id: AdminTab; label: string; icon: typeof Search }[] = [
  { id: 'directory', label: 'キャスト検索', icon: Search },
  { id: 'approval', label: '実績承認', icon: ShieldCheck },
  { id: 'timecards', label: '勤怠', icon: Clock },
  { id: 'jobs', label: '案件', icon: Briefcase },
  { id: 'chat', label: 'チャット', icon: MessageCircle },
  { id: 'settings', label: 'マスタ設定', icon: Settings },
]

export function AdminShell() {
  const { state, setAdminTab } = useAppStore()
  const badges: Partial<Record<AdminTab, number>> = {
    approval: state.reports.filter((r) => r.status === 'pending').length,
    timecards: state.timecards.filter(
      (c) =>
        c.fixRequest || needsFareCheck(c) || needsPlaceCheck(c, state.venues),
    ).length,
    directory: state.casts.filter(
      (c) => c.utageStatus === 'onboarding' || c.utageStatus === 'registered',
    ).length,
  }
  const deck = state.clientPresentationMode && state.adminTab === 'directory'

  return (
    <div
      className={`mx-auto flex min-h-[calc(100vh-57px)] max-w-6xl gap-6 px-4 py-5 ${
        deck ? '!max-w-none' : ''
      }`}
    >
      {!deck && (
        <aside className="hidden w-52 shrink-0 md:block">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-biz-muted)]">
            Business
          </p>
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const active = state.adminTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAdminTab(tab.id)}
                  className={`flex w-full items-center gap-2 rounded-[14px] px-3 py-2.5 text-sm font-bold transition ${
                    active
                      ? 'bg-[var(--color-biz-primary)] text-white shadow-premium'
                      : 'text-[var(--color-biz-muted)] hover:bg-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="flex-1 text-left">{tab.label}</span>
                  {Boolean(badges[tab.id]) && (
                    <span
                      className={`rounded-full px-1.5 text-[10px] ${
                        active
                          ? 'bg-[var(--color-biz-accent)] text-[var(--color-biz-primary)]'
                          : 'bg-[var(--color-biz-accent-light)] text-[#6B5428]'
                      }`}
                    >
                      {badges[tab.id]}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </aside>
      )}

      <div className="min-w-0 flex-1">
        {!deck && (
          <div className="mb-4 flex gap-2 overflow-x-auto md:hidden">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAdminTab(tab.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                  state.adminTab === tab.id
                    ? 'bg-[var(--color-biz-primary)] text-white'
                    : 'bg-white text-[var(--color-biz-muted)] shadow-card'
                }`}
              >
                {tab.label}
                {badges[tab.id] ? ` (${badges[tab.id]})` : ''}
              </button>
            ))}
          </div>
        )}

        {state.adminTab === 'directory' && <AdminDirectory />}
        {state.adminTab === 'approval' && <AdminApproval />}
        {state.adminTab === 'timecards' && <AdminTimecards />}
        {state.adminTab === 'jobs' && <AdminJobs />}
        {state.adminTab === 'chat' && <AdminChat />}
        {state.adminTab === 'settings' && <AdminSettings />}
      </div>
    </div>
  )
}
