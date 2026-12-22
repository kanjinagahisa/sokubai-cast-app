import { useMemo, useState } from 'react'
import { Save, Sparkles } from 'lucide-react'
import { MobageAvatar, PartPreviewThumb } from '../../components/MobageAvatar'
import { CAST_CHARACTERS, getCharacter } from '../../data/castCharacters'
import {
  DEMO_LOADOUTS,
  defaultLoadout,
  getMobageItem,
  itemsBySlot,
  rarityBadgeClass,
} from '../../data/mobageCatalog'
import { PageTitle, useToast } from '../../components/WaParts'
import { isFirebaseConfigured } from '../../lib/firebase'
import { useAppStore } from '../../store/AppStore'
import type {
  EquippedLoadout,
  MobageItem,
  MobageSlot,
} from '../../types/avatar'
import { MOBAGE_SLOT_LABELS, MOBAGE_TAB_ORDER } from '../../types/avatar'

type GenderFilter = 'すべて' | '女性' | '男性'

export function CastDressUp() {
  const {
    currentCast,
    equipSaved,
    purchasePart,
    setCastTab,
    applyDemoLoadout,
    enableFullTryOnMode,
  } = useAppStore()
  const [slot, setSlot] = useState<MobageSlot>('character')
  const [gender, setGender] = useState<GenderFilter>('すべて')
  const [draft, setDraft] = useState<EquippedLoadout>(currentCast.equipped)
  const [toastView, toast] = useToast()

  const ownedIds = useMemo(
    () => new Set(currentCast.unlockedPartIds),
    [currentCast.unlockedPartIds],
  )
  const characters = itemsBySlot('character')
  const ownedCharacters = characters.filter((c) => ownedIds.has(c.id)).length
  const items =
    slot === 'character'
      ? characters.filter(
          (c) => gender === 'すべて' || getCharacter(c.id).gender === gender,
        )
      : itemsBySlot(slot)

  const chara = getCharacter(draft.character)
  // 持っていないものは試着だけできて、保存はできない
  const missing = MOBAGE_TAB_ORDER.map((s) => getMobageItem(draft[s])).filter(
    (i): i is MobageItem => Boolean(i && !ownedIds.has(i.id)),
  )

  function onSelect(item: MobageItem) {
    if (item.slot === 'character' && !ownedIds.has(item.id)) {
      toast(`${item.name}には、ガチャで出会えます`)
      return
    }
    setDraft({ ...draft, [item.slot]: item.id })
  }

  function onSave() {
    if (missing.length > 0) {
      toast(`「${missing[0].name}」は試着中です。手に入れると保存できます`)
      return
    }
    equipSaved(currentCast.id, draft)
    toast('コーデを保存しました')
  }

  function onReset() {
    setDraft({ ...defaultLoadout(), character: draft.character })
    toast('アイテムをぜんぶ外しました')
  }

  function onRandom() {
    const next = { ...draft }
    for (const s of MOBAGE_TAB_ORDER) {
      const owned = itemsBySlot(s).filter((p) => ownedIds.has(p.id))
      if (owned.length > 0) {
        next[s] = owned[Math.floor(Math.random() * owned.length)].id
      }
    }
    setDraft(next)
  }

  function onBuy(item: MobageItem) {
    const result = purchasePart(
      currentCast.id,
      item.id,
      item.priceCoins ? 'coin' : 'achievement_pt',
    )
    if (result.ok) setDraft({ ...draft, [item.slot]: item.id })
    toast(result.message)
  }

  function onDemo(demoId: string) {
    const demo = DEMO_LOADOUTS.find((d) => d.id === demoId)
    if (!demo) return
    applyDemoLoadout(currentCast.id, demoId)
    setDraft(demo.loadout)
  }

  return (
    <div className="wa-split space-y-4 pb-4">
      <PageTitle
        title="きせかえ"
        lead="キャラを選んで、アイテムを自由につけられます"
      />

      <section className="wa-side wa-paper p-3">
        <div className="wa-dress">
          <MobageAvatar
            equipped={draft}
            size={240}
            className="!w-full !rounded-[8px] !shadow-none"
          />
          <div className="flex min-w-0 flex-col gap-2">
            <div>
              <p className="text-xs font-bold text-[#8a5a2b]">{chara.title}</p>
              <h2 className="font-display flex items-center gap-2 text-2xl font-extrabold">
                {chara.name}
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-black ${rarityBadgeClass(chara.rarity)}`}
                >
                  {chara.rarity}
                </span>
              </h2>
              <p className="mt-1 text-xs leading-relaxed">{chara.intro}</p>
            </div>
            <div className="mt-auto grid gap-2">
              <button
                type="button"
                onClick={onSave}
                className="btn-cast-primary"
              >
                <Save className="h-4 w-4" />
                保存する
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onRandom}
                  className="btn-cast-pearl !px-1"
                >
                  おまかせ
                </button>
                <button
                  type="button"
                  onClick={onReset}
                  className="btn-cast-pearl"
                >
                  外す
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="wa-main space-y-4">
        <div className="wa-tabs -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {MOBAGE_TAB_ORDER.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSlot(s)}
              aria-pressed={slot === s}
              className={slot === s ? 'jewel-tab-active' : 'jewel-tab'}
            >
              {MOBAGE_SLOT_LABELS[s]}
            </button>
          ))}
        </div>

        {slot === 'character' && (
          <section className="wa-paper flex flex-wrap items-center gap-3 p-3">
            <div className="min-w-[150px] flex-1">
              <p className="text-sm font-extrabold">
                なかま図鑑{' '}
                <span className="font-numeric">
                  {ownedCharacters} / {CAST_CHARACTERS.length}
                </span>
                人
              </p>
              <div className="wa-meter mt-1.5">
                <span
                  style={{
                    width: `${(ownedCharacters / CAST_CHARACTERS.length) * 100}%`,
                  }}
                />
              </div>
            </div>
            <div className="flex gap-1">
              {(['すべて', '女性', '男性'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  aria-pressed={gender === g}
                  className={gender === g ? 'jewel-tab-active' : 'jewel-tab'}
                >
                  {g}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setCastTab('shop')}
              className="btn-cast-gold w-full"
            >
              <Sparkles className="h-4 w-4" />
              ガチャで新しいなかまに会う
            </button>
          </section>
        )}

        <div className="wa-parts grid grid-cols-3 gap-2.5 sm:grid-cols-4">
          {items.map((item) => {
            const owned = ownedIds.has(item.id)
            const hidden = item.slot === 'character' && !owned
            const price = item.priceCoins ?? item.priceAchievementPt
            return (
              <div
                key={item.id}
                className={`relative overflow-hidden rounded-2xl p-2 rarity-frame-${item.rarity} ${
                  draft[item.slot] === item.id
                    ? 'ring-2 ring-[var(--color-cast-primary)] ring-offset-1'
                    : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  aria-pressed={draft[item.slot] === item.id}
                  className="block w-full text-left"
                >
                  <span className="relative mb-1.5 block aspect-square overflow-hidden rounded-xl bg-gradient-to-b from-[#fdf6e6] to-[#ecdcb8]">
                    <PartPreviewThumb
                      part={item}
                      size={96}
                      className={`!h-full !w-full ${hidden ? 'wa-silhouette' : ''}`}
                    />
                    <span
                      className={`absolute left-1 top-1 rounded-full px-1.5 py-0.5 text-[10px] font-black ${rarityBadgeClass(item.rarity)}`}
                    >
                      {item.rarity}
                    </span>
                  </span>
                  <span className="block truncate text-xs font-bold">
                    {item.name}
                  </span>
                  {hidden && (
                    <span className="block text-[11px]">
                      まだ会っていません
                    </span>
                  )}
                </button>
                {!owned && price ? (
                  <button
                    type="button"
                    onClick={() => onBuy(item)}
                    className="btn-cast-rose mt-1 w-full !px-1 !py-1 !text-[11px]"
                  >
                    {price}
                    {item.priceCoins ? 'コイン' : 'Pt'}
                  </button>
                ) : null}
              </div>
            )
          })}
        </div>

        {!isFirebaseConfigured && (
          <section className="wa-paper p-3">
            <p className="text-xs font-bold">
              見本用のボタン（本番では出ません）
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DEMO_LOADOUTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onDemo(d.id)}
                  className="btn-cast-pearl"
                >
                  {d.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => enableFullTryOnMode(currentCast.id)}
                className="btn-cast-pearl"
              >
                全部そろった状態にする
              </button>
            </div>
          </section>
        )}
      </div>
      {toastView}
    </div>
  )
}
