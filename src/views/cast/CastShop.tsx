import { useMemo, useState } from 'react'
import { Sparkles, X } from 'lucide-react'
import { MobageAvatar, PartPreviewThumb } from '../../components/MobageAvatar'
import {
  getMobageItem,
  MOBAGE_ITEMS,
  rarityBadgeClass,
} from '../../data/mobageCatalog'
import { MOBAGE_SLOT_LABELS } from '../../types/avatar'
import {
  GACHA_COST_1,
  GACHA_COST_3,
} from '../../lib/bonuses'
import { useAppStore } from '../../store/AppStore'
import type { MobageItem, PartRarity } from '../../types/avatar'

type ShopTab = 'おすすめ' | '実績Pt限定' | 'コインショップ' | 'ガチャ'

function rarityFrame(r: PartRarity) {
  if (r === 'SSR') return 'rarity-frame-SSR'
  if (r === 'SR') return 'rarity-frame-SR'
  if (r === 'R') return 'rarity-frame-R'
  return 'rarity-frame-N'
}

export function CastShop() {
  const {
    currentCast,
    purchasePart,
    runGacha,
    clearGacha,
    state,
  } = useAppStore()
  const [tab, setTab] = useState<ShopTab>('おすすめ')
  const [revealing, setRevealing] = useState(false)

  const featured = useMemo(() => {
    return MOBAGE_ITEMS.filter(
      (p) =>
        (p.rarity === 'SR' || p.rarity === 'SSR') &&
        !p.id.endsWith('_none') &&
        p.id !== 'fx_none' &&
        !currentCast.unlockedPartIds.includes(p.id),
    ).slice(0, 8)
  }, [currentCast.unlockedPartIds])

  const ptExclusive = useMemo(
    () =>
      MOBAGE_ITEMS.filter(
        (p) =>
          (p.rarity === 'SR' || p.rarity === 'SSR') &&
          (p.priceAchievementPt ?? 0) > 0,
      ),
    [],
  )

  const coinShop = useMemo(
    () =>
      MOBAGE_ITEMS.filter(
        (p) =>
          (p.rarity === 'N' || p.rarity === 'R') &&
          (p.priceCoins ?? 0) > 0 &&
          !p.id.endsWith('_none'),
      ),
    [],
  )

  function buy(part: MobageItem) {
    const currency =
      tab === 'コインショップ' || (part.priceCoins && !part.priceAchievementPt)
        ? 'coin'
        : part.priceAchievementPt
          ? 'achievement_pt'
          : 'coin'
    const result = purchasePart(currentCast.id, part.id, currency)
    window.alert(result.message)
  }

  function pull(n: 1 | 3) {
    const r = runGacha(currentCast.id, n)
    if (!r.ok) {
      window.alert(r.message)
      return
    }
    setRevealing(true)
    window.setTimeout(() => setRevealing(false), 900)
  }

  const list =
    tab === 'おすすめ'
      ? featured
      : tab === '実績Pt限定'
        ? ptExclusive
        : tab === 'コインショップ'
          ? coinShop
          : []

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-[0.18em] text-[var(--color-cast-muted)]">
            LUXURY SHOP
          </p>
          <h1 className="font-display text-2xl font-black whitespace-nowrap">ショップ</h1>
          <p className="text-xs text-[var(--color-cast-muted)]">
            コイン＆実績PtでMobageコーデを充実
          </p>
        </div>
      </div>

      <div className="growth-ribbon w-fit max-w-full">
        <Sparkles className="h-3 w-3 shrink-0" />
        <span className="truncate">ビギナー装備 → 実績Ptで豪華SSR衣装へランクアップ!</span>
      </div>

      <div className="flex justify-center">
        <div className="jewel-trading-frame">
          <div className="overflow-hidden rounded-[25px]">
            <MobageAvatar equipped={currentCast.equipped} size={160} />
          </div>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {(
          ['おすすめ', '実績Pt限定', 'コインショップ', 'ガチャ'] as ShopTab[]
        ).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={tab === t ? 'jewel-tab-active' : 'jewel-tab'}
          >
            {t === '実績Pt限定'
              ? '実績Pt限定（SR/SSR）'
              : t === 'ガチャ'
                ? '実績Ptガチャ'
                : t}
          </button>
        ))}
      </div>

      {tab === 'ガチャ' ? (
        <section className="gacha-banner relative p-5 text-white shadow-elevated">
          <div className="relative z-[1] flex items-start gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 text-amber-300" />
            <div>
              <h2 className="font-display text-xl font-black">実績Ptガチャ</h2>
              <p className="mt-1 text-sm text-white/75">
                SR/SSR中心の豪華プール。1回 {GACHA_COST_1}Pt / 3連 {GACHA_COST_3}Pt
              </p>
            </div>
          </div>
          <div className="relative z-[1] mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => pull(1)}
              className="flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-[16px] border border-[#e8c06a] bg-gradient-to-b from-white to-[#fff6e8] px-3 py-3 text-[#1E2438] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_0_#c9a05a,0_6px_14px_rgba(0,0,0,0.18)] active:translate-y-[2px]"
            >
              <span className="whitespace-nowrap text-sm font-extrabold text-[#1E2438]">
                1回ガチャ
              </span>
              <span className="whitespace-nowrap rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900 ring-1 ring-amber-300/80">
                {GACHA_COST_1} 実績Pt
              </span>
            </button>
            <button
              type="button"
              onClick={() => pull(3)}
              className="btn-cast-gold flex min-h-[64px] flex-col items-center justify-center gap-1 !px-3 !py-3"
            >
              <span className="whitespace-nowrap text-sm font-extrabold text-[#4A3210]">
                3連ガチャ
              </span>
              <span className="whitespace-nowrap text-[10px] font-bold text-[#6B3F18]">
                {GACHA_COST_3} 実績Pt
              </span>
            </button>
          </div>
          <div className="relative z-[1] mt-5 flex justify-center">
            {revealing && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                <span className="mobage-gacha-burst text-4xl text-amber-200">✦</span>
                <span className="mobage-gacha-burst absolute text-3xl text-rose-200" style={{ animationDelay: '0.1s' }}>✧</span>
                <span className="mobage-gacha-burst absolute text-2xl text-white" style={{ animationDelay: '0.2s' }}>★</span>
              </div>
            )}
            <MobageAvatar equipped={currentCast.equipped} size={180} />
          </div>
        </section>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {list.map((part) => {
            const owned = currentCast.unlockedPartIds.includes(part.id)
            return (
              <article
                key={part.id}
                className={`overflow-hidden rounded-[22px] p-3 ${rarityFrame(part.rarity)}`}
              >
                <div className="flex gap-3">
                  <div className="h-[72px] w-[72px] overflow-hidden rounded-xl bg-white/70">
                    <PartPreviewThumb part={part} size={72} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${rarityBadgeClass(part.rarity)}`}
                      >
                        {part.rarity}
                      </span>
                      <span className="text-[10px] font-bold text-[var(--color-cast-muted)]">
                        {MOBAGE_SLOT_LABELS[part.slot]}
                      </span>
                    </div>
                    <h3 className="mt-1 truncate font-display text-sm font-black">
                      {part.name}
                    </h3>
                    <p className="mt-1 font-numeric text-xs font-bold text-[var(--color-cast-text)]">
                      {part.priceAchievementPt
                        ? `${part.priceAchievementPt.toLocaleString()} 実績Pt`
                        : `${(part.priceCoins ?? 0).toLocaleString()} コイン`}
                    </p>
                    <button
                      type="button"
                      disabled={owned}
                      onClick={() => buy(part)}
                      className={`mt-2 ${
                        owned
                          ? 'btn-cast-pearl opacity-70'
                          : 'btn-cast-primary !px-3 !py-1.5 !text-[11px]'
                      }`}
                    >
                      {owned ? '所持済み' : '購入して装備'}
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {state.lastGacha && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 16 }).map((_, i) => (
              <span
                key={i}
                className="mobage-gacha-burst absolute text-amber-200"
                style={{
                  left: `${8 + ((i * 17) % 84)}%`,
                  top: `${10 + ((i * 23) % 70)}%`,
                  animationDelay: `${i * 0.05}s`,
                  fontSize: `${14 + (i % 4) * 6}px`,
                }}
              >
                ✦
              </span>
            ))}
          </div>
          <div className="jewel-card relative w-full max-w-sm rounded-[28px] p-5 shadow-elevated">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-black">ガチャ結果</h3>
              <button type="button" onClick={clearGacha} aria-label="閉じる">
                <X className="h-5 w-5 text-[var(--color-cast-muted)]" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {state.lastGacha.partIds.map((id) => {
                const part = getMobageItem(id)
                if (!part) return null
                return (
                  <div
                    key={id}
                    className={`rounded-[16px] p-2 text-center ${rarityFrame(part.rarity)}`}
                    style={{ animation: 'pop 0.45s ease' }}
                  >
                    <div className="mx-auto h-14 w-14 overflow-hidden rounded-lg">
                      <PartPreviewThumb part={part} size={56} />
                    </div>
                    <p
                      className={`mt-1 inline-block rounded-full px-1.5 text-[9px] font-extrabold ${rarityBadgeClass(part.rarity)}`}
                    >
                      {part.rarity}
                    </p>
                    <p className="line-clamp-2 text-[10px] font-bold">{part.name}</p>
                  </div>
                )
              })}
            </div>
            <div className="mt-4 flex justify-center">
              <MobageAvatar equipped={currentCast.equipped} size={140} />
            </div>
            <button
              type="button"
              onClick={clearGacha}
              className="btn-cast-primary mt-4 w-full"
            >
              閉じる
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
