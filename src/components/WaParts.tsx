import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

/** 画面の見出し。ホームの大ボタンと同じ紺の額に題字を入れる */
export function PageTitle({
  title,
  lead,
  action,
}: {
  title: string
  lead?: string
  action?: ReactNode
}) {
  return (
    <header className="wa-title">
      <div className="min-w-0 flex-1">
        <h1>{title}</h1>
        {lead && <p>{lead}</p>}
      </div>
      {action}
    </header>
  )
}

/** 画面の下に数秒だけ出る知らせ。[表示用の要素, 表示する関数] を返す */
export function useToast(): [ReactNode, (message: string) => void] {
  const [message, setMessage] = useState<string | null>(null)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const show = useCallback((text: string) => {
    window.clearTimeout(timer.current)
    setMessage(text)
    timer.current = window.setTimeout(() => setMessage(null), 2800)
  }, [])
  return [
    message && (
      <div className="wa-toast" role="status">
        {message}
      </div>
    ),
    show,
  ]
}
