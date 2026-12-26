import { useRef, useState } from 'react'
import { Camera, ChevronLeft, ChevronRight } from 'lucide-react'
import { NumberField } from '../../components/NumberField'
import { PlaceMap } from '../../components/PlaceMap'
import { PhotoThumb, ReportPhotoList } from '../../components/ReportPhotos'
import { PageTitle, useToast } from '../../components/WaParts'
import { ATTENDANCE_COINS, ATTENDANCE_PTS, todayKey } from '../../lib/bonuses'
import {
  checkPlace,
  distanceLabel,
  getCurrentPlace,
  placeLabel,
} from '../../lib/places'
import { prepareReportPhoto, type ReportPhoto } from '../../lib/reportPhotos'
import {
  breakMinutes,
  currentTimeCard,
  dateLabel,
  FARE_ERROR,
  jstDate,
  jstTime,
  MAX_BREAKS,
  MAX_FARE_YEN,
  minutesLabel,
  monthLabel,
  shiftMonth,
  sumFare,
  sumWorkMinutes,
  TIMECARD_STATUS_LABELS,
  timeCardStatus,
  workMinutes,
  type PunchKind,
} from '../../lib/timecards'
import { useNow } from '../../lib/useNow'
import { useAppStore } from '../../store/AppStore'
import type { GeoPoint, TimeCard } from '../../types'

/** 今日の出勤（勤怠） */
export function CastAttendance() {
  const { state, currentCast, punch } = useAppStore()
  const now = useNow()
  const today = jstDate(now)
  const card = currentTimeCard(state.timecards, currentCast.id, now)
  const status = card && timeCardStatus(card, now)
  const [busy, setBusy] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [toastView, toast] = useToast()

  async function onPunch(kind: PunchKind) {
    setBusy(true)
    const result = await punch(kind)
    setBusy(false)
    setLeaving(false)
    toast(result.message)
  }

  return (
    <div className="wa-attend space-y-4 pb-4">
      <PageTitle
        title="今日の出勤"
        lead="出勤・休憩・退勤のときに押してください"
      />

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

          {!card && <ClockIn toast={toast} />}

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
          {card && currentCast.staffType === 'direct' && (
            <FareForm key={card.id} card={card} toast={toast} />
          )}
        </div>
      </section>

      <History currentId={card?.id} today={today} now={now} toast={toast} />
      {toastView}
    </div>
  )
}

/** 出勤前：現場を選び、到着の写真を撮って、場所を確かめてから出勤する */
function ClockIn({ toast }: { toast: (message: string) => void }) {
  const { state, currentCast, punch } = useAppStore()
  const { venues } = state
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
  /** 一覧にない現場を手で入れる */
  const [typing, setTyping] = useState(false)
  const [photo, setPhoto] = useState<ReportPhoto | null>(null)
  const [step, setStep] = useState<'' | 'photo' | 'place' | 'save'>('')
  const [error, setError] = useState('')
  /** 場所が取れない・離れているとき、そのまま出勤するか聞く */
  const [asking, setAsking] = useState<{ loc: GeoPoint | null } | null>(null)
  const camera = useRef<HTMLInputElement>(null)
  const listed = venues.some((v) => v.name === venue)
  const byHand = venues.length === 0 || typing || (venue !== '' && !listed)

  async function onPhoto(file: File | undefined) {
    if (!file) return
    setStep('photo')
    setError('')
    try {
      setPhoto(await prepareReportPhoto(file))
    } catch {
      setError('写真を読み込めませんでした。もう一度撮ってください')
    }
    setStep('')
  }

  async function save(loc: GeoPoint | null) {
    if (!photo) return
    setAsking(null)
    setStep('save')
    const result = await punch('in', { venue, photo, loc })
    setStep('')
    if (result.ok) toast(result.message)
    else setError(result.message)
  }

  async function start() {
    if (!venue.trim()) return setError('現場を選んでください')
    if (!photo) return setError('到着の写真を撮ってください')
    setError('')
    setStep('place')
    const loc = await getCurrentPlace()
    const place = checkPlace(loc, venue.trim(), venues)
    if (place.kind === 'none' || place.kind === 'far') {
      setStep('')
      return setAsking({ loc })
    }
    await save(loc)
  }

  if (asking) {
    const place = checkPlace(asking.loc, venue.trim(), venues)
    return (
      <div className="wa-estimate mt-4">
        <p className="font-bold">
          {place.kind === 'far'
            ? `「${venue}」から${distanceLabel(place.meters)}離れています。`
            : '今いる場所がわかりませんでした。'}
        </p>
        <p className="mt-1 text-xs">
          {place.kind === 'far'
            ? '現場に着いてから押してください。現場の選び間違いなら、もどって選び直してください。'
            : 'スマホの設定で、このページの位置情報を「許可」にしてから、もう一度押してください。'}
        </p>
        <button
          type="button"
          className="btn-cast-primary mt-3 min-h-12 w-full"
          onClick={() => setAsking(null)}
        >
          もどる
        </button>
        <button
          type="button"
          className="mt-2 w-full py-2 text-xs font-bold underline"
          onClick={() => void save(asking.loc)}
        >
          このまま出勤する（運営に知らせます）
        </button>
      </div>
    )
  }

  return (
    <>
      <label className="mt-4 block text-xs font-bold text-[var(--wa-sub)]">
        現場
        {venues.length > 0 && (
          <select
            className="field mt-1"
            value={byHand ? 'other' : venue}
            onChange={(e) => {
              setTyping(e.target.value === 'other')
              setVenue(e.target.value === 'other' ? '' : e.target.value)
            }}
          >
            <option value="">選んでください</option>
            {venues.map((v) => (
              <option key={v.id}>{v.name}</option>
            ))}
            <option value="other">一覧にない現場</option>
          </select>
        )}
      </label>
      {byHand && (
        <input
          className="field mt-1"
          aria-label="現場の名前"
          value={venue}
          maxLength={100}
          placeholder="例：〇〇モール 1階"
          onChange={(e) => {
            setTyping(true)
            setVenue(e.target.value)
          }}
        />
      )}

      <input
        ref={camera}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          void onPhoto(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <div className="report-photos mt-3 flex items-center gap-3">
        {photo && <PhotoThumb url={photo.url} label="到着の写真" />}
        <button
          type="button"
          disabled={step !== ''}
          className="report-photos-add"
          onClick={() => camera.current?.click()}
        >
          <Camera className="h-5 w-5 shrink-0" />
          {step === 'photo'
            ? '読み込んでいます…'
            : photo
              ? '撮り直す'
              : '到着の写真を撮る'}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm font-bold text-[var(--wa-red)]">
          {error}
        </p>
      )}
      <button
        type="button"
        disabled={step !== ''}
        onClick={() => void start()}
        className="btn-cast-primary mt-3 min-h-14 w-full !text-lg disabled:opacity-60"
      >
        {step === 'place'
          ? 'GPSで場所を確かめています…'
          : step === 'save'
            ? '記録しています…'
            : '出勤する'}
      </button>
      <p className="mt-3 text-xs text-[var(--wa-sub)]">
        {currentCast.lastAttendanceDate !== todayKey() &&
          `出勤すると${ATTENDANCE_COINS}コインと${ATTENDANCE_PTS}実績Ptがもらえます。`}
        出勤を押すとGPSが動き、その場所を1回だけ記録します。見られるのは本人と運営だけです。
      </p>
    </>
  )
}

/** 交通費。運営が確認するまでは直せる */
function FareForm({
  card,
  toast,
  onSaved,
}: {
  card: TimeCard
  toast: (message: string) => void
  onSaved?: () => void
}) {
  const { patchTimeCard } = useAppStore()
  const [yen, setYen] = useState(card.fareYen ?? 0)
  const [note, setNote] = useState(card.fareNote)
  const [busy, setBusy] = useState(false)
  if (card.fareChecked)
    return (
      <p className="mt-3 text-sm font-bold">
        交通費 ¥{(card.fareYen ?? 0).toLocaleString()}（確認済み）
      </p>
    )

  async function save() {
    if (!Number.isInteger(yen) || yen < 0 || yen > MAX_FARE_YEN)
      return toast(FARE_ERROR)
    setBusy(true)
    const result = await patchTimeCard(
      card.id,
      { fareYen: yen, fareNote: note.trim() },
      '交通費を保存しました',
    )
    setBusy(false)
    toast(result.message)
    if (result.ok) onSaved?.()
  }

  return (
    <div className="mt-3 text-xs font-bold text-[var(--wa-sub)]">
      <div className="grid grid-cols-[2fr_3fr] gap-2">
        <label>
          交通費（円・往復）
          <NumberField value={yen} onChange={setYen} className="field mt-1" />
        </label>
        <label>
          区間
          <input
            className="field mt-1"
            value={note}
            maxLength={100}
            placeholder="例：博多〜小倉 JR"
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={() => void save()}
        className="btn-cast-pearl mt-2 min-h-11 w-full text-sm font-bold disabled:opacity-60"
      >
        {card.fareYen === null
          ? '交通費を保存'
          : '交通費を直す（運営の確認待ち）'}
      </button>
    </div>
  )
}

function Punches({ card }: { card: TimeCard }) {
  const { state } = useAppStore()
  const work = workMinutes(card)
  const place = checkPlace(card.loc, card.venue, state.venues)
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
    ...(card.photoPath
      ? [
          [
            '場所',
            place.kind === 'unset' ? '記録しました' : placeLabel(place),
          ] as [string, string],
        ]
      : []),
  ]
  return (
    <>
      <dl className="mt-4 border-t border-[#e2cf9f]">
        {rows.map(([label, value], i) => (
          <div key={i} className="wa-row !px-1">
            <dt>{label}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>
      {card.photoPath && (
        <ReportPhotoList paths={[card.photoPath]} label="到着の写真" />
      )}
      {card.loc && (
        <div className="mt-3">
          <PlaceMap loc={card.loc} label="出勤した場所" />
        </div>
      )}
    </>
  )
}

function History({
  currentId,
  today,
  now,
  toast,
}: {
  /** 左の欄に出している記録。交通費はそちらで入れる */
  currentId?: string
  today: string
  now: number
  toast: (message: string) => void
}) {
  const { state, currentCast, patchTimeCard } = useAppStore()
  const [month, setMonth] = useState(today.slice(0, 7))
  const [fixing, setFixing] = useState<string | null>(null)
  const [fareId, setFareId] = useState<string | null>(null)
  const direct = currentCast.staffType === 'direct'
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const cards = state.timecards.filter(
    (c) => c.castId === currentCast.id && c.date.startsWith(month),
  )

  async function send(id: string) {
    if (!text.trim()) return toast('直してほしい内容を入れてください')
    setBusy(true)
    const result = await patchTimeCard(
      id,
      { fixRequest: text.trim() },
      '運営に送りました',
    )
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
      <p className="flex flex-wrap justify-between gap-x-3 border-b border-[#e2cf9f] px-4 py-3 text-sm font-bold">
        <span>出勤 {cards.length}日</span>
        <span>勤務時間 {minutesLabel(sumWorkMinutes(cards))}</span>
        {direct && <span>交通費 ¥{sumFare(cards).toLocaleString()}</span>}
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
                    card.fareYen
                      ? `交通費 ¥${card.fareYen.toLocaleString()}${card.fareChecked ? '' : '（確認待ち）'}`
                      : '',
                    card.editedAt ? '運営が修正' : '',
                  ]
                    .filter(Boolean)
                    .join('・')}
                </span>
                <span className="flex shrink-0 flex-wrap justify-end gap-x-3">
                  {direct &&
                    card.id !== currentId &&
                    !card.fareChecked &&
                    fareId !== card.id && (
                      <button
                        type="button"
                        className="py-1 font-bold underline"
                        onClick={() => setFareId(card.id)}
                      >
                        {card.fareYen === null
                          ? '交通費を入れる'
                          : '交通費を直す'}
                      </button>
                    )}
                  {fixing !== card.id && (
                    <button
                      type="button"
                      className="py-1 font-bold underline"
                      onClick={() => {
                        setFixing(card.id)
                        setText(card.fixRequest)
                      }}
                    >
                      {card.fixRequest ? '修正を依頼中' : '修正を頼む'}
                    </button>
                  )}
                </span>
              </div>
              {fareId === card.id && (
                <FareForm
                  card={card}
                  toast={toast}
                  onSaved={() => setFareId(null)}
                />
              )}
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
