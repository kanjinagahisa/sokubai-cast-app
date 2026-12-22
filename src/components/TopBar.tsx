import { CurrencyStrip } from './CurrencyStrip'
import { SettingsGearButton, SettingsModal } from './SettingsModal'
import { useAppStore } from '../store/AppStore'

export function TopBar() {
  const { state } = useAppStore()
  const isBiz = state.role === 'admin'
  const isCast = state.role === 'cast'
  const hideForDeck = isBiz && state.clientPresentationMode

  if (hideForDeck) {
    return (
      <>
        <SettingsModal />
      </>
    )
  }

  return (
    <>
      <header
        className={`sticky top-0 z-40 ${
          isCast
            ? 'mobage-header'
            : isBiz
              ? 'border-b border-[var(--color-biz-border)] bg-white/90 backdrop-blur-md'
              : 'jewel-header backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
          <div className="min-w-0">
            <p
              className={`font-display text-lg font-black tracking-tight whitespace-nowrap sm:text-xl ${
                isCast
                  ? 'text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]'
                  : isBiz
                    ? 'text-[var(--color-biz-primary)]'
                    : 'bg-gradient-to-r from-[#d96c2b] via-[#e07890] to-[#c45c28] bg-clip-text text-transparent'
              }`}
            >
              ソクバイ！キャスト
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isCast && <CurrencyStrip compact onBlue />}
            <SettingsGearButton onBlue={isCast} />
          </div>
        </div>
      </header>
      <SettingsModal />
    </>
  )
}
