import { Coins, Medal } from 'lucide-react'
import { useAppStore } from '../store/AppStore'

export function CurrencyStrip({
  compact = false,
  onBlue = false,
}: {
  compact?: boolean
  onBlue?: boolean
}) {
  const { currentCast } = useAppStore()
  return (
    <div className={`flex shrink-0 items-center gap-1.5 ${compact ? '' : 'justify-end'}`}>
      <span
        className={`jewel-currency jewel-currency-coin ${
          onBlue ? '!border-white/50 !bg-gradient-to-b !from-white/95 !to-[#ffe9b8] shadow-sm' : ''
        }`}
      >
        <Coins className="h-3.5 w-3.5 shrink-0" />
        <span className="font-numeric whitespace-nowrap">
          {currentCast.coins.toLocaleString()}
          {!compact && <span className="ml-0.5 font-bold opacity-70">コイン</span>}
        </span>
      </span>
      <span
        className={`jewel-currency jewel-currency-pt ${
          onBlue ? '!border-white/50 !bg-gradient-to-b !from-white/95 !to-[#c8ebe4] shadow-sm' : ''
        }`}
      >
        <Medal className="h-3.5 w-3.5 shrink-0" />
        <span className="font-numeric whitespace-nowrap">
          {currentCast.points.toLocaleString()}
          {!compact && <span className="ml-0.5 font-bold opacity-70">実績Pt</span>}
        </span>
      </span>
    </div>
  )
}
