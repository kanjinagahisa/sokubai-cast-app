import { useState, type ReactNode } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { NumberField } from '../../components/NumberField'
import { PlaceMap } from '../../components/PlaceMap'
import { ReportPhotoList } from '../../components/ReportPhotos'
import {
  checkPlace,
  needsPlaceCheck,
  placeLabel,
} from '../../lib/places'
import { STAFF_TYPE_LABELS } from '../../lib/ranks'
import {
  breakMinutes,
  buildTimeCard,
  dateLabel,
  jstDate,
  jstTime,
  MAX_BREAKS,
  minutesLabel,
  monthLabel,
  needsFareCheck,
  shiftMonth,
  sumFare,
  sumWorkMinutes,
  TIMECARD_STATUS_LABELS,
  timeCardId,
  timeCardStatus,
  workMinutes,
  type TimeCardInput,
  type TimeCardStatus,
} from '../../lib/timecards'
import { useNow } from '../../lib/useNow'
import { useAppStore } from '../../store/AppStore'
import type { TimeCard } from '../../types'
import { AdminVenues } from './AdminVenues'

/** 出勤の報告を一度に出す件数 */
const ARRIVALS_STEP = 6

const STATUS_CLASS: Record<TimeCardStatus, string> = {
  working: 'bg-emerald-100 text-emerald-800',
  break: 'bg-amber-100 text-amber-800',
  done: 'bg-slate-100 text-slate-600',
  missing: 'bg-rose-100 text-rose-700',
}

function toInput(card: TimeCard): TimeCardInput {
  return {
    castId: card.castId,
    date: card.date,
    venue: card.venue,
    in: jstTime(card.inAt),
    out: card.outAt ? jstTime(card.outAt) : '',
    breaks: card.breaks.map((b) => ({
      start: jstTime(b.start),
      end: b.end ? jstTime(b.end) : '',
    })),
    fareYen: card.fareYen ?? 0,
    fareNote: card.fareNote,
  }
}

/** 勤怠：全員の出勤・退勤を月ごとに見て、押し忘れを直す */
export function AdminTimecards() {
  const { state, setTimecardMonth, patchTimeCard } = useAppStore()
  const now = useNow()
  const today = jstDate(now)
  const month = state.timecardMonth
  const [openId, setOpenId] = useState<string | null>(null)
  const [editing, setEditing] = useState<{
    input: TimeCardInput
    card?: TimeCard
  } | null>(null)
  const [message, setMessage] = useState('')
  const [shown, setShown] = useState(ARRIVALS_STEP)

  const cards = state.timecards.filter((c) => c.date.startsWith(month))
  const name = (id: string) =>
    state.casts.find((c) => c.id === id)?.avatarName ?? '（削除された人）'
  const active = cards.filter((c) =>
    ['working', 'break'].includes(timeCardStatus(c, now)),
  )
  const needsFix = cards.filter(
    (c) =>
      c.fixRequest ||
      timeCardStatus(c, now) === 'missing' ||
      needsPlaceCheck(c, state.venues),
  )
  const fares = cards.filter(needsFareCheck)
  // 確認が必要な記録は、上の欄に写真と地図が出ているので繰り返さない
  const arrivals = cards
    .filter((c) => c.photoPath && !needsPlaceCheck(c, state.venues))
    .sort((a, b) => b.inAt.localeCompare(a.inAt))
  const people = [...new Set(cards.map((c) => c.castId))]
    .map((id) => ({
      id,
      cast: state.casts.find((c) => c.id === id),
      cards: cards.filter((c) => c.castId === id),
    }))
    .sort((a, b) => name(a.id).localeCompare(name(b.id), 'ja'))

  async function check(
    card: TimeCard,
    patch: { locChecked: true } | { fareChecked: true },
  ) {
    setMessage(
      (await patchTimeCard(card.id, patch, '確認済みにしました')).message,
    )
  }

  const edit = (card: TimeCard) => setEditing({ card, input: toInput(card) })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--color-biz-accent)]">
            TIME CARDS
          </p>
          <h1 className="font-display text-2xl font-black text-[var(--color-biz-text)]">
            勤怠
          </h1>
        </div>
        <button
          type="button"
          className="btn-biz-primary"
          onClick={() =>
            setEditing({
              input: {
                castId: '',
                date: month === today.slice(0, 7) ? today : `${month}-01`,
                venue: '',
                in: '',
                out: '',
                breaks: [],
                fareYen: 0,
                fareNote: '',
              },
            })
          }
        >
          <Plus className="h-4 w-4" />
          記録を足す
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="前の月"
          className="rounded-full bg-white p-2.5 shadow-card"
          onClick={() => setTimecardMonth(shiftMonth(month, -1))}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <p className="min-w-28 text-center font-bold">{monthLabel(month)}</p>
        <button
          type="button"
          aria-label="次の月"
          disabled={month >= today.slice(0, 7)}
          className="rounded-full bg-white p-2.5 shadow-card disabled:opacity-40"
          onClick={() => setTimecardMonth(shiftMonth(month, 1))}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {message && (
        <p
          role="status"
          className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700"
        >
          {message}
        </p>
      )}

      {month === today.slice(0, 7) && (
        <section className="rounded-[24px] bg-white p-4 shadow-card">
          <h2 className="font-bold">いま出勤中（{active.length}人）</h2>
          {active.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--color-biz-muted)]">
              出勤中の人はいません。
            </p>
          ) : (
            <ul className="mt-2 flex flex-wrap gap-2">
              {active.map((c) => (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-sm"
                >
                  <b>{name(c.castId)}</b>
                  <StatusPill status={timeCardStatus(c, now)} />
                  <span className="text-xs text-slate-600">
                    {jstTime(c.inAt)}から{c.venue && `・${c.venue}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {needsFix.length > 0 && (
        <section className="rounded-[24px] bg-white p-4 shadow-card ring-1 ring-rose-200">
          <h2 className="font-bold">確認が必要な記録（{needsFix.length}件）</h2>
          <ul className="mt-2 divide-y divide-slate-100">
            {needsFix.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 text-sm">
                <div className="min-w-[60%] flex-1">
                  <b>
                    {dateLabel(c.date)} {name(c.castId)}
                  </b>
                  <p className="break-words text-xs text-slate-600">
                    {[
                      c.fixRequest,
                      timeCardStatus(c, now) === 'missing' &&
                        '退勤が押されていません',
                    ]
                      .filter(Boolean)
                      .join('・')}
                  </p>
                  {needsPlaceCheck(c, state.venues) && <Arrival card={c} />}
                </div>
                {needsPlaceCheck(c, state.venues) && (
                  <SmallButton
                    onClick={() => void check(c, { locChecked: true })}
                  >
                    場所は問題なし
                  </SmallButton>
                )}
                <SmallButton onClick={() => edit(c)}>直す</SmallButton>
              </li>
            ))}
          </ul>
        </section>
      )}

      {arrivals.length > 0 && (
        <section className="rounded-[24px] bg-white p-4 shadow-card">
          <h2 className="font-bold">出勤の報告（写真と場所）</h2>
          <ul className="mt-2 grid gap-3 lg:grid-cols-2">
            {arrivals.slice(0, shown).map((c) => (
              <li
                key={c.id}
                className="min-w-0 rounded-xl bg-slate-50 p-3 text-sm"
              >
                <p className="break-words">
                  <b>{name(c.castId)}</b>
                  <span className="ml-2 text-xs text-slate-600">
                    {dateLabel(c.date)} {jstTime(c.inAt)}に出勤
                    {c.venue && `・${c.venue}`}
                  </span>
                </p>
                <Arrival card={c} />
              </li>
            ))}
          </ul>
          {arrivals.length > shown && (
            <button
              type="button"
              className="mt-3 w-full rounded-xl bg-slate-100 py-2.5 text-sm font-bold text-slate-700"
              onClick={() => setShown(shown + ARRIVALS_STEP)}
            >
              もっと見る（あと{arrivals.length - shown}件）
            </button>
          )}
        </section>
      )}

      {fares.length > 0 && (
        <section className="rounded-[24px] bg-white p-4 shadow-card">
          <h2 className="font-bold">確認待ちの交通費（{fares.length}件）</h2>
          <ul className="mt-2 divide-y divide-slate-100">
            {fares.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 text-sm">
                <div className="min-w-[60%] flex-1">
                  <b>
                    {dateLabel(c.date)} {name(c.castId)}
                  </b>
                  <p className="break-words text-xs text-slate-600">
                    {[c.fareNote || '区間の記入なし', c.venue]
                      .filter(Boolean)
                      .join('・')}
                  </p>
                </div>
                <b className="shrink-0">¥{c.fareYen!.toLocaleString()}</b>
                <SmallButton
                  onClick={() => void check(c, { fareChecked: true })}
                >
                  確認した
                </SmallButton>
                <SmallButton onClick={() => edit(c)}>直す</SmallButton>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="overflow-hidden rounded-[24px] bg-white shadow-card">
        <h2 className="px-4 pt-4 font-bold">{monthLabel(month)}の合計</h2>
        {people.length === 0 && (
          <p className="px-4 py-4 text-sm text-[var(--color-biz-muted)]">
            この月の記録はまだありません。
          </p>
        )}
        <ul className="mt-2 divide-y divide-slate-100">
          {people.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                aria-expanded={openId === p.id}
                onClick={() => setOpenId(openId === p.id ? null : p.id)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm"
              >
                <span className="min-w-0 flex-1">
                  <b className="block truncate">{name(p.id)}</b>
                  <span className="text-xs text-slate-500">
                    {[
                      p.cast?.realName,
                      p.cast?.staffType && STAFF_TYPE_LABELS[p.cast.staffType],
                    ]
                      .filter(Boolean)
                      .join('・')}
                  </span>
                </span>
                <span className="shrink-0 text-slate-600">
                  {p.cards.length}日
                </span>
                <span className="w-24 shrink-0 text-right">
                  <b className="block">
                    {minutesLabel(sumWorkMinutes(p.cards))}
                  </b>
                  {sumFare(p.cards) > 0 && (
                    <span className="text-xs text-slate-600">
                      交通費 ¥{sumFare(p.cards).toLocaleString()}
                    </span>
                  )}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition ${openId === p.id ? 'rotate-180' : ''}`}
                />
              </button>
              {openId === p.id && (
                <ul className="divide-y divide-slate-200 bg-slate-50 px-4">
                  {p.cards.map((c) => {
                    const work = workMinutes(c)
                    const rest = breakMinutes(c)
                    return (
                      <li
                        key={c.id}
                        className="flex items-center gap-3 py-2.5 text-sm"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-bold">
                            {dateLabel(c.date)}
                            <span className="ml-2 inline-block">
                              {jstTime(c.inAt)}〜{c.outAt && jstTime(c.outAt)}
                            </span>
                          </p>
                          <p className="text-xs text-slate-600">
                            {[
                              rest ? `休憩 ${minutesLabel(rest)}` : '休憩なし',
                              c.venue,
                              c.fareYen
                                ? `交通費 ¥${c.fareYen.toLocaleString()}${c.fareChecked ? '' : '（確認待ち）'}`
                                : '',
                              c.editedAt ? '運営が修正' : '',
                            ]
                              .filter(Boolean)
                              .join('・')}
                          </p>
                          {c.photoPath && <Arrival card={c} />}
                        </div>
                        {work === null ? (
                          <StatusPill status={timeCardStatus(c, now)} />
                        ) : (
                          <span className="shrink-0">{minutesLabel(work)}</span>
                        )}
                        <SmallButton onClick={() => edit(c)}>直す</SmallButton>
                      </li>
                    )
                  })}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </section>

      <AdminVenues onDone={setMessage} />

      {editing && (
        <TimeCardForm
          initial={editing.input}
          card={editing.card}
          today={today}
          onClose={() => setEditing(null)}
          onDone={(text) => {
            setEditing(null)
            setMessage(text)
          }}
        />
      )}
    </div>
  )
}

function StatusPill({ status }: { status: TimeCardStatus }) {
  return (
    <span
      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${STATUS_CLASS[status]}`}
    >
      {TIMECARD_STATUS_LABELS[status]}
    </span>
  )
}

/** 到着の写真と、出勤を押した場所 */
function Arrival({ card }: { card: TimeCard }) {
  const { state } = useAppStore()
  const place = checkPlace(card.loc, card.venue, state.venues)
  return (
    <div className="mt-1.5 flex flex-wrap items-end gap-3">
      {card.photoPath && (
        <div className="report-photos-large">
          <ReportPhotoList paths={[card.photoPath]} label="到着の写真" />
        </div>
      )}
      <div className="min-w-44 flex-1 text-xs">
        <p
          className={`mb-1.5 font-bold ${
            place.kind === 'ok'
              ? 'text-emerald-700'
              : place.kind === 'unset'
                ? 'text-slate-600'
                : 'text-rose-700'
          }`}
        >
          {placeLabel(place)}
          {card.locChecked && place.kind !== 'ok' && '（確認済み）'}
        </p>
        {card.loc && <PlaceMap loc={card.loc} label="出勤した場所" />}
      </div>
    </div>
  )
}

function SmallButton({
  onClick,
  children,
}: {
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 rounded-full bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"
    >
      {children}
    </button>
  )
}

function TimeCardForm({
  initial,
  card,
  today,
  onClose,
  onDone,
}: {
  initial: TimeCardInput
  /** 直すとき。足すときは空 */
  card?: TimeCard
  today: string
  onClose: () => void
  onDone: (message: string) => void
}) {
  const { state, saveTimeCard, deleteTimeCard } = useAppStore()
  const [input, setInput] = useState(initial)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const set = (patch: Partial<TimeCardInput>) =>
    setInput((i) => ({ ...i, ...patch }))
  const setBreak = (index: number, patch: { start?: string; end?: string }) =>
    set({
      breaks: input.breaks.map((b, i) =>
        i === index ? { ...b, ...patch } : b,
      ),
    })

  async function run(action: () => Promise<{ ok: boolean; message: string }>) {
    setBusy(true)
    const result = await action()
    setBusy(false)
    if (result.ok) onDone(result.message)
    else setError(result.message)
  }

  function save() {
    if (!input.castId) return setError('だれの記録か選んでください')
    if (input.date > today) return setError('先の日付は入れられません')
    if (
      !card &&
      state.timecards.some((c) => c.id === timeCardId(input.castId, input.date))
    )
      return setError(
        'この日の記録はもうあります。一覧の「直す」から直してください',
      )
    const built = buildTimeCard(input, card)
    if ('error' in built) return setError(built.error)
    void run(() => saveTimeCard(built.card))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={card ? '勤怠を直す' : '勤怠を足す'}
        className="max-h-full w-full max-w-md overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl"
      >
        <h3 className="font-display text-lg font-bold">
          {card
            ? `${dateLabel(card.date)} ${state.casts.find((c) => c.id === card.castId)?.avatarName ?? ''}`
            : '記録を足す'}
        </h3>
        {card?.fixRequest && (
          <p className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-800">
            本人から：{card.fixRequest}
          </p>
        )}
        <div className="mt-3 grid grid-cols-2 gap-3 text-xs font-bold text-slate-600">
          {!card && (
            <>
              <label>
                だれ
                <select
                  className="field mt-1"
                  value={input.castId}
                  onChange={(e) => set({ castId: e.target.value })}
                >
                  <option value="">選んでください</option>
                  {state.casts
                    .filter((c) => c.utageStatus === 'active')
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.avatarName}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                日付
                <input
                  type="date"
                  className="field mt-1"
                  max={today}
                  value={input.date}
                  onChange={(e) => set({ date: e.target.value })}
                />
              </label>
            </>
          )}
          <TimeInput
            label="出勤"
            value={input.in}
            onChange={(v) => set({ in: v })}
          />
          <TimeInput
            label="退勤"
            value={input.out}
            onChange={(v) => set({ out: v })}
          />
          {input.breaks.map((b, i) => (
            <div key={i} className="col-span-2 grid grid-cols-2 gap-3">
              <TimeInput
                label={`休憩${i + 1} 始まり`}
                value={b.start}
                onChange={(start) => setBreak(i, { start })}
              />
              <TimeInput
                label={`休憩${i + 1} 終わり`}
                value={b.end}
                onChange={(end) => setBreak(i, { end })}
              />
            </div>
          ))}
          {input.breaks.length < MAX_BREAKS && (
            <button
              type="button"
              className="col-span-2 justify-self-start py-1 underline"
              onClick={() =>
                set({ breaks: [...input.breaks, { start: '', end: '' }] })
              }
            >
              休憩を足す
            </button>
          )}
          <label className="col-span-2">
            現場
            <input
              className="field mt-1"
              list="venue-names"
              maxLength={100}
              value={input.venue}
              onChange={(e) => set({ venue: e.target.value })}
            />
            <datalist id="venue-names">
              {state.venues.map((v) => (
                <option key={v.id} value={v.name} />
              ))}
            </datalist>
          </label>
          <label>
            交通費（円）
            <NumberField
              className="field mt-1"
              value={input.fareYen}
              onChange={(fareYen) => set({ fareYen })}
            />
          </label>
          <label>
            区間
            <input
              className="field mt-1"
              maxLength={100}
              value={input.fareNote}
              onChange={(e) => set({ fareNote: e.target.value })}
            />
          </label>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          休憩を消すときは、始まりと終わりを両方空にしてください。
        </p>
        {error && (
          <p role="alert" className="mt-3 text-sm font-bold text-rose-700">
            {error}
          </p>
        )}
        <div className="mt-4 flex items-center justify-end gap-2">
          {card && (
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                deleting
                  ? void run(() => deleteTimeCard(card.id))
                  : setDeleting(true)
              }
              className="mr-auto py-2 text-sm font-bold text-rose-700 underline"
            >
              {deleting ? '本当に消す（戻せません）' : 'この記録を消す'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-2 text-sm font-semibold text-slate-600"
          >
            やめる
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={save}
            className="btn-biz-primary disabled:opacity-60"
          >
            保存する
          </button>
        </div>
      </div>
    </div>
  )
}

function TimeInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <label>
      {label}
      <input
        type="time"
        className="field mt-1"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}
