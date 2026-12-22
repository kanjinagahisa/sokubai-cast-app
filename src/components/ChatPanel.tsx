import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Send } from 'lucide-react'
import { useAppStore } from '../store/AppStore'

export function ChatPanel({
  title = '運営チャット',
  subtitle = 'キャスト ↔ ProNoah 運営',
}: {
  title?: string
  subtitle?: string
}) {
  const { state, sendChat } = useAppStore()
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [state.chatMessages.length])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!draft.trim() || busy) return
    setBusy(true)
    setError(null)
    const result = await sendChat(draft)
    setBusy(false)
    if (!result.ok) {
      setError(result.message)
      return
    }
    setDraft('')
  }

  return (
    <div className="chat-panel flex h-[min(70vh,520px)] flex-col overflow-hidden rounded-[24px] bg-white shadow-card">
      <div className="chat-head border-b border-slate-100 bg-gradient-to-r from-[#1e4fd6] to-[#3b82f6] px-4 py-3 text-white">
        <p className="text-[10px] font-bold tracking-[0.16em] text-white/80">
          LIVE CHAT
        </p>
        <h2 className="font-display text-lg font-black">{title}</h2>
        <p className="text-xs text-white/85">{subtitle}</p>
      </div>

      <div className="chat-body flex-1 space-y-2 overflow-y-auto bg-[#f4f7fc] px-3 py-3">
        {state.chatMessages.length === 0 && (
          <p className="rounded-2xl bg-white/80 px-3 py-4 text-center text-xs text-slate-500">
            まだメッセージがありません。気軽に送ってみましょう。
          </p>
        )}
        {state.chatMessages.map((msg) => {
          const mine =
            msg.senderId === state.authUser?.uid ||
            msg.senderId === state.currentCastId ||
            (state.role === 'admin' && msg.senderRole === 'admin')
          return (
            <div
              key={msg.id}
              className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm shadow-sm ${
                  mine
                    ? 'chat-mine rounded-br-md bg-[#1e4fd6] text-white'
                    : 'rounded-bl-md bg-white text-slate-800'
                }`}
              >
                <p
                  className={`text-[10px] font-bold ${
                    mine ? 'text-white/75' : 'text-slate-450 text-slate-500'
                  }`}
                >
                  {msg.senderName}
                </p>
                <p className="whitespace-pre-wrap leading-relaxed">{msg.body}</p>
                <p
                  className={`mt-1 text-[10px] ${
                    mine ? 'text-white/60' : 'text-slate-400'
                  }`}
                >
                  {formatTime(msg.createdAt)}
                </p>
              </div>
            </div>
          )
        })}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={onSubmit}
        className="flex items-end gap-2 border-t border-slate-100 bg-white p-3"
      >
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={2}
          maxLength={2000}
          placeholder="メッセージを入力…"
          className="field min-h-[44px] flex-1 resize-none !py-2 text-sm"
        />
        <button
          type="submit"
          disabled={busy || !draft.trim()}
          className="btn-cast-primary inline-flex h-11 w-11 shrink-0 items-center justify-center !rounded-full !p-0 disabled:opacity-50"
          aria-label="送信"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
      {error && (
        <p className="bg-rose-50 px-3 py-1.5 text-xs text-rose-700">{error}</p>
      )}
    </div>
  )
}

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleString('ja-JP', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}
