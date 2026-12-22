import { useState, type FormEvent } from 'react'
import { MessageCircle, Plus } from 'lucide-react'
import { useAppStore } from '../../store/AppStore'

export function CastCommunity() {
  const { state, createPost, addComment, toggleReaction } = useAppStore()
  const [composerOpen, setComposerOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({})

  const nameOf = (id: string) =>
    state.casts.find((c) => c.id === id)?.avatarName ?? '不明'

  function onCreate(e: FormEvent) {
    e.preventDefault()
    if (!title.trim() || !body.trim()) return
    createPost(title.trim(), body.trim())
    setTitle('')
    setBody('')
    setComposerOpen(false)
  }

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--color-cast-secondary)]">
            COMMUNITY
          </p>
          <h1 className="font-display text-2xl font-black text-[var(--color-cast-text)]">
            コミュニティ
          </h1>
          <p className="text-sm text-[var(--color-cast-muted)]">
            アバター名だけの掲示板。Tipsをシェアしよう
          </p>
        </div>
        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          className="inline-flex items-center gap-1 rounded-[14px] bg-[var(--color-cast-secondary)] px-3 py-2 text-xs font-bold text-white shadow-card"
        >
          <Plus className="h-4 w-4" />
          投稿
        </button>
      </div>

      <ul className="space-y-3">
        {state.posts.map((post) => (
          <li
            key={post.id}
            className="rounded-[24px] bg-white p-4 shadow-card"
          >
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-bold text-orange-600">
                {nameOf(post.authorId)}
              </span>
              <span>・</span>
              <time>{formatDate(post.createdAt)}</time>
            </div>
            <h2 className="mt-1 font-display text-base font-bold text-slate-900">
              {post.title}
            </h2>
            <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
              {post.body}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <ReactionButton
                label="👍 いいね"
                count={post.reactions.like.length}
                active={post.reactions.like.includes(state.currentCastId)}
                onClick={() => toggleReaction(post.id, 'like')}
              />
              <ReactionButton
                label="💡 参考になった"
                count={post.reactions.useful.length}
                active={post.reactions.useful.includes(state.currentCastId)}
                onClick={() => toggleReaction(post.id, 'useful')}
              />
              <ReactionButton
                label="🔥 すごい"
                count={post.reactions.wow.length}
                active={post.reactions.wow.includes(state.currentCastId)}
                onClick={() => toggleReaction(post.id, 'wow')}
              />
            </div>

            <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
              <p className="flex items-center gap-1 text-xs font-semibold text-slate-500">
                <MessageCircle className="h-3.5 w-3.5" />
                コメント {post.comments.length}
              </p>
              {post.comments.map((c) => (
                <div key={c.id} className="rounded-xl bg-slate-50 px-3 py-2">
                  <p className="text-[11px] font-bold text-teal-700">
                    {nameOf(c.authorId)}
                  </p>
                  <p className="text-sm text-slate-700">{c.body}</p>
                </div>
              ))}
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  const draft = commentDrafts[post.id]?.trim()
                  if (!draft) return
                  addComment(post.id, draft)
                  setCommentDrafts((d) => ({ ...d, [post.id]: '' }))
                }}
              >
                <input
                  value={commentDrafts[post.id] ?? ''}
                  onChange={(e) =>
                    setCommentDrafts((d) => ({
                      ...d,
                      [post.id]: e.target.value,
                    }))
                  }
                  placeholder="コメントを書く…"
                  className="field flex-1 !py-2"
                />
                <button
                  type="submit"
                  className="rounded-full bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
                >
                  送信
                </button>
              </form>
            </div>
          </li>
        ))}
      </ul>

      {composerOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 sm:items-center sm:p-4">
          <button
            type="button"
            className="absolute inset-0"
            aria-label="閉じる"
            onClick={() => setComposerOpen(false)}
          />
          <form
            onSubmit={onCreate}
            className="relative w-full max-w-md animate-[slideUp_0.28s_ease-out] space-y-3 rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
          >
            <h3 className="font-display text-lg font-bold">新規投稿</h3>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="タイトル"
              className="field"
            />
            <textarea
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={5}
              placeholder="現場のTipsや質問をどうぞ"
              className="field"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600"
              >
                キャンセル
              </button>
              <button
                type="submit"
                className="rounded-full bg-teal-600 px-4 py-2 text-sm font-bold text-white"
              >
                投稿する
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

function ReactionButton({
  label,
  count,
  active,
  onClick,
}: {
  label: string
  count: number
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
        active
          ? 'bg-orange-100 text-orange-800 ring-1 ring-orange-200'
          : 'bg-slate-100 text-slate-600'
      }`}
    >
      {label} {count}
    </button>
  )
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('ja-JP', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}
