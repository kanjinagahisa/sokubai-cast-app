import type { CSSProperties } from 'react'
import type { EquippedLoadout } from '../types/avatar'
import { getMobageItem, mobageSrc } from '../data/mobageCatalog'
import { AccessoryThumb } from './Accessories'
import { CharaFigure } from './CharaFigure'

type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

const SIZE_CLASS: Record<Size, string> = {
  xs: 'w-[72px]',
  sm: 'w-[112px]',
  md: 'w-[180px]',
  lg: 'w-[240px]',
  xl: 'w-[300px]',
}

interface Props {
  loadout: EquippedLoadout
  size?: Size
  className?: string
  animate?: boolean
  showAura?: boolean
}

function LayerImg({
  src,
  alt,
  className,
  style,
}: {
  src: string
  alt: string
  className?: string
  style?: CSSProperties
}) {
  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      className={className}
      style={style}
      loading="eager"
      decoding="async"
    />
  )
}

function ForegroundFx({ effectId, animate }: { effectId: string; animate: boolean }) {
  if (effectId === 'fx_none' || !effectId) return null

  const stars = Array.from({ length: 8 }, (_, i) => i)
  const petals = Array.from({ length: 10 }, (_, i) => i)
  const sparkles = Array.from({ length: 12 }, (_, i) => i)
  const hearts = Array.from({ length: 7 }, (_, i) => i)
  const feathers = Array.from({ length: 8 }, (_, i) => i)

  return (
    <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden>
      {(effectId === 'fx_stars' || effectId === 'fx_sparkles') &&
        stars.map((i) => (
          <span
            key={`st-${i}`}
            className={`mobage-star absolute ${animate ? 'mobage-twinkle' : ''}`}
            style={{
              left: `${8 + ((i * 37) % 84)}%`,
              top: `${6 + ((i * 23) % 78)}%`,
              animationDelay: `${i * 0.28}s`,
              fontSize: `${10 + (i % 4) * 3}px`,
              color: effectId === 'fx_sparkles' ? '#F5D76E' : '#FFF8E7',
              textShadow:
                effectId === 'fx_sparkles'
                  ? '0 0 6px rgba(255, 200, 80, 0.9)'
                  : '0 0 4px rgba(255, 255, 255, 0.8)',
            }}
          >
            ✦
          </span>
        ))}

      {effectId === 'fx_sparkles' &&
        sparkles.map((i) => (
          <span
            key={`sp-${i}`}
            className={`absolute h-1.5 w-1.5 rounded-full bg-amber-200 ${animate ? 'mobage-sparkle' : ''}`}
            style={{
              left: `${12 + ((i * 29) % 76)}%`,
              top: `${10 + ((i * 41) % 70)}%`,
              animationDelay: `${i * 0.18}s`,
              boxShadow: '0 0 8px 2px rgba(255, 210, 100, 0.7)',
            }}
          />
        ))}

      {effectId === 'fx_petals' &&
        petals.map((i) => (
          <span
            key={`pt-${i}`}
            className={`absolute text-[11px] ${animate ? 'mobage-petal' : ''}`}
            style={{
              left: `${5 + ((i * 31) % 90)}%`,
              top: `${-8 + ((i * 17) % 20)}%`,
              animationDelay: `${i * 0.45}s`,
              animationDuration: `${4.2 + (i % 3) * 0.6}s`,
              color: i % 2 === 0 ? '#F48FB1' : '#90CAF9',
              opacity: 0.85,
            }}
          >
            ❀
          </span>
        ))}

      {effectId === 'fx_hearts' &&
        hearts.map((i) => (
          <span
            key={`ht-${i}`}
            className={`absolute text-sm ${animate ? 'mobage-heart' : ''}`}
            style={{
              left: `${10 + ((i * 33) % 80)}%`,
              bottom: `${4 + ((i * 19) % 30)}%`,
              animationDelay: `${i * 0.5}s`,
              color: i % 2 === 0 ? '#FF8A9B' : '#FFB7C5',
              opacity: 0.8,
            }}
          >
            ♥
          </span>
        ))}

      {effectId === 'fx_feathers' &&
        feathers.map((i) => (
          <span
            key={`fe-${i}`}
            className={`absolute text-xs text-white/90 ${animate ? 'mobage-feather' : ''}`}
            style={{
              left: `${8 + ((i * 35) % 84)}%`,
              top: `${-5 + ((i * 13) % 15)}%`,
              animationDelay: `${i * 0.55}s`,
              animationDuration: `${5 + (i % 4) * 0.7}s`,
              filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.15))',
            }}
          >
            ✧
          </span>
        ))}
    </div>
  )
}

export function MobageAvatarStage({
  loadout,
  size = 'md',
  className = '',
  animate = true,
  showAura = true,
}: Props) {
  const background = getMobageItem(loadout.background)
  const frame = getMobageItem(loadout.frame)
  const wings = getMobageItem(loadout.wings)
  const pet = getMobageItem(loadout.pet)
  const mood = getMobageItem(loadout.mood)

  const bgSrc = mobageSrc(background?.file)
  const frameSrc = mobageSrc(frame?.file)
  const wingsSrc = mobageSrc(wings?.file)
  const petSrc = mobageSrc(pet?.file)
  const moodFilter = mood?.filter && mood.filter !== 'none' ? mood.filter : undefined

  const isSsr = getMobageItem(loadout.character)?.rarity === 'SSR'
  const hasWings = Boolean(wingsSrc)
  const hasAura =
    showAura &&
    (hasWings || isSsr || loadout.frame.includes('gold'))

  return (
    <div
      className={`relative aspect-[3/4] overflow-hidden rounded-[18px] bg-[#1a2030] shadow-[0_12px_32px_rgba(30,40,60,0.28)] ${SIZE_CLASS[size]} ${className}`}
    >
      {/* 1. Background */}
      {bgSrc ? (
        <LayerImg
          src={bgSrc}
          alt={background?.name ?? '背景'}
          className="absolute inset-0 z-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#3a465c] to-[#151d2e]" />
      )}

      {/* Soft vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 55%, transparent 40%, rgba(10,14,24,0.28) 100%)',
        }}
      />

      {/* 2. Aura + Wings */}
      {hasAura && (
        <div
          className={`pointer-events-none absolute inset-0 z-[2] flex items-center justify-center ${animate ? 'mobage-aura-pulse' : ''}`}
        >
          <div
            className="absolute h-[70%] w-[70%] rounded-full opacity-70"
            style={{
              background:
                loadout.wings === 'extra_wings_gothic'
                  ? 'radial-gradient(circle, rgba(160,120,220,0.35) 0%, transparent 70%)'
                  : 'radial-gradient(circle, rgba(255,220,140,0.4) 0%, transparent 70%)',
            }}
          />
          {(isSsr || loadout.frame.includes('gold')) && (
            <div className="mobage-rays absolute inset-[8%] opacity-50" />
          )}
        </div>
      )}

      {wingsSrc && (
        <LayerImg
          src={wingsSrc}
          alt={wings?.name ?? '羽根'}
          className={`absolute inset-0 z-[2] h-full w-full object-contain object-center ${animate ? 'mobage-wings-float' : ''}`}
          style={{ filter: 'drop-shadow(0 0 12px rgba(255,255,255,0.35))' }}
        />
      )}

      {/* 3. Character */}
      <CharaFigure
        character={loadout.character}
        head={loadout.head}
        face={loadout.face}
        className={`absolute inset-0 z-[3] h-full w-full ${animate ? 'mobage-breathe' : ''}`}
        style={moodFilter ? { filter: moodFilter } : undefined}
      />

      {/* 4. Pet */}
      {petSrc && (
        <LayerImg
          src={petSrc}
          alt={pet?.name ?? 'ペット'}
          className={`absolute bottom-[6%] right-[4%] z-[4] h-[28%] w-[28%] object-contain ${animate ? 'mobage-pet-bob' : ''}`}
          style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.25))' }}
        />
      )}

      {/* 5. Foreground FX */}
      <ForegroundFx effectId={loadout.effect} animate={animate} />

      {/* 6. Frame */}
      {frameSrc && (
        <LayerImg
          src={frameSrc}
          alt={frame?.name ?? 'フレーム'}
          className="pointer-events-none absolute inset-0 z-[6] h-full w-full object-fill"
        />
      )}
    </div>
  )
}

/** Thumbnail for dress-up / shop grids */
export function MobageItemThumb({
  itemId,
  className = '',
}: {
  itemId: string
  className?: string
}) {
  const item = getMobageItem(itemId)
  if (!item) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-100 text-[10px] text-slate-400 ${className}`}
      >
        —
      </div>
    )
  }

  const src = mobageSrc(item.file)

  if (item.slot === 'character') {
    return <CharaFigure character={item.id} crop="face" className={className} />
  }

  if (
    (item.slot === 'head' || item.slot === 'face') &&
    !item.id.endsWith('_none')
  ) {
    return <AccessoryThumb id={item.id} className={className} />
  }

  if (item.slot === 'mood') {
    return (
      <div
        className={`relative overflow-hidden ${className}`}
        style={{
          background:
            item.id === 'mood_pastel_rose'
              ? 'linear-gradient(135deg,#ffd6e7,#fff0f5)'
              : item.id === 'mood_cool_blue'
                ? 'linear-gradient(135deg,#c8e7ff,#e8f4ff)'
                : item.id === 'mood_royal_gold'
                  ? 'linear-gradient(135deg,#ffe9a7,#f5d76e)'
                  : item.id === 'mood_midnight'
                    ? 'linear-gradient(135deg,#1a2038,#3a4570)'
                    : 'linear-gradient(135deg,#f5f0e8,#fff)',
        }}
      >
        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-[#4A3A2A]">
          {item.name.slice(0, 4)}
        </span>
      </div>
    )
  }

  if (item.slot === 'effect') {
    const glyph =
      item.id === 'fx_stars'
        ? '✦'
        : item.id === 'fx_petals'
          ? '❀'
          : item.id === 'fx_sparkles'
            ? '✧'
            : item.id === 'fx_hearts'
              ? '♥'
              : item.id === 'fx_feathers'
                ? '✧'
                : '○'
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#2a3548] to-[#1a2030] text-lg text-amber-100 ${className}`}
      >
        {glyph}
      </div>
    )
  }

  if (!src) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-50 text-[10px] font-semibold text-slate-400 ${className}`}
      >
        なし
      </div>
    )
  }

  const objectFit =
    item.slot === 'background' || item.slot === 'frame' ? 'object-cover' : 'object-contain'

  return (
    <img
      src={src}
      alt={item.name}
      className={`${objectFit} ${className}`}
      loading="lazy"
      decoding="async"
      draggable={false}
    />
  )
}

/** Back-compat alias */
export { MobageAvatarStage as MobageAvatar }
