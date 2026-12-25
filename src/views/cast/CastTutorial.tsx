import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CharaFigure } from '../../components/CharaFigure'
import { getCharacter } from '../../data/castCharacters'
import type { EquippedLoadout } from '../../types/avatar'
import './CastTutorial.css'

interface Step {
  /** 明るく見せる場所。なければ画面のまん中で話す */
  target?: string
  title: string
  body: string
}

const STEPS: Step[] = [
  {
    title: 'ようこそ！',
    body: 'このアプリの使い方を、1分くらいでご案内します。',
  },
  {
    target: '[data-tour="jobs"]',
    title: '案件をさがす',
    body: '行きたい現場を選んで応募します。結果は運営から連絡します。',
  },
  {
    target: '[data-tour="attendance"]',
    title: '今日の出勤',
    body: '現場に着いたら、写真を撮って「出勤する」。帰るときは「退勤する」。位置情報を聞かれたら「許可」を選んでください。',
  },
  {
    target: '[data-tour="reports"]',
    title: '実績レポート',
    body: '仕事が終わったら、その日のうちに件数と写真を入れて提出します。ポイントは自動で計算されます。',
  },
  {
    target: '.gh-point',
    title: '実績ポイント',
    body: '出勤したときと、レポートが承認されたときに増えます。ためると総合ランクが上がります。',
  },
  {
    target: '.gh-coin',
    title: 'コイン',
    body: '出勤や毎日のログインボーナスでもらえます。ガチャやアイテムに使えます。',
  },
  {
    target: '.gh-nav',
    title: '下のメニュー',
    body: '「マイページ」で成績とログインボーナス、「ショップ」でガチャ、「きせかえ」でキャラの着せ替え、「コミュ」で掲示板が見られます。',
  },
  {
    target: '.gh-lanterns',
    title: 'お知らせ・メール・ランキング',
    body: '「メール」は運営とのチャットです。困ったときは、ここから聞いてください。',
  },
  {
    target: '.gh-gear',
    title: '設定',
    body: '名前・エリア・働ける日を変えられます。「チュートリアルを見る」もここにあります。',
  },
  {
    title: 'これで準備OK！',
    body: 'この案内は、右上の歯車（設定）からいつでも見られます。',
  },
]

const GAP = 14
const EDGE = 12
const PAD = 6

interface Box {
  left: number
  top: number
  width: number
  height: number
}

const clamp = (value: number, max: number) =>
  Math.max(EDGE, Math.min(value, max))

/** 下・上・左・右のうち、明るく見せた場所にいちばん重ならない位置に説明を置く */
function placePanel(hole: Box | null, w: number, h: number) {
  const maxLeft = window.innerWidth - w - EDGE
  const maxTop = window.innerHeight - h - EDGE
  if (!hole) {
    return {
      left: (window.innerWidth - w) / 2,
      top: clamp((window.innerHeight - h) / 2, maxTop),
    }
  }
  const centerLeft = hole.left + hole.width / 2 - w / 2
  const centerTop = hole.top + hole.height / 2 - h / 2
  const spots = [
    { left: centerLeft, top: hole.top + hole.height + GAP },
    { left: centerLeft, top: hole.top - h - GAP },
    { left: hole.left - w - GAP, top: centerTop },
    { left: hole.left + hole.width + GAP, top: centerTop },
  ].map((s) => ({ left: clamp(s.left, maxLeft), top: clamp(s.top, maxTop) }))
  const overlap = (s: { left: number; top: number }) =>
    Math.max(
      0,
      Math.min(s.left + w, hole.left + hole.width) -
        Math.max(s.left, hole.left),
    ) *
    Math.max(
      0,
      Math.min(s.top + h, hole.top + hole.height) - Math.max(s.top, hole.top),
    )
  return spots.reduce((best, s) => (overlap(s) < overlap(best) ? s : best))
}

/** 初めての人への使い方の案内。ホームの本物のボタンを順に明るく見せて説明する */
export function CastTutorial({
  equipped,
  initiallyHidden,
  onClose,
}: {
  equipped: EquippedLoadout
  /** すでに「今後表示しない」にしているか（ボタンから見直したとき） */
  initiallyHidden: boolean
  /** hidden: 「今後表示しない」の選択。途中で閉じたときは渡さない */
  onClose: (hidden?: boolean) => void
}) {
  const [hidden, setHidden] = useState(initiallyHidden)
  const [index, setIndex] = useState(0)
  const [layout, setLayout] = useState<{
    hole: Box | null
    left: number
    top: number
  }>()
  const panel = useRef<HTMLDivElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const step = STEPS[index]
  const last = index === STEPS.length - 1

  useLayoutEffect(() => {
    const place = () => {
      if (!panel.current) return
      const rect = step.target
        ? document.querySelector(step.target)?.getBoundingClientRect()
        : undefined
      const hole = rect
        ? {
            left: rect.left - PAD,
            top: rect.top - PAD,
            width: rect.width + PAD * 2,
            height: rect.height + PAD * 2,
          }
        : null
      const { offsetWidth, offsetHeight } = panel.current
      setLayout({ hole, ...placePanel(hole, offsetWidth, offsetHeight) })
    }
    place()
    // 画面の回転や、絵・文字の読み込みで場所が変わったら置き直す
    const observer = new ResizeObserver(place)
    if (panel.current) observer.observe(panel.current)
    const target = step.target && document.querySelector(step.target)
    if (target) observer.observe(target)
    window.addEventListener('resize', place)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', place)
    }
  }, [step])

  useEffect(() => next.current?.focus({ preventScroll: true }), [index])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className={`tut ${layout?.hole ? '' : 'tut-plain'}`}>
      {layout?.hole && <div className="tut-hole" style={layout.hole} />}
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tut-title"
        aria-describedby="tut-body"
        className="tut-panel"
        style={{
          left: layout?.left ?? 0,
          top: layout?.top ?? 0,
          // visibility で隠すと、最初のボタンにフォーカスできない
          opacity: layout ? 1 : 0,
        }}
      >
        <div className="tut-head">
          <CharaFigure
            character={equipped.character}
            head={equipped.head}
            face={equipped.face}
            crop="face"
            className="tut-face"
          />
          <div>
            <small>{getCharacter(equipped.character).name}がご案内</small>
            <h2 id="tut-title">{step.title}</h2>
          </div>
          <span
            className="tut-count"
            aria-label={`${STEPS.length}枚中${index + 1}枚目`}
          >
            {index + 1}/{STEPS.length}
          </span>
        </div>
        <p id="tut-body">{step.body}</p>
        {last && (
          <label className="tut-hide">
            <input
              type="checkbox"
              checked={hidden}
              onChange={(e) => setHidden(e.target.checked)}
            />
            <span>
              チュートリアルを今後表示しない
              <small>チェックなしなら、次回も出ます</small>
            </span>
          </label>
        )}
        <div className="tut-actions">
          {!last && (
            <button
              type="button"
              className="tut-skip"
              onClick={() => setIndex(STEPS.length - 1)}
            >
              スキップ
            </button>
          )}
          {index > 0 && (
            <button
              type="button"
              className="tut-back"
              onClick={() => setIndex(index - 1)}
            >
              もどる
            </button>
          )}
          <button
            ref={next}
            type="button"
            className="tut-next"
            onClick={() => (last ? onClose(hidden) : setIndex(index + 1))}
          >
            {last ? 'OK' : index === 0 ? '案内を見る' : 'つぎへ'}
          </button>
        </div>
      </div>
    </div>
  )
}
