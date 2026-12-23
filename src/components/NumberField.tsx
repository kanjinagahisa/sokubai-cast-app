import { useState } from 'react'

/** 数字の入力欄。押すと最初の0が消え、「01」のような頭の0も付かない。空のまま離れると min に戻る */
export function NumberField({
  value,
  onChange,
  min = 0,
  step = 1,
  className,
}: {
  value: number
  onChange: (value: number) => void
  min?: number
  step?: number
  className?: string
}) {
  /** 入力中の文字。入力していないときは null にして value を出す */
  const [draft, setDraft] = useState<string | null>(null)

  return (
    <input
      type="number"
      inputMode={Number.isInteger(step) ? 'numeric' : 'decimal'}
      min={min}
      step={step}
      placeholder={String(min)}
      value={draft ?? String(value)}
      onFocus={() => setDraft(value === 0 ? '' : String(value))}
      onChange={(e) => {
        const text = e.target.value.replace(/^0+(?=\d)/, '')
        setDraft(text)
        if (text !== '') onChange(Number(text))
      }}
      onKeyDown={(e) => {
        // 空のまま Enter で送信したとき、消す前の数字が送られないようにする
        if (e.key === 'Enter' && draft === '') onChange(min)
      }}
      onBlur={() => {
        if (draft === '') onChange(min)
        setDraft(null)
      }}
      className={className}
    />
  )
}
