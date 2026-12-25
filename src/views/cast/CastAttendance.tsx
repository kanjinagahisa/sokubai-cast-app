import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { PageTitle, useToast } from '../../components/WaParts'
import { ATTENDANCE_COINS, ATTENDANCE_PTS, todayKey } from '../../lib/bonuses'
import {
  breakMinutes,
  currentTimeCard,
  dateLabel,
  jstDate,
  jstTime,
  MAX_BREAKS,
  minutesLabel,
  monthLabel,
  shiftMonth,
  sumWorkMinutes,
  TIMECARD_STATUS_LABELS,
  timeCardStatus,
  workMinutes,
  type PunchKind,
} from '../../lib/timecards'
import { useNow } from '../../lib/useNow'
import { useAppStore } from '../../store/AppStore'
import type { TimeCard } from '../../types'

/** 今日の出勤（勤怠） */
export function CastAttendance() {
  const { state, currentCast, punch } = useAppStore()
  const now = useNow()
  const today = jstDate(now)
  const card = currentTimeCard(state.timecards, currentCast.id, now)
  const status = card && timeCardStatus(card, now)
  const [venue, setVenue] = useState(() => {
    // 今日の案件に採用されていれば、その現場を入れておく
    const job = state.jobs.find(
      (j) =>
        j.date === jstDate(Date.now()) &&
        state.applications.some(
          (a) =>
            a.jobId === j.id &&
            a.castId === currentCast.id &&
            a.status === 'accepted',
        ),
    )
    return job?.venue ?? ''
  })
  const [busy, setBusy] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [toastView, toast] = useToast()

  async function onPunch(kind: PunchKind) {
    setBusy(true)
    const result = await punch(kind, venue)
    setBusy(false)
    setLeaving(false)
    toast(result.message)
  }

  return (
    <div className="wa-attend space-y-4 pb-4">
      <PageTitle title="今日の出勤" lead="出勤・休憩・退勤のときに押してください" />

      <section className="wa-paper">
        <div className="wa-bar">
          <h2>{dateLabel(card?.date ?? today)}</h2>
          <span
            className={`wa-badge ${status === 'working' ? '' : 'wa-badge-done'}`}
          >
            {status ? TIMECARD_STATUS_LABELS[status] : '出勤前'}
          </span>
        </div>
        <div className="p-4">
          <p className="font-numeric text-center text-5xl font-bold leading-none">
            {jstTime(new Date(now).toISOString())}
          </p>

          {!card && (
            <>
              <label className="mt-4 block text-xs font-bold text-[var(--wa-sub)]">
                現場（わかれば）
                <input
                  className="field mt-1"
                  value={venue}
                  maxLength={100}
                  placeholder="例：〇〇モール 1階"
                  onChange={(e) => setVenue(e.target.value)}
                />
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={() => onPunch('in')}
                className="btn-cast-primary mt-3 min-h-14 w-full !text-lg disabled:opacity-60"
              >
                出勤する
              </button>
              {currentCast.lastAttendanceDate !== todayKey() && (
                <p className="mt-3 text-center text-xs font-bold text-[var(--wa-sub)]">
                  出勤すると {ATTENDANCE_COINS}コインと{ATTENDANCE_PTS}
                  実績Ptがもらえます
                </p>
              )}
            </>
          )}

          {status === 'break' && (
            <button
              type="button"
              disabled={busy}
              onClick={() => onPunch('breakEnd')}
              className="btn-cast-primary mt-4 min-h-14 w-full !text-lg disabled:opacity-60"
            >
              休憩を終わる
            </button>
          )}
          {status === 'working' && !leaving && (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={busy || card!.breaks.length >= MAX_BREAKS}
                onClick={() => onPunch('breakStart')}
                className="btn-cast-pearl min-h-14 !text-base font-bold disabled:opacity-60"
              >
                休憩に入る
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setLeaving(true)}
                className="btn-cast-primary min-h-14 !text-base"
              >
                退勤する
              </button>
            </div>
          )}
          {status === 'working' && leaving && (
            <div className="wa-estimate mt-4">
              <p className="font-bold">
                退勤しますか？ 押したあとは、自分では取り消せません。
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setLeaving(false)}
                  className="btn-cast-pearl min-h-12 font-bold"
                >
                  やめる
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onPunch('out')}
                  className="btn-cast-primary min-h-12 disabled:opacity-60"
                >
                  退勤を記録
                </button>
              </div>
            </div>
          )}

          {card && <Punches card={card} />}
        </div>
      </section>

      <History today={today} now={now} toast={toast} />
      {toastView}
    </div>
  )
}

function Punches({ card }: { card: TimeCard }) {
  const work = workMinutes(card)
  const rows: [string, string][] = [
    ['出勤', jstTime(card.inAt)],
    ...card.breaks.map((b): [string, string] => [
      '休憩',
      `${jstTime(b.start)}〜${b.end ? jstTime(b.end) : ''}`,
    ]),
    ...(card.outAt ? [['退勤', jstTime(card.outAt)] as [string, string]] : []),
    ...(work === null
      ? []
      : [['勤務時間', minutesLabel(work)] as [string, string]]),
    ...(card.venue ? [['現場', card.venue] as [string, string]] : []),
  ]
  return (
    <dl className="mt-4 border-t border-[#e2cf9f]">
      {rows.map(([label, value], i) => (
        <div key={i} className="wa-row !px-1">
          <dt>{label}</dt>
          <dd className="text-right">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function History({
  today,
  now,
  toast,
}: {
  today: string
  now: number
  toast: (message: string) => void
}) {
  const { state, currentCast, requestTimeCardFix } = useAppStore()
  const [month, setMonth] = useState(today.slice(0, 7))
  const [fixing, setFixing] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const cards = state.timecards.filter(
    (c) => c.castId === currentCast.id && c.date.startsWith(month),
  )

  async function send(id: string) {
    setBusy(true)
    const result = await requestTimeCardFix(id, text)
    setBusy(false)
    toast(result.message)
    if (result.ok) setFixing(null)
  }

  return (
    <section className="wa-paper">
      <div className="wa-bar">
        <button
          type="button"
          aria-label="前の月"
          className="p-1"
          onClick={() => setMonth(shiftMonth(month, -1))}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h2>{monthLabel(month)}の勤怠</h2>
        <button
          type="button"
          aria-label="次の月"
          className="p-1 disabled:opacity-30"
          disabled={month >= today.slice(0, 7)}
          onClick={() => setMonth(shiftMonth(month, 1))}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
      <p className="flex justify-between border-b border-[#e2cf9f] px-4 py-3 text-sm font-bold">
        <span>出勤 {cards.length}日</span>
        <span>勤務時間 {minutesLabel(sumWorkMinutes(cards))}</span>
      </p>
      {cards.length === 0 && (
        <p className="px-4 py-5 text-sm text-[var(--wa-sub)]">
          この月の記録はまだありません。
        </p>
      )}
      <ul>
        {cards.map((card) => {
          const status = timeCardStatus(card, now)
          const rest = breakMinutes(card)
          const work = workMinutes(card)
          return (
            <li key={card.id} className="border-b border-[#e2cf9f] px-4 py-3">
              <div className="flex items-baseline justify-between gap-3 text-sm font-bold">
                <span>
                  {dateLabel(card.date)}
                  <span className="ml-2">
                    {jstTime(card.inAt)}〜{card.outAt && jstTime(card.outAt)}
                  </span>
                </span>
                <span
                  className={status === 'missing' ? 'text-[var(--wa-red)]' : ''}
                >
                  {work === null
                    ? TIMECARD_STATUS_LABELS[status]
                    : minutesLabel(work)}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-3 text-xs text-[var(--wa-sub)]">
                <span className="min-w-0">
                  {[
                    rest ? `休憩 ${minutesLabel(rest)}` : '',
                    card.venue,
                    card.editedAt ? '運営が修正' : '',
                  ]
                    .filter(Boolean)
                    .join('・')}
                </span>
                {fixing !== card.id && (
                  <button
                    type="button"
                    className="shrink-0 py-1 font-bold underline"
                    onClick={() => {
                      setFixing(card.id)
                      setText(card.fixRequest)
                    }}
                  >
                    {card.fixRequest ? '修正を依頼中' : '修正を頼む'}
                  </button>
                )}
              </div>
              {fixing === card.id && (
                <div className="mt-2">
                  <textarea
                    className="field"
                    rows={2}
                    maxLength={300}
                    value={text}
                    aria-label="直してほしい内容"
                    placeholder="例：退勤を押し忘れました。18時に終わりました"
                    onChange={(e) => setText(e.target.value)}
                  />
                  <div className="mt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      className="btn-cast-pearl px-4 py-2 text-sm font-bold"
                      onClick={() => setFixing(null)}
                    >
                      やめる
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      className="btn-cast-primary !py-2 disabled:opacity-60"
                      onClick={() => send(card.id)}
                    >
                      運営に送る
                    </button>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <p className="px-4 py-3 text-xs text-[var(--wa-sub)]">
        出勤を押し忘れて記録がない日は、運営チャットで知らせてください。
      </p>
    </section>
  )
}
