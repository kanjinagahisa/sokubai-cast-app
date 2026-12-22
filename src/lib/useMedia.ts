import { useSyncExternalStore } from 'react'

/** パソコンとスマホ横向き。CSS（castWide.css・GachaShow.css）の @media と同じ条件にそろえる */
export const WIDE_SCREEN = '(orientation: landscape) and (min-width: 640px)'

export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query)
      media.addEventListener('change', notify)
      return () => media.removeEventListener('change', notify)
    },
    () => window.matchMedia(query).matches,
  )
}
