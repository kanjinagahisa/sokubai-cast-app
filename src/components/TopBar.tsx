import { Home } from 'lucide-react'
import { CurrencyStrip } from './CurrencyStrip'
import { SettingsGearButton, SettingsModal } from './SettingsModal'
import { SwitchViewButton } from './SwitchViewButton'
import { useAppStore } from '../store/AppStore'

export function TopBar() {
  const { state, setCastTab } = useAppStore()
  const isBiz = state.role === 'admin'
  const isCast = state.role === 'cast'
  const hideForDeck = isBiz && state.clientPresentationMode

  // ゲーム風ホームとミニゲームは画面全体を使うので、上のバーを出さない
  const fullScreen = state.castTab === 'home' || state.castTab === 'game'
  if (hideForDeck || (isCast && fullScreen)) {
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
          <div className="flex min-w-0 items-center gap-2.5">
            {isCast && (
              <button
                type="button"
                onClick={() => setCastTab('home')}
                className="game-home-button"
                aria-label="ホームへ戻る"
              >
                <Home className="h-5 w-5" />
              </button>
            )}
            {isCast && <SwitchViewButton />}
            <p
              className={`font-display text-lg font-black tracking-tight whitespace-nowrap sm:text-xl ${
                isCast
                  ? 'max-[430px]:hidden text-[#f6e3b4] drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]'
                  : isBiz
                    ? 'text-[var(--color-biz-primary)]'
                    : 'bg-gradient-to-r from-[#d96c2b] via-[#e07890] to-[#c45c28] bg-clip-text text-transparent'
              }`}
            >
              ソクバイ！キャスト
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isBiz && <SwitchViewButton />}
            {isCast && <CurrencyStrip compact onBlue />}
            <SettingsGearButton onBlue={isCast} />
          </div>
        </div>
      </header>
      <SettingsModal />
    </>
  )
}
