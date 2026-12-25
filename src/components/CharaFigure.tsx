import type { CSSProperties } from 'react'
import { CHARA_H, CHARA_W, getCharacter } from '../data/castCharacters'
import { getMobageItem, mobageSrc } from '../data/mobageCatalog'
import { AccessoryArt, AccessoryShade } from './Accessories'

/** 頭のアイテムを傾けるときの中心。ひたいの高さで回すと、左右にはみ出さない */
const HEAD_PIVOT_Y = 42
/** かみの形は顔ほどかたむいて見えないので、頭のアイテムは少しだけ傾ける */
const HEAD_TILT = 0.6

/** キャラの絵に、頭と顔のアイテムを正しい位置・かたむきで重ねて描く */
export function CharaFigure({
  character,
  head = 'head_none',
  face = 'face_none',
  crop = 'full',
  className,
  style,
}: {
  character: string
  head?: string
  face?: string
  /** full: 全身 / face: 顔のまわりだけ */
  crop?: 'full' | 'face'
  className?: string
  style?: CSSProperties
}) {
  const { anchor, name } = getCharacter(character)
  const src = mobageSrc(getMobageItem(character)?.file)
  const size = anchor.headWidth * 1.9
  const viewBox =
    crop === 'full'
      ? `0 0 ${CHARA_W} ${CHARA_H}`
      : `${anchor.face.x - size / 2} ${anchor.head.y - size * 0.24} ${size} ${size}`

  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMax meet"
      role="img"
      aria-label={name}
      className={className}
      style={style}
    >
      {src && <image href={src} width={CHARA_W} height={CHARA_H} />}
      <g
        transform={`translate(${anchor.face.x} ${anchor.face.y}) rotate(${anchor.tilt}) scale(${anchor.eyeGap / 100})`}
      >
        <AccessoryArt id={face} />
      </g>
      <g
        transform={`translate(${anchor.head.x} ${anchor.head.y}) scale(${anchor.headWidth / 100}) rotate(${anchor.tilt * HEAD_TILT} 0 ${HEAD_PIVOT_Y})`}
      >
        <AccessoryShade id={head} />
        <AccessoryArt id={head} />
      </g>
    </svg>
  )
}
