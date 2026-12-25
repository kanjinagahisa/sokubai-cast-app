import type { HomeTheme } from '../lib/homeTheme'
import type { TimeCardStatus } from '../lib/timecards'

/** あいさつなど共通のセリフの話し方。casual: くだけた / polite: ていねい */
type Tone = 'casual' | 'polite'

interface CharacterVoice {
  tone: Tone
  /** そのキャラだけのセリフ。1つ45文字くらいまで（ふきだし3行） */
  lines: string[]
}

/** ホームでキャラを押したときのセリフ。キーは castCharacters.ts の id */
export const CHARACTER_VOICES: Record<string, CharacterVoice> = {
  f01: {
    tone: 'casual',
    lines: [
      'えへへ、呼んだ？ 今日も元気にいこう！',
      'あいさつは先に言ったほうが勝ち！ いらっしゃいませー！',
      '笑顔でいると、足を止めてくれる人が増える気がするんだ。',
      'この法被、お気に入りなんだ。似合ってる？',
    ],
  },
  f02: {
    tone: 'casual',
    lines: [
      'ちりん、ちりん。風鈴みたいな声、出てるかな？',
      '声は大きさより、やさしさだと思うんだ。',
      'うちわであおぐよ。少し休んでいって。',
      'お祭りの日って、朝からそわそわしちゃうね。',
    ],
  },
  f03: {
    tone: 'polite',
    lines: [
      'わっ、びっくりしました！ 今メモを取っていたんです。',
      '今日教わったこと、ぜんぶメモしました！',
      '失敗しても大丈夫。次に生かせばいいんですよね。',
      'いつか、先輩みたいに話せるようになりたいです。',
    ],
  },
  f04: {
    tone: 'polite',
    lines: [
      'まあ、いらっしゃい。お茶でもいれましょうか。',
      '急がなくていいんですよ。一杯分の時間も大事です。',
      'お客さまの話をよく聞くこと。それがいちばんの近道です。',
      '湯のみがあたたかいと、心もほぐれますね。',
    ],
  },
  f05: {
    tone: 'casual',
    lines: [
      'どこ行くの？ 道案内なら任せて！',
      '会場に着いたら、まずお手洗いの場所を覚えておくといいよ。',
      '海の風、気持ちいいよ。今度いっしょに行こう。',
      '迷っている人を見つけたら、声をかけるチャンス！',
    ],
  },
  f06: {
    tone: 'casual',
    lines: [
      'ドン！ いい音したでしょ？',
      '気合い入れていこう！ せーの、ドンドン！',
      '声が小さくなったら、一回深呼吸。それからドン！だよ。',
      '秋の祭りの太鼓、いつか聞きに来てね。',
    ],
  },
  f07: {
    tone: 'polite',
    lines: [
      '……はい。ここにいますよ。',
      '静かに話すと、相手も耳をすませてくれます。',
      '雪の夜は、遠くの声までよく聞こえるんです。',
      'あせらず、ひと言ずつ。それで十分伝わります。',
    ],
  },
  f08: {
    tone: 'polite',
    lines: [
      'ふふ、一曲舞いましょうか。',
      '手の動きひとつで、商品はもっとすてきに見えますよ。',
      '背すじを、すっと。それだけで印象が変わります。',
      '藤の花が咲いたら、見に来てくださいね。',
    ],
  },
  f09: {
    tone: 'polite',
    lines: [
      '今宵の月も、あなたを見ていますよ。',
      '満月の夜だけ会える、といううわさ……本当かしら。',
      '暗い夜ほど、小さな明かりが役に立つのです。',
      'あなたのがんばりは、ちゃんと届いています。',
    ],
  },
  f10: {
    tone: 'casual',
    lines: [
      '桜、咲かせに行こっか！',
      '私が歩くと桜が咲くんだって。ほら、足もと見て！',
      '楽しんでいる人のまわりに、人は集まるんだよ。',
      '今日の主役は、あなただよ！',
    ],
  },
  m01: {
    tone: 'casual',
    lines: [
      'おう！ 荷物なら俺が運ぶよ！',
      '声かけも荷物運びも、全力でいくぞ！',
      '疲れたらすぐ言えよ。交代するからさ。',
      'よっしゃ、もうひとがんばり！',
    ],
  },
  m02: {
    tone: 'casual',
    lines: [
      '腹減ってないか？ 焼きそば、食ってけよ。',
      '困ったら遠慮なく頼れよ。先輩ってのはそのためにいるんだ。',
      'いいにおいは、最高の呼びこみだぜ。',
      '飯はちゃんと食えよ。立ち仕事は体力だからな。',
    ],
  },
  m03: {
    tone: 'casual',
    lines: [
      '早起きしたら、朝日がきれいだったよ！',
      '少し早く着くと、気持ちに余裕ができるんだ。',
      '会場をあたためるのは任せて！',
      '朝市のみかん、甘くておいしいんだ。',
    ],
  },
  m04: {
    tone: 'polite',
    lines: [
      'お呼びでしょうか。',
      'わからないことは「確認します」で大丈夫。正直がいちばんです。',
      '商品の良いところを、まず自分が知ることからですね。',
      '長く続く店は、約束を守る店なんですよ。',
    ],
  },
  m05: {
    tone: 'casual',
    lines: [
      '……ん、描いてるとこ。見る？',
      'POPは大きく、短く。それだけで伝わる。',
      '色は3つまで。それ以上は、うるさい。',
      '君の声かけ、絵になるよ。',
    ],
  },
  m06: {
    tone: 'casual',
    lines: [
      '波の音って、落ち着くよね。',
      '待っている人には、ひと声かけてあげよう。',
      'のんびりでいいよ。自分のペースでいこう。',
      'ちょっと肩の力、抜いてみて。',
    ],
  },
  m07: {
    tone: 'casual',
    lines: [
      '……気づいたか。なかなかやるな。',
      '足音は消しても、笑顔は消すな。',
      '人の流れを読め。声をかける時が見えてくる。',
      '今日の任務、見届けさせてもらおう。',
    ],
  },
  m08: {
    tone: 'casual',
    lines: [
      '風が吹いてきたな。人が来るぞ！',
      'ひとあおぎ、いっとくか？',
      '向かい風の日もあるさ。羽を休めるのも仕事だ。',
      '高いところから見ると、人の流れがよくわかる。',
    ],
  },
  m09: {
    tone: 'polite',
    lines: [
      '願いごとは、決まりましたか？',
      '小さな一件も、集まれば天の川になります。',
      '星は、昼間も空にいるのですよ。',
      'あなたの声が、だれかの流れ星になるかもしれません。',
    ],
  },
  m10: {
    tone: 'casual',
    lines: [
      'ビリッときたか？ 俺の声だ！',
      '最初のひと声で、会場の空気は変わる！',
      '雷も、まずは小さな火花から始まるんだぜ。',
      'へこんでるひまはねえ、次いくぞ！',
    ],
  },
}

type Common = Record<Tone, string>

const GREETING: Record<'morning' | 'day' | 'evening' | 'night', Common> = {
  morning: {
    casual: 'おはよう、{name}さん！ 今日もよろしくね。',
    polite: 'おはようございます、{name}さん。今日もよろしくお願いします。',
  },
  day: {
    casual: 'やあ、{name}さん！ 調子はどう？',
    polite: 'こんにちは、{name}さん。調子はいかがですか。',
  },
  evening: {
    casual: 'こんばんは、{name}さん！ 今日もおつかれさま。',
    polite: 'こんばんは、{name}さん。今日もおつかれさまです。',
  },
  night: {
    casual: '{name}さん、まだ起きてたの？ ゆっくり休んでね。',
    polite: '{name}さん、夜ふかしですか？ ゆっくり休んでくださいね。',
  },
}

/** 今日の出勤の状態に合わせたひとこと。none は、まだ出勤していないとき */
const WORK: Record<TimeCardStatus | 'none', Common> = {
  none: {
    casual: '現場に着いたら「今日の出勤」を忘れずにね！',
    polite: '現場に着いたら「今日の出勤」をお忘れなく。',
  },
  working: {
    casual: '勤務中だね、おつかれさま！ 水分もとってね。',
    polite: '勤務中ですね、おつかれさまです。水分もとってくださいね。',
  },
  break: {
    casual: '休憩中だね。戻るときは「今日の出勤」を押してね。',
    polite: '休憩中ですね。戻るときは「今日の出勤」を押してください。',
  },
  done: {
    casual: '今日もおつかれさま！ 「実績レポート」は出した？',
    polite: '今日もおつかれさまでした。「実績レポート」は出しましたか。',
  },
  missing: {
    casual: '退勤を押し忘れてるみたい。「今日の出勤」を見てみて。',
    polite: '退勤の押し忘れがあるようです。「今日の出勤」を見てください。',
  },
}

const SEASON: Record<HomeTheme, Common> = {
  spring: {
    casual: '桜がきれいだね。花びら、つかまえられるかな？',
    polite: '桜がきれいですね。つい足を止めてしまいます。',
  },
  summer: {
    casual: '花火だ！ 暑いから、水分はこまめにね。',
    polite: '花火がきれいですね。暑い日は、こまめに水分をどうぞ。',
  },
  autumn: {
    casual: '紅葉がきれい！ おいしいものも増える季節だね。',
    polite: '紅葉がきれいですね。過ごしやすい季節になりました。',
  },
  halloween: {
    casual: 'ハッピーハロウィン！ お菓子、持ってる？',
    polite: 'ハッピーハロウィン。お菓子のご用意はありますか？',
  },
  winter: {
    casual: '寒いね！ 手をあたためてから行こう。',
    polite: '冷えますね。あたたかくしてお出かけください。',
  },
  christmas: {
    casual: 'メリークリスマス！ 街がきらきらしてるね。',
    polite: 'メリークリスマス。街の明かりがきれいですね。',
  },
  newyear: {
    casual: 'あけましておめでとう！ 今年もよろしくね。',
    polite: 'あけましておめでとうございます。今年もよろしくお願いします。',
  },
}

function greetingFor(hour: number): Common {
  if (hour >= 5 && hour < 11) return GREETING.morning
  if (hour >= 11 && hour < 17) return GREETING.day
  if (hour >= 17 && hour < 23) return GREETING.evening
  return GREETING.night
}

/** 押した回数（0から）に合わせたセリフ。あいさつ・出勤・季節のひとことと、そのキャラのセリフをまぜて、ひと回りする */
export function characterLine(
  tapCount: number,
  who: {
    characterId: string
    name: string
    hour: number
    work: TimeCardStatus | 'none'
    theme: HomeTheme
  },
): string {
  const { tone, lines } =
    CHARACTER_VOICES[who.characterId] ?? CHARACTER_VOICES.f01
  const [first, ...rest] = lines
  const all = [
    greetingFor(who.hour)[tone].replace('{name}', () => who.name),
    first,
    WORK[who.work][tone],
    rest[0],
    SEASON[who.theme][tone],
    ...rest.slice(1),
  ]
  return all[tapCount % all.length]
}
