import { useState } from 'react'
import {
  ATTENDANCE_COINS,
  ATTENDANCE_PTS,
  todayKey,
} from '../../lib/bonuses'
import { CharaFigure } from '../../components/CharaFigure'
import { SwitchViewButton } from '../../components/SwitchViewButton'
import { useHomeTheme } from '../../lib/homeTheme'
import { pointsToRank } from '../../lib/ranks'
import { useAppStore } from '../../store/AppStore'
import type { CastTab, OverallRank } from '../../types'
import { CAST_NAV, homeAsset, type CommunityPane } from './castNav'
import { HomeScene } from './HomeScene'
import './CastGameHome.css'

const RANK_STARS: Record<OverallRank, number> = {
  S: 5,
  A: 4,
  B: 3,
  C: 2,
  D: 1,
  E: 0,
}

type Sheet = 'news' | 'attend' | null

export function CastGameHome({
  onOpen,
}: {
  onOpen: (tab: CastTab, pane?: CommunityPane) => void
}) {
  const { state, currentCast, claimAttendanceBonus, setSettingsModalOpen } =
    useAppStore()
  const [sheet, setSheet] = useState<Sheet>(null)

  const theme = useHomeTheme()
  const { equipped } = currentCast

  const rank = pointsToRank(currentCast.points, state.settings.rankThresholds)
  const attended = currentCast.lastAttendanceDate === todayKey()
  const hasUnread = state.notifications.some((n) => !n.read)

  return (
    <main className="gh" data-theme={theme}>
      <h1 className="sr-only">ソクバイ！キャスト ホーム</h1>
      <img className="gh-backdrop" src={homeAsset(`season/bg_${theme}`)} alt="" />
      <div className="gh-stage">
        <HomeScene theme={theme}>
          <button
            type="button"
            className="gh-chara"
            onClick={() => onOpen('dressup')}
            aria-label="きせかえを開く"
          >
            <CharaFigure
              character={equipped.character}
              head={equipped.head}
              face={equipped.face}
            />
          </button>
        </HomeScene>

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
          <button type="button" onClick={() => setSheet('news')}>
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
          className="gh-gear"
          onClick={() => setSettingsModalOpen(true)}
        >
          <img src={homeAsset('gear')} alt="設定" />
        </button>

        <div className="gh-main">
          <button type="button" onClick={() => onOpen('community', 'jobs')}>
            <img src={homeAsset('btn_jobs')} alt="案件をさがす" />
          </button>
          <button type="button" onClick={() => onOpen('reports')}>
            <img src={homeAsset('btn_report')} alt="実績レポート" />
          </button>
          <button type="button" onClick={() => setSheet('attend')}>
            <img src={homeAsset('btn_attend')} alt="今日の出勤" />
            {attended && <em>出勤済み</em>}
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

      {sheet && (
        <div className="gh-sheet" onClick={() => setSheet(null)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={sheet === 'news' ? 'お知らせ' : '今日の出勤'}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>{sheet === 'news' ? 'お知らせ' : '今日の出勤'}</h2>
            {sheet === 'news' &&
              (state.notifications.length === 0 ? (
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
              ))}
            {sheet === 'attend' && (
              <>
                <p>
                  {attended
                    ? `今日は出勤済みです。おつかれさまです！（累計 ${currentCast.attendanceCount} 回）`
                    : `現場に着いたら押してください。${ATTENDANCE_COINS}コインと${ATTENDANCE_PTS}実績Ptがもらえます。`}
                </p>
                {!attended && (
                  <button
                    type="button"
                    className="gh-sheet-primary"
                    onClick={() => claimAttendanceBonus(currentCast.id)}
                  >
                    出勤する
                  </button>
                )}
              </>
            )}
            <button
              type="button"
              className="gh-sheet-close"
              onClick={() => setSheet(null)}
            >
              とじる
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
