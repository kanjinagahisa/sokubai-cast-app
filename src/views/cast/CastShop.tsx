import { useState } from 'react'
import { PartPreviewThumb } from '../../components/MobageAvatar'
import { CharaFigure } from '../../components/CharaFigure'
import { PageTitle, useToast } from '../../components/WaParts'
import { CAST_CHARACTERS, getCharacter } from '../../data/castCharacters'
import {
  getMobageItem,
  itemsBySlot,
  MOBAGE_ITEMS,
  mobageSrc,
  rarityBadgeClass,
} from '../../data/mobageCatalog'
import {
  GACHA_COST_1,
  GACHA_COST_3,
  GACHA_RATES,
  GACHA_REFUND,
} from '../../lib/bonuses'
import { GachaShow } from './GachaShow'
import { useMedia, WIDE_SCREEN } from '../../lib/useMedia'
import { useAppStore } from '../../store/AppStore'
import { MOBAGE_SLOT_LABELS } from '../../types/avatar'
import type { MobageItem } from '../../types/avatar'

type ShopTab = 'キャラガチャ' | '頭・顔アイテム' | '背景など' | '実績Pt限定'
const TABS: ShopTab[] = [
  'キャラガチャ',
  '頭・顔アイテム',
  '背景など',
  '実績Pt限定',
]

const isAccessory = (i: MobageItem) => i.slot === 'head' || i.slot === 'face'

const SHELVES: Record<Exclude<ShopTab, 'キャラガチャ'>, MobageItem[]> = {
  '頭・顔アイテム': MOBAGE_ITEMS.filter((i) => isAccessory(i) && i.priceCoins),
  背景など: MOBAGE_ITEMS.filter((i) => !isAccessory(i) && i.priceCoins),
  実績Pt限定: MOBAGE_ITEMS.filter((i) => i.priceAchievementPt),
}

export function CastShop() {
  const {
    currentCast,
    purchasePart,
    runGacha,
    clearGacha,
    equipSaved,
    setCastTab,
    state,
  } = useAppStore()
  const [tab, setTab] = useState<ShopTab>('キャラガチャ')
  // 演出を見終わったガチャの日時。結果の一覧はそのあとに出す
  const wide = useMedia(WIDE_SCREEN)
  const [watchedAt, setWatchedAt] = useState<string | null>(null)
  const [toastView, toast] = useToast()
  const owned = new Set(currentCast.unlockedPartIds)
  const ownedCharacters = itemsBySlot('character').filter((c) =>
    owned.has(c.id),
  ).length

  function buy(item: MobageItem) {
    const currency = tab === '実績Pt限定' ? 'achievement_pt' : 'coin'
    toast(purchasePart(currentCast.id, item.id, currency).message)
  }

  function pull(n: 1 | 3) {
    const r = runGacha(currentCast.id, n)
    if (!r.ok) toast(r.message)
  }

  function showOnHome(id: string) {
    equipSaved(currentCast.id, { ...currentCast.equipped, character: id })
    clearGacha()
    setCastTab('home')
  }

  return (
    <div className="wa-shop space-y-4 pb-4">
      <PageTitle
        title="ショップ"
        lead="コインでなかまを集めて、アイテムをそろえよう"
      />

      <div className="wa-tabs flex gap-1.5 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            aria-pressed={tab === t}
            className={tab === t ? 'jewel-tab-active' : 'jewel-tab'}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'キャラガチャ' ? (
        <section className="gacha-banner relative p-4 text-white">
          <h2 className="font-display text-2xl font-extrabold">なかまガチャ</h2>
          <p className="mt-1 text-sm">
            男女{CAST_CHARACTERS.length}人のPRスタッフに出会えます。今{' '}
            <b>
              {ownedCharacters}/{CAST_CHARACTERS.length}人
            </b>
          </p>
          <div className="wa-gacha-cast" aria-hidden>
            <CharaFigure character="cast_m10" />
            <CharaFigure character="cast_f10" />
            <CharaFigure character="cast_f01" />
            <CharaFigure character="cast_f07" />
            <CharaFigure character="cast_m09" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {([1, 3] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => pull(n)}
                className={`${n === 3 ? 'btn-cast-gold' : 'btn-cast-pearl'} !flex-col !gap-0.5 !py-3`}
              >
                <span className="text-base font-extrabold">{n}回引く</span>
                <span className="text-xs font-bold">
                  {n === 1 ? GACHA_COST_1 : GACHA_COST_3}コイン
                </span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-center text-sm font-bold">
            持っているコイン {currentCast.coins.toLocaleString()}
          </p>
          <dl className="wa-rates">
            {(['SSR', 'SR', 'R', 'N'] as const).map((r) => (
              <div key={r}>
                <dt
                  className={`rounded-full px-2 text-[11px] font-black ${rarityBadgeClass(r)}`}
                >
                  {r}
                </dt>
                <dd>{GACHA_RATES[r]}%</dd>
                <dd className="text-[11px]">かぶり +{GACHA_REFUND[r]}</dd>
              </div>
            ))}
          </dl>
          <p className="text-xs">
            持っているキャラが出たときは、「かぶり」のコインが戻ります。
          </p>
        </section>
      ) : (
        <div className="wa-shelf grid gap-3 sm:grid-cols-2">
          {SHELVES[tab].map((item) => {
            const has = owned.has(item.id)
            return (
              <article
                key={item.id}
                className={`flex gap-3 overflow-hidden rounded-[22px] p-3 rarity-frame-${item.rarity}`}
              >
                <PartPreviewThumb
                  part={item}
                  size={76}
                  className="shrink-0 bg-white/70"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${rarityBadgeClass(item.rarity)}`}
                    >
                      {item.rarity}
                    </span>
                    <span className="text-[11px] font-bold text-[var(--color-cast-muted)]">
                      {MOBAGE_SLOT_LABELS[item.slot]}
                    </span>
                  </div>
                  <h3 className="mt-1 truncate font-display text-sm font-black">
                    {item.name}
                  </h3>
                  <p className="font-numeric mt-0.5 text-xs font-bold">
                    {tab === '実績Pt限定'
                      ? `${item.priceAchievementPt} 実績Pt`
                      : `${item.priceCoins} コイン`}
                  </p>
                  <button
                    type="button"
                    disabled={has}
                    onClick={() => buy(item)}
                    className={`mt-2 ${has ? 'btn-cast-pearl opacity-70' : 'btn-cast-primary !px-3 !py-1.5 !text-[11px]'}`}
                  >
                    {has ? '持っています' : '買ってつける'}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {toastView}
      {state.lastGacha && state.lastGacha.at !== watchedAt && (
        <GachaShow
          results={state.lastGacha.results}
          onDone={() => setWatchedAt(state.lastGacha?.at ?? null)}
        />
      )}
      {state.lastGacha && state.lastGacha.at === watchedAt && (
        <div
          className="wa-result"
          style={{
            backgroundImage: `url(${mobageSrc(`assets/gacha/bg_result${wide ? '_wide' : ''}.webp`)})`,
          }}
          role="dialog"
          aria-modal="true"
          aria-label="ガチャの結果"
        >
          <h2 className="font-display">ガチャの結果</h2>
          <div className="wa-result-cards">
            {state.lastGacha.results.map(({ id, refund }, i) => {
              const item = getMobageItem(id)
              if (!item) return null
              return (
                <article
                  key={i}
                  data-rarity={item.rarity}
                  style={{ animationDelay: `${0.15 + i * 0.35}s` }}
                >
                  <span className="gs-rarity" data-rarity={item.rarity}>
                    {item.rarity}
                  </span>
                  <CharaFigure character={id} />
                  <p className="text-[11px]">{getCharacter(id).title}</p>
                  <h3 className="font-display">{item.name}</h3>
                  <p className="wa-result-note">
                    {refund ? `かぶり +${refund}` : 'NEW！'}
                  </p>
                  <button
                    type="button"
                    onClick={() => showOnHome(id)}
                    className="btn-cast-primary w-full !px-0"
                  >
                    ホームに出す
                  </button>
                </article>
              )
            })}
          </div>
          <button type="button" onClick={clearGacha} className="btn-cast-pearl">
            とじる
          </button>
        </div>
      )}
    </div>
  )
}
