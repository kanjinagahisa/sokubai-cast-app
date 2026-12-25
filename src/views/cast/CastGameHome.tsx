import { useCallback, useState } from 'react'
import { CharaFigure } from '../../components/CharaFigure'
import { SwitchViewButton } from '../../components/SwitchViewButton'
import { useHomeTheme } from '../../lib/homeTheme'
import { pointsToRank } from '../../lib/ranks'
import {
  currentTimeCard,
  TIMECARD_STATUS_LABELS,
  timeCardStatus,
} from '../../lib/timecards'
import {
  closeTutorial,
  isTutorialHidden,
  useTutorialOpen,
} from '../../lib/tutorial'
import { useNow } from '../../lib/useNow'
import { useAppStore } from '../../store/AppStore'
import type { CastTab, OverallRank } from '../../types'
import { CAST_NAV, homeAsset, type CommunityPane } from './castNav'
import { CastTutorial } from './CastTutorial'
import { TalkingChara } from './TalkingChara'
import './CastGameHome.css'

const RANK_STARS: Record<OverallRank, number> = {
  S: 5,
  A: 4,
  B: 3,
  C: 2,
  D: 1,
  E: 0,
}

export function CastGameHome({
  onOpen,
}: {
  onOpen: (tab: CastTab, pane?: CommunityPane) => void
}) {
  const { state, currentCast, setSettingsModalOpen } = useAppStore()
  const [newsOpen, setNewsOpen] = useState(false)
  const now = useNow(60_000)

  const theme = useHomeTheme()
  const castId = currentCast.id
  const tutorialOpen = useTutorialOpen(castId)
  const onTutorialClose = useCallback(
    (hidden?: boolean) => closeTutorial(castId, hidden),
    [castId],
  )
  const { equipped } = currentCast

  const rank = pointsToRank(currentCast.points, state.settings.rankThresholds)
  const card = currentTimeCard(state.timecards, currentCast.id, now)
  const hasUnread = state.notifications.some((n) => !n.read)

  return (
    <main className="gh" data-theme={theme}>
      <h1 className="sr-only">ソクバイ！キャスト ホーム</h1>
      <img className="gh-backdrop" src={homeAsset(`season/bg_${theme}`)} alt="" />
      <div className="gh-stage" inert={tutorialOpen}>
        <TalkingChara
          theme={theme}
          equipped={equipped}
          name={currentCast.avatarName}
          work={card ? timeCardStatus(card, now) : 'none'}
        />

        <button
          type="button"
          className="gh-name"
          onClick={() => onOpen('mypage')}
          aria-label={`${currentCast.avatarName}さん 総合ランク${rank} マイページを開く`}
        >
          <img src={homeAsset('name')} alt="" />
          <CharaFigure
            character={equipped.character}
            head={equipped.head}
            face={equipped.face}
            crop="face"
            className="gh-name-face"
          />
          <span className="gh-name-text">
            <span className="gh-name-rank">総合ランク {rank}</span>
            <span className="gh-name-main">{currentCast.avatarName}</span>
            <span className="gh-stars">
              {Array.from({ length: RANK_STARS[rank] }, (_, i) => (
                <img key={i} src={homeAsset('star')} alt="" />
              ))}
            </span>
          </span>
        </button>

        <SwitchViewButton className="gh-switch" />

        <button
          type="button"
          className="gh-coin"
          onClick={() => onOpen('shop')}
          aria-label={`コイン ${currentCast.coins.toLocaleString()} ショップを開く`}
        >
          <img src={homeAsset('coin')} alt="" />
          <span>{currentCast.coins.toLocaleString()}</span>
        </button>
        <button
          type="button"
          className="gh-point"
          onClick={() => onOpen('reports')}
          aria-label={`実績ポイント ${currentCast.points.toLocaleString()} レポートを開く`}
        >
          <img src={homeAsset('point')} alt="" />
          <span>{currentCast.points.toLocaleString()}</span>
        </button>

        <div className="gh-lanterns">
          <button type="button" onClick={() => setNewsOpen(true)}>
            <img src={homeAsset('lan_news')} alt="お知らせ" />
            {hasUnread && <b aria-label="未読あり" />}
          </button>
          <button type="button" onClick={() => onOpen('community', 'chat')}>
            <img src={homeAsset('lan_mail')} alt="メール（運営チャット）" />
          </button>
          <button type="button" onClick={() => onOpen('ranking')}>
            <img src={homeAsset('lan_rank')} alt="ランキング" />
          </button>
        </div>
        <button
          type="button"
          className="gh-game"
          onClick={() => onOpen('game')}
        >
          <img src={homeAsset('lan_game')} alt="ミニゲーム" />
        </button>
        <button
          type="button"
          className="gh-gear"
          onClick={() => setSettingsModalOpen(true)}
        >
          <img src={homeAsset('gear')} alt="設定" />
        </button>

        <div className="gh-main">
          <button
            type="button"
            data-tour="jobs"
            onClick={() => onOpen('community', 'jobs')}
          >
            <img src={homeAsset('btn_jobs')} alt="案件をさがす" />
          </button>
          <button
            type="button"
            data-tour="reports"
            onClick={() => onOpen('reports')}
          >
            <img src={homeAsset('btn_report')} alt="実績レポート" />
          </button>
          <button
            type="button"
            data-tour="attendance"
            onClick={() => onOpen('attendance')}
          >
            <img src={homeAsset('btn_attend')} alt="今日の出勤" />
            {card && <em>{TIMECARD_STATUS_LABELS[timeCardStatus(card, now)]}</em>}
          </button>
        </div>

        <nav className="gh-nav" aria-label="メニュー">
          {CAST_NAV.map((n) => (
            <button key={n.id} type="button" onClick={() => onOpen(n.id)}>
              <img src={homeAsset(n.image)} alt={n.label} />
            </button>
          ))}
        </nav>
      </div>

      {tutorialOpen && (
        <CastTutorial
          equipped={equipped}
          initiallyHidden={isTutorialHidden(castId)}
          onClose={onTutorialClose}
        />
      )}

      {newsOpen && (
        <div className="gh-sheet" onClick={() => setNewsOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="お知らせ"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>お知らせ</h2>
            {state.notifications.length === 0 ? (
              <p>今はお知らせがありません。</p>
            ) : (
              <ul>
                {state.notifications.map((n) => (
                  <li key={n.id}>
                    <strong>{n.title}</strong>
                    <p>{n.body}</p>
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              className="gh-sheet-close"
              onClick={() => setNewsOpen(false)}
            >
              とじる
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
