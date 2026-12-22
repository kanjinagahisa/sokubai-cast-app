import type { CastTab } from '../../types'

export type CommunityPane = 'board' | 'jobs' | 'chat'

export function homeAsset(name: string): string {
  return `${import.meta.env.BASE_URL}assets/home/${name}.webp`
}

export const CAST_NAV: { id: CastTab; label: string; image: string }[] = [
  { id: 'mypage', label: 'マイページ', image: 'ic_mypage' },
  { id: 'dressup', label: 'きせかえ', image: 'ic_dressup' },
  { id: 'shop', label: 'ショップ', image: 'ic_shop' },
  { id: 'ranking', label: 'ランキング', image: 'ic_ranking' },
  { id: 'reports', label: 'レポート', image: 'ic_reports' },
  { id: 'community', label: 'コミュ', image: 'ic_community' },
]
