import { useEffect, useMemo, useRef, useState } from 'react'
import { Crown, Dice5, RotateCcw, ShoppingBag, Sparkles } from 'lucide-react'
import { MobageAvatar, PartPreviewThumb } from '../../components/MobageAvatar'
import {
  DEMO_LOADOUTS,
  defaultLoadout,
  getMobageItem,
  itemsBySlot,
  rarityBadgeClass,
} from '../../data/mobageCatalog'
import { useAppStore } from '../../store/AppStore'
import type { EquippedLoadout, MobageSlot, PartRarity } from '../../types/avatar'
import {
  MOBAGE_SLOT_LABELS,
  MOBAGE_TAB_ORDER,
  RARITY_ORDER,
} from '../../types/avatar'

function rarityFrame(r: PartRarity) {
  if (r === 'SSR') return 'rarity-frame-SSR'
  if (r === 'SR') return 'rarity-frame-SR'
  if (r === 'R') return 'rarity-frame-R'
  return 'rarity-frame-N'
}

export function CastDressUp() {
  const {
    currentCast,
    tryOnPart,
    equipSaved,
    purchasePart,
    setCastTab,
    applyDemoLoadout,
    enableFullTryOnMode,
  } = useAppStore()
  const [slot, setSlot] = useState<MobageSlot>('character')
  const [rarity, setRarity] = useState<PartRarity | 'すべて'>('すべて')
  const [ownedOnly, setOwnedOnly] = useState(false)
  const [draft, setDraft] = useState<EquippedLoadout>(currentCast.equipped)
  const [flash, setFlash] = useState('')
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setDraft(currentCast.equipped)
  }, [currentCast.id, currentCast.equipped])

  const items = useMemo(() => {
    let list = itemsBySlot(slot)
    if (rarity !== 'すべて') list = list.filter((p) => p.rarity === rarity)
    if (ownedOnly) {
      list = list.filter((p) => currentCast.unlockedPartIds.includes(p.id))
    }
    return list
  }, [slot, rarity, ownedOnly, currentCast.unlockedPartIds])

  function onSelect(partId: string) {
    const part = getMobageItem(partId)
    if (!part) return
    const next = { ...draft, [part.slot]: partId }
    setDraft(next)
    tryOnPart(currentCast.id, partId)
  }

  function onSave() {
    equipSaved(currentCast.id, draft)
    setFlash('コーデを保存しました')
    window.setTimeout(() => setFlash(''), 1600)
  }

  function onReset() {
    const base = defaultLoadout()
    setDraft(base)
    equipSaved(currentCast.id, base)
    setFlash('初期コーデに戻しました')
    window.setTimeout(() => setFlash(''), 1600)
  }

  function onRandom() {
    const next = { ...draft }
    for (const s of MOBAGE_TAB_ORDER) {
      const owned = itemsBySlot(s).filter((p) =>
        currentCast.unlockedPartIds.includes(p.id),
      )
      if (owned.length === 0) continue
      next[s] = owned[Math.floor(Math.random() * owned.length)].id
    }
    setDraft(next)
    equipSaved(currentCast.id, next)
    setFlash('ランダムコーデ！')
    window.setTimeout(() => setFlash(''), 1600)
  }

  function onBuy(partId: string) {
    const part = getMobageItem(partId)
    if (!part) return
    const currency =
      part.priceAchievementPt && !part.priceCoins
        ? 'achievement_pt'
        : 'coin'
    const result = purchasePart(currentCast.id, partId, currency)
    setFlash(result.message)
    window.setTimeout(() => setFlash(''), 1800)
  }

  function onDemo(demoId: string) {
    applyDemoLoadout(currentCast.id, demoId)
    const demo = DEMO_LOADOUTS.find((d) => d.id === demoId)
    if (demo) setDraft(demo.loadout)
    setFlash(`${demo?.label ?? 'SSRコーデ'} を試着しました`)
    window.setTimeout(() => setFlash(''), 2000)
  }

  function onFullTryOn() {
    enableFullTryOnMode(currentCast.id)
    setFlash('全アイテム試着モード ON（デモ）')
    window.setTimeout(() => setFlash(''), 2000)
  }

  return (
    <div className="space-y-4 pb-4">
      <div className="min-w-0">
        <p className="text-[11px] font-bold tracking-[0.18em] text-[#5A6A88]">
          DRESS-UP STUDIO
        </p>
        <h1 className="font-display text-lg font-black whitespace-nowrap text-[#1B3E78] sm:text-xl">
          きせかえスタジオ
        </h1>
      </div>

      {/* Demo SSR try-on */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onDemo('demo-royal')}
          className="btn-cast-rose"
        >
          <Crown className="h-3.5 w-3.5" />
          豪華SSRコーデを試着
        </button>
        <button
          type="button"
          onClick={onFullTryOn}
          className="btn-cast-velvet"
        >
          <Sparkles className="h-3.5 w-3.5" />
          全アイテム試着モード（デモ）
        </button>
        {DEMO_LOADOUTS.slice(1).map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => onDemo(d.id)}
            className="btn-cast-pearl"
          >
            {d.label}
          </button>
        ))}
      </div>

      {/* Stage preview */}
      <section className="jewel-trading-frame">
        <div className="overflow-hidden rounded-[25px] bg-gradient-to-b from-[#2a3548] to-[#151d2e] p-4">
          <div className="flex flex-col items-center gap-3">
            <div ref={stageRef} className="relative">
              <MobageAvatar equipped={draft} size={260} />
            </div>
            {flash && (
              <p className="rounded-full border border-[#f0d9a8] bg-white/95 px-3 py-1 text-xs font-bold text-[#4A3A2A]">
                {flash}
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" onClick={onSave} className="btn-cast-primary px-4 py-2 text-xs">
                コーデ保存
              </button>
              <button
                type="button"
                onClick={onRandom}
                className="btn-cast-pearl !border-[#e8c9a8] !text-[#2A2334]"
              >
                <Dice5 className="h-3.5 w-3.5 text-[#c45c28]" />
                ランダム
              </button>
              <button
                type="button"
                onClick={onReset}
                className="btn-cast-pearl !border-[#e8c9a8] !text-[#2A2334]"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#c45c28]" />
                初期化
              </button>
              <button
                type="button"
                onClick={() => setCastTab('shop')}
                className="btn-cast-gold px-3 py-2 text-xs"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                ショップへ
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Slot tabs */}
      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {MOBAGE_TAB_ORDER.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSlot(s)}
            className={slot === s ? 'jewel-tab-active' : 'jewel-tab'}
          >
            {MOBAGE_SLOT_LABELS[s]}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {(['すべて', ...RARITY_ORDER] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRarity(r)}
            className={
              rarity === r
                ? 'jewel-tab-active !rounded-full !px-2.5 !py-1 !text-[10px]'
                : 'jewel-tab !rounded-full !px-2.5 !py-1 !text-[10px]'
            }
          >
            {r}
          </button>
        ))}
        <label className="ml-auto flex items-center gap-1.5 text-[11px] font-semibold text-[var(--color-cast-muted)]">
          <input
            type="checkbox"
            checked={ownedOnly}
            onChange={(e) => setOwnedOnly(e.target.checked)}
            className="rounded"
          />
          所持のみ
        </label>
      </div>

      {/* Item grid */}
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
        {items.map((part) => {
          const owned = currentCast.unlockedPartIds.includes(part.id)
          const selected = draft[part.slot] === part.id
          const canBuy =
            !owned &&
            ((part.priceCoins ?? 0) > 0 || (part.priceAchievementPt ?? 0) > 0)
          return (
            <button
              key={part.id}
              type="button"
              onClick={() => onSelect(part.id)}
              className={`relative overflow-hidden rounded-2xl p-2 text-left transition ${rarityFrame(part.rarity)} ${
                selected ? 'ring-2 ring-[var(--color-cast-primary)] ring-offset-1' : ''
              }`}
            >
              <div className="relative mb-1.5 aspect-square overflow-hidden rounded-xl bg-gradient-to-b from-[#f7f3ec] to-[#e8eef5]">
                <PartPreviewThumb part={part} size={96} className="!h-full !w-full" />
                <span
                  className={`absolute left-1 top-1 rounded-full px-1.5 py-0.5 text-[9px] font-black ${rarityBadgeClass(part.rarity)}`}
                >
                  {part.rarity}
                </span>
                {!owned && (
                  <span className="absolute bottom-1 right-1 rounded bg-black/55 px-1 py-0.5 text-[8px] font-bold text-white">
                    LOCK
                  </span>
                )}
              </div>
              <p className="truncate text-[11px] font-bold text-[#3A3228]">
                {part.name}
              </p>
              {canBuy && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onBuy(part.id)
                  }}
                  className="btn-cast-rose mt-1 w-full !py-1 !text-[10px]"
                >
                  {part.priceCoins
                    ? `${part.priceCoins}コイン`
                    : `${part.priceAchievementPt}実績Pt`}
                </button>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
