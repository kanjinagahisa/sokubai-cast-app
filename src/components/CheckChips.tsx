/** いくつでも選べるボタンの並び */
export function CheckChips({
  label,
  hideLabel = false,
  options,
  value,
  onChange,
}: {
  label: string
  /** 横に見出しがあるとき、読み上げだけに使う */
  hideLabel?: boolean
  options: readonly string[]
  value: readonly string[]
  onChange: (next: string[]) => void
}) {
  return (
    <fieldset>
      <legend
        className={
          hideLabel
            ? 'sr-only'
            : 'text-xs font-bold text-[var(--color-cast-muted)]'
        }
      >
        {label}
      </legend>
      <div className={`flex flex-wrap gap-2 ${hideLabel ? '' : 'mt-1.5'}`}>
        {options.map((option) => (
          <label
            key={option}
            className="check-chip cursor-pointer rounded-full border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 has-checked:border-[#1e4fd6] has-checked:bg-[#1e4fd6] has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-[#1e4fd6]/50"
          >
            <input
              type="checkbox"
              className="sr-only"
              checked={value.includes(option)}
              onChange={(e) =>
                onChange(
                  e.target.checked
                    ? [...value, option]
                    : value.filter((v) => v !== option),
                )
              }
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
