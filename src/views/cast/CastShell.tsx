import { useState } from 'react'
import { ChatPanel } from '../../components/ChatPanel'
import { useHomeTheme } from '../../lib/homeTheme'
import { useAppStore } from '../../store/AppStore'
import type { CastTab } from '../../types'
import { CastGameHome } from './CastGameHome'
import { CastAttendance } from './CastAttendance'
import { CastHome } from './CastHome'
import { CastDressUp } from './CastDressUp'
import { CastShop } from './CastShop'
import { CastRankings } from './CastRankings'
import { CastReports } from './CastReports'
import { CastCommunity } from './CastCommunity'
import { CastJobs } from './CastJobs'
import { TouchGame } from './TouchGame'
import './castWa.css'
import './castWide.css'
import { CAST_NAV, homeAsset, type CommunityPane } from './castNav'

function CommunityHub({
  pane,
  setPane,
}: {
  pane: CommunityPane
  setPane: (pane: CommunityPane) => void
}) {
  return (
    <div className="wa-hub space-y-4 pb-4">
      <div className="wa-hub-tabs flex gap-2">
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
            className={pane === id ? 'jewel-tab-active' : 'jewel-tab'}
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
  const theme = useHomeTheme()
  const [communityPane, setCommunityPane] = useState<CommunityPane>('board')

  function open(tab: CastTab, pane: CommunityPane = 'board') {
    setCommunityPane(pane)
    setCastTab(tab)
    window.scrollTo(0, 0)
  }

  if (state.castTab === 'home') return <CastGameHome onOpen={open} />
  if (state.castTab === 'game') return <TouchGame onExit={() => open('home')} />

  return (
    <div className="wa-page mx-auto flex min-h-[calc(100vh-57px)] max-w-lg flex-col px-3 pb-28 pt-3 sm:px-5">
      <div
        className="wa-backdrop"
        style={{ backgroundImage: `url(${homeAsset(`season/bg_${theme}`)})` }}
        aria-hidden="true"
      />
      <div className="flex-1">
        {state.castTab === 'attendance' && <CastAttendance />}
        {state.castTab === 'mypage' && <CastHome />}
        {state.castTab === 'dressup' && <CastDressUp />}
        {state.castTab === 'shop' && <CastShop />}
        {state.castTab === 'ranking' && <CastRankings />}
        {state.castTab === 'reports' && <CastReports />}
        {state.castTab === 'community' && (
          <CommunityHub pane={communityPane} setPane={setCommunityPane} />
        )}
      </div>

      <nav className="game-dock fixed bottom-0 left-0 right-0 z-30">
        <div className="wa-dock mx-auto grid max-w-lg grid-cols-6 gap-1 px-2 py-1.5">
          {CAST_NAV.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => open(tab.id)}
              aria-current={state.castTab === tab.id ? 'page' : undefined}
              className="game-dock-item"
            >
              <img src={homeAsset(tab.image)} alt={tab.label} />
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
