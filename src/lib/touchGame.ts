import { CHARACTER_ITEMS } from '../data/castCharacters'

/** ミニゲーム「呼びこみタッチ」のルール。画面は views/cast/TouchGame.tsx */

export const GAME_MS = 30_000
/** 前後に3列。0がいちばん奥 */
const LANES = 3
/** 声をかけられた人が、立ち止まっている時間 */
const STOP_MS = 700

/** keen: 興味あり / gold: とても興味あり / busy: 急いでいる */
export type WalkerKind = 'keen' | 'gold' | 'busy'

const KINDS: Record<WalkerKind, { points: number; speed: number }> = {
  keen: { points: 10, speed: 1 },
  gold: { points: 30, speed: 1.3 },
  busy: { points: -10, speed: 1.2 },
}

export interface Walker {
  id: number
  character: string
  kind: WalkerKind
  lane: number
  walkMs: number
  bornAt: number
  /** 気持ちがふきだしに出る時刻 */
  revealAt: number
  revealed: boolean
  /** 声をかけた結果。まだなら null */
  tapped: { at: number; points: number } | null
}

export interface TouchGameState {
  clock: number
  score: number
  combo: number
  bestCombo: number
  caught: number
  walkers: Walker[]
  nextId: number
  nextSpawnAt: number
  /** この回に通る人 */
  crowd: string[]
}

/** 自分のキャラ以外から、通る人を選ぶ */
export function newTouchGame(myCharacter: string): TouchGameState {
  const crowd = CHARACTER_ITEMS.map((c) => c.id)
    .filter((id) => id !== myCharacter)
    .map((id) => ({ id, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .slice(0, 9)
    .map((c) => c.id)
  return {
    clock: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    caught: 0,
    walkers: [],
    nextId: 0,
    nextSpawnAt: 300,
    crowd,
  }
}

function pickKind(): WalkerKind {
  const r = Math.random()
  return r < 0.55 ? 'keen' : r < 0.67 ? 'gold' : 'busy'
}

function spawn(g: TouchGameState): Walker {
  const kind = pickKind()
  // だんだん速くなる
  const progress = g.clock / GAME_MS
  const walkMs = (6800 - 2400 * progress) / KINDS[kind].speed
  const present = new Set(g.walkers.map((w) => w.character))
  const free = g.crowd.filter((id) => !present.has(id))
  const pool = free.length > 0 ? free : g.crowd
  return {
    id: g.nextId,
    character: pool[Math.floor(Math.random() * pool.length)],
    kind,
    // 同じ列に続けて出すと重なるので、列は順番に使う
    lane: (g.nextId * 2) % LANES,
    walkMs,
    bornAt: g.clock,
    revealAt: g.clock + walkMs * (0.2 + Math.random() * 0.2),
    revealed: false,
    tapped: null,
  }
}

/** 時間を dt ミリ秒進める */
export function stepTouchGame(g: TouchGameState, dt: number): TouchGameState {
  const clock = Math.min(g.clock + dt, GAME_MS)
  const walkers = g.walkers
    .filter((w) =>
      w.tapped && w.tapped.points > 0
        ? clock < w.tapped.at + STOP_MS
        : clock < w.bornAt + w.walkMs,
    )
    .map((w) =>
      !w.revealed && clock >= w.revealAt ? { ...w, revealed: true } : w,
    )
  const next = { ...g, clock, walkers }
  if (clock < g.nextSpawnAt) return next
  return {
    ...next,
    walkers: [...walkers, spawn(next)],
    nextId: g.nextId + 1,
    nextSpawnAt: clock + 1000 - 420 * (clock / GAME_MS),
  }
}

export type TapResult = WalkerKind | 'early' | null

/** 通る人に声をかける */
export function tapWalker(
  g: TouchGameState,
  id: number,
): [TouchGameState, TapResult] {
  const walker = g.walkers.find((w) => w.id === id)
  if (!walker || walker.tapped || g.clock >= GAME_MS) return [g, null]
  // 気持ちが分かる前に声をかけると、連続が切れる
  if (!walker.revealed) return [{ ...g, combo: 0 }, 'early']

  const hit = walker.kind !== 'busy'
  const combo = hit ? g.combo + 1 : 0
  const points =
    KINDS[walker.kind].points + (hit ? Math.min(combo - 1, 5) * 2 : 0)
  return [
    {
      ...g,
      score: Math.max(0, g.score + points),
      combo,
      bestCombo: Math.max(g.bestCombo, combo),
      caught: g.caught + (hit ? 1 : 0),
      walkers: g.walkers.map((w) =>
        w === walker ? { ...w, tapped: { at: g.clock, points } } : w,
      ),
    },
    walker.kind,
  ]
}

/** 星の数（1〜3）を決める点数 */
export const STAR_SCORES = [0, 150, 350] as const

export function starsFor(score: number): number {
  return STAR_SCORES.filter((s) => score >= s).length
}

const BEST_KEY = 'sokubai-cast-touch-best'

/** 自己ベスト。この端末だけに残る */
export function readBest(castId: string): number {
  try {
    return Number(localStorage.getItem(`${BEST_KEY}:${castId}`)) || 0
  } catch {
    return 0
  }
}

export function saveBest(castId: string, score: number) {
  try {
    localStorage.setItem(`${BEST_KEY}:${castId}`, String(score))
  } catch {
    // 保存できない環境でも、遊ぶことはできる
  }
}
