/**
 * Compatibility wrapper around MobageAvatarStage (v4 WebP sprites).
 * Accepts legacy numeric `size` and `equipped` prop names used across the app.
 */
import type { EquippedLoadout, MobageItem } from '../types/avatar'
import {
  MobageAvatarStage,
  MobageItemThumb,
} from './MobageAvatarStage'

type SizeToken = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

function toSize(size?: number | SizeToken): SizeToken {
  if (typeof size === 'string') return size
  if (!size || size <= 72) return 'xs'
  if (size <= 112) return 'sm'
  if (size <= 180) return 'md'
  if (size <= 240) return 'lg'
  return 'xl'
}

interface Props {
  equipped: EquippedLoadout
  size?: number | SizeToken
  className?: string
  animate?: boolean
  /** Ignored — speech bubbles are rendered by parents in v4 */
  speech?: string
  showAura?: boolean
}

export function MobageAvatar({
  equipped,
  size = 'md',
  className,
  animate = true,
  showAura = true,
}: Props) {
  return (
    <MobageAvatarStage
      loadout={equipped}
      size={toSize(size)}
      className={className}
      animate={animate}
      showAura={showAura}
    />
  )
}

/** Dress-up / shop grid thumbnail */
export function PartPreviewThumb({
  part,
  size = 64,
  className = '',
}: {
  part: MobageItem
  size?: number
  className?: string
}) {
  return (
    <div style={{ width: size, height: size }} className={`overflow-hidden rounded-xl ${className}`}>
      <MobageItemThumb itemId={part.id} className="h-full w-full" />
    </div>
  )
}

export { MobageAvatarStage, MobageItemThumb }
