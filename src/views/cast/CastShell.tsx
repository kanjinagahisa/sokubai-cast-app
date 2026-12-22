import {
  Home,
  Trophy,
  ClipboardList,
  MessagesSquare,
  Shirt,
  Sparkles,
} from 'lucide-react'
import { useState } from 'react'
import { ChatPanel } from '../../components/ChatPanel'
import { useAppStore } from '../../store/AppStore'
import type { CastTab } from '../../types'
import { CastHome } from './CastHome'
import { CastDressUp } from './CastDressUp'
import { CastShop } from './CastShop'
import { CastRankings } from './CastRankings'
import { CastReports } from './CastReports'
import { CastCommunity } from './CastCommunity'
import { CastJobs } from './CastJobs'

const tabs: { id: CastTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'マイページ', icon: Home },
  { id: 'dressup', label: 'きせかえ', icon: Shirt },
  { id: 'shop', label: 'ショップ', icon: Sparkles },
  { id: 'ranking', label: 'ランキング', icon: Trophy },
  { id: 'reports', label: 'レポート', icon: ClipboardList },
  { id: 'community', label: 'コミュ', icon: MessagesSquare },
]

function CommunityHub() {
  const [pane, setPane] = useState<'board' | 'jobs' | 'chat'>('board')
  return (
    <div className="space-y-4 pb-4">
      <div className="flex gap-2">
        {(
          [
            ['board', '掲示板'],
            ['jobs', '案件'],
            ['chat', '運営チャット'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setPane(id)}
            className={`rounded-full px-3 py-1.5 text-xs font-extrabold ${
              pane === id
                ? 'bg-[#1e4fd6] text-white'
                : 'bg-white text-slate-600 shadow-card'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {pane === 'board' && <CastCommunity />}
      {pane === 'jobs' && <CastJobs />}
      {pane === 'chat' && (
        <ChatPanel title="運営チャット" subtitle="ProNoah 運営と直接メッセージ" />
      )}
    </div>
  )
}

export function CastShell() {
  const { state, setCastTab } = useAppStore()

  return (
    <div className="mx-auto flex min-h-[calc(100vh-57px)] max-w-lg flex-col px-3 pb-28 pt-3 sm:px-5">
      <div className="flex-1">
        {state.castTab === 'home' && <CastHome />}
        {state.castTab === 'dressup' && <CastDressUp />}
        {state.castTab === 'shop' && <CastShop />}
        {state.castTab === 'ranking' && <CastRankings />}
        {state.castTab === 'reports' && <CastReports />}
        {state.castTab === 'community' && <CommunityHub />}
      </div>

      <nav className="jewel-dock fixed bottom-0 left-0 right-0 z-30">
        <div className="mx-auto grid max-w-lg grid-cols-6 px-1 py-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const active = state.castTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCastTab(tab.id)}
                className={`flex flex-col items-center gap-0.5 rounded-[14px] px-1 py-2 text-[9px] font-extrabold transition ${
                  active
                    ? 'jewel-dock-active'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Icon
                  className={`${active ? 'animate-[pop_0.35s_ease]' : ''}`}
                  style={{ width: 18, height: 18 }}
                />
                {tab.label}
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
