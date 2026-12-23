import { useEffect } from 'react'
import { ChatPanel } from '../../components/ChatPanel'
import { useAppStore } from '../../store/AppStore'

export function AdminChat() {
  const { state, setActiveChatCastId } = useAppStore()
  const active =
    state.activeChatCastId ?? state.casts[0]?.id ?? null

  // 開いた時点で相手が決まっていなければ、表示している人の会話を読み込む
  useEffect(() => {
    if (active && !state.activeChatCastId) setActiveChatCastId(active)
  }, [active, state.activeChatCastId, setActiveChatCastId])

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-biz-muted)]">
          Chat
        </p>
        <h1 className="font-display text-2xl font-black text-[var(--color-biz-primary)]">
          キャストチャット
        </h1>
        <p className="text-sm text-[var(--color-biz-muted)]">
          Firestore リアルタイムでキャストと直接やり取り（LINE不要）
        </p>
      </div>

      <label className="block max-w-sm text-xs font-bold text-slate-600">
        相手キャスト
        <select
          className="field mt-1"
          value={active ?? ''}
          onChange={(e) => setActiveChatCastId(e.target.value || null)}
        >
          <option value="">選択してください</option>
          {state.casts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.avatarName}（{c.realName || c.email}）
            </option>
          ))}
        </select>
      </label>

      {active ? (
        <ChatPanel
          title={`${state.casts.find((c) => c.id === active)?.avatarName ?? 'キャスト'} とのチャット`}
          subtitle={`thread: chats/${active}/messages`}
        />
      ) : (
        <p className="rounded-2xl bg-white p-6 text-sm text-slate-500 shadow-card">
          左（または上）からキャストを選ぶとスレッドが開きます。
        </p>
      )}
    </div>
  )
}
