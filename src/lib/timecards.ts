import type { TimeCard } from '../types'

/** 1日にとれる休憩の回数（firestore.rules の breakStart1〜3 と同じ） */
export const MAX_BREAKS = 3

/** 出勤からこの時間を過ぎたら、退勤の押し忘れとして扱う（firestore.rules と同じ） */
export const MAX_SHIFT_HOURS = 16

/** 1日の交通費の上限（firestore.rules と同じ） */
export const MAX_FARE_YEN = 100_000
export const FARE_ERROR = '交通費は0〜100,000円の整数で入れてください'

export type PunchKind = 'in' | 'breakStart' | 'breakEnd' | 'out'
export type TimeCardStatus = 'working' | 'break' | 'done' | 'missing'

export const TIMECARD_STATUS_LABELS: Record<TimeCardStatus, string> = {
  working: '勤務中',
  break: '休憩中',
  done: '退勤済み',
  missing: '退勤の押し忘れ',
}

/** 日本時間の日付（YYYY-MM-DD）。端末の時刻の地域に左右されない */
export function jstDate(ms: number): string {
  return new Date(ms + 9 * 3600_000).toISOString().slice(0, 10)
}

export function jstTime(iso: string): string {
  return new Date(Date.parse(iso) + 9 * 3600_000).toISOString().slice(11, 16)
}

export function timeCardId(castId: string, date: string): string {
  return `${castId}_${date}`
}

export function timeCardStatus(card: TimeCard, now: number): TimeCardStatus {
  if (card.outAt) return 'done'
  if (now - Date.parse(card.inAt) >= MAX_SHIFT_HOURS * 3600_000)
    return 'missing'
  return card.breaks.some((b) => !b.end) ? 'break' : 'working'
}

/** いま打刻の対象になる記録。日付をまたいで勤務中なら前の日の記録、なければ今日の記録 */
export function currentTimeCard(
  cards: TimeCard[],
  castId: string,
  now: number,
): TimeCard | undefined {
  const own = cards.filter((c) => c.castId === castId)
  return (
    own.find((c) => ['working', 'break'].includes(timeCardStatus(c, now))) ??
    own.find((c) => c.date === jstDate(now))
  )
}

// 画面の「10:00〜18:00」と合計が合うように、秒を切り捨ててから計算する
const minute = (iso: string) => Math.floor(Date.parse(iso) / 60_000)

export function breakMinutes(card: TimeCard): number {
  return card.breaks.reduce(
    (sum, b) => sum + (b.end ? minute(b.end) - minute(b.start) : 0),
    0,
  )
}

/** 休憩を引いた勤務時間（分）。退勤するまでは null */
export function workMinutes(card: TimeCard): number | null {
  if (!card.outAt) return null
  return minute(card.outAt) - minute(card.inAt) - breakMinutes(card)
}

export function sumWorkMinutes(cards: TimeCard[]): number {
  return cards.reduce((sum, c) => sum + (workMinutes(c) ?? 0), 0)
}

export function sumFare(cards: TimeCard[]): number {
  return cards.reduce((sum, c) => sum + (c.fareYen ?? 0), 0)
}

/** 交通費が入っていて、運営がまだ確認していない */
export function needsFareCheck(card: TimeCard): boolean {
  return Boolean(card.fareYen) && !card.fareChecked
}

export function minutesLabel(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h ? `${h}時間${m ? `${m}分` : ''}` : `${m}分`
}

export function dateLabel(date: string): string {
  const day = '日月火水木金土'[new Date(`${date}T00:00:00Z`).getUTCDay()]
  return `${Number(date.slice(5, 7))}/${Number(date.slice(8))}（${day}）`
}

export function monthLabel(month: string): string {
  return `${month.slice(0, 4)}年${Number(month.slice(5))}月`
}

export function shiftMonth(month: string, by: number): string {
  const d = new Date(`${month}-01T00:00:00Z`)
  d.setUTCMonth(d.getUTCMonth() + by)
  return d.toISOString().slice(0, 7)
}

export interface TimeCardInput {
  castId: string
  date: string
  venue: string
  /** HH:MM。out が空なら、まだ退勤していない */
  in: string
  out: string
  breaks: { start: string; end: string }[]
  fareYen: number
  fareNote: string
}

/** 運営が入れた時刻から記録を作る。前の時刻より早いものは、日付をまたいだとみなす */
export function buildTimeCard(
  input: TimeCardInput,
  /** 直すとき。写真や場所はそのまま残す */
  before?: TimeCard,
): { card: Omit<TimeCard, 'editedAt'> } | { error: string } {
  if (
    !Number.isInteger(input.fareYen) ||
    input.fareYen < 0 ||
    input.fareYen > MAX_FARE_YEN
  )
    return { error: FARE_ERROR }
  if (!input.date || !input.in)
    return { error: '日付と出勤の時刻を入れてください' }
  const breaks = input.breaks.filter((b) => b.start || b.end)
  if (breaks.some((b) => !b.start || (!b.end && input.out)))
    return { error: '休憩は、始まりと終わりの両方を入れてください' }
  if (breaks.slice(0, -1).some((b) => !b.end))
    return { error: '前の休憩の終わりを入れてください' }

  const base = Date.parse(`${input.date}T${input.in}:00+09:00`)
  let last = base
  const next = (time: string) => {
    let at = Date.parse(`${input.date}T${time}:00+09:00`)
    while (at < last) at += 24 * 3600_000
    last = at
    return new Date(at).toISOString()
  }
  const fareNote = input.fareNote.trim().slice(0, 100)
  const changed =
    input.fareYen !== (before?.fareYen ?? 0) ||
    fareNote !== (before?.fareNote ?? '')
  // 運営が金額を入れた・直したときは、確認も済んだことにする
  const fare = changed
    ? { fareYen: input.fareYen, fareNote, fareChecked: true }
    : {
        fareYen: before?.fareYen ?? null,
        fareNote,
        fareChecked: before?.fareChecked ?? false,
      }
  const card = {
    id: timeCardId(input.castId, input.date),
    castId: input.castId,
    date: input.date,
    venue: input.venue.trim().slice(0, 100),
    inAt: new Date(base).toISOString(),
    breaks: breaks.map((b) => ({
      start: next(b.start),
      end: b.end ? next(b.end) : null,
    })),
    outAt: input.out ? next(input.out) : null,
    photoPath: before?.photoPath ?? null,
    loc: before?.loc ?? null,
    // 運営が足した記録は、場所を確かめる対象にしない
    locChecked: before?.locChecked ?? true,
    ...fare,
    fixRequest: '',
  }
  if (last - base > MAX_SHIFT_HOURS * 3600_000)
    return {
      error: `出勤から退勤までが${MAX_SHIFT_HOURS}時間を超えています。時刻の順番を確認してください`,
    }
  return { card }
}
