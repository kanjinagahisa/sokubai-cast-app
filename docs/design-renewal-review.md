拝見しました。率直に言うと、「ソクバイ！キャスト」はかなり面白いプロダクトになりそうです。

特に良いのは、次の3つの仕組みが一つにつながっていることです。

1. **キャストのモチベーション向上**：働くことでポイントが貯まり、アバターが成長する。
2. **競争・承認の仕組み**：ランキングや得意商材によって、自分の実績が可視化される。
3. **企業への営業力**：優秀なキャストを、管理者が企業に対してプレゼンできる。

この3つは単なる管理機能ではなく、サービスの競争力そのものです。

ただ、現在のデザインには改善できるポイントがあります。

- キャスト画面は、情報がカードに収まっているだけで、アバターを育てる楽しさがまだ弱い。
- ランキング画面は、順位の一覧が中心で、上位に入りたいという感情を刺激できていない。
- 管理画面は、キャストの能力を表示しているものの、企業が「この人に来てもらいたい」と感じるプレゼンテーションになりきれていない。

私なら、今回の刷新を単なるUI改善ではなく、**「ゲームとしての楽しさ」と「営業ツールとしての高級感」を両立するブランドリニューアル**として進めます。

# **ソクバイ！キャスト デザインリニューアル設計書**

# **SOCKBUY! CAST**

# **働くを、ゲームに。実績を、価値に。**

Design Direction / React + Tailwind CSS / Mobile & Desktop

[PlayWerewolf — Online Werewolf Game](https://images.openai.com/static-rsc-4/tNMaE8PbRWGrbc6huJtgV7ScxzLSp8Bs_07PuESnTGCqRe4w9umwBJDNNRp_Arp12VOEXGess7G1drtltTr5NjotMVk0u7lCXNJLISG2gr23U2McpascquBVPI-5NdhzxzUQ9eEwsMBhKg5jaz6u-EgfBpF2ORgjjFZSrj8X47U?purpose=inline)

**CAST EXPERIENCE**

ゲーム×SNS×アバター育成

[Miikaa becomes Apprentisia | AI training for learners](https://images.openai.com/static-rsc-4/qRV3jiwqmnt8q3b2hmI90LRJkJQ5q_JHSWpz4RdxK0Du5Fm6X7zppNwb_IRVDw4A3Ei5tm_DkjK39Yr2PbfLHcuULdzyq14LT2hVhn1Cf7q6PiUHfe83RnFoLV8nyvg9hoRcbBVFTtJ2VeCl9m47SBjQEbgoGrhSJYFVytEDvkI?purpose=inline)

**BUSINESS EXPERIENCE**

エグゼクティブ×営業プレゼン

**今回の最大方針**

キャスト画面と管理画面で、同じデザインを無理に使わないことです。

| 項目     | キャスト画面          | 管理・商談画面        |
| ------ | --------------- | -------------- |
| 感情     | 楽しい・成長・誇らしい     | 信頼・安心・期待       |
| デザイン   | モダンなゲーミフィケーション  | プレミアムSaaS      |
| メインカラー | アイボリー・オレンジ・ティール | ネイビー・ホワイト・ゴールド |
| 主役     | アバター・ランク        | キャストの実績・能力     |
| 目的     | また使いたくなる        | 指名・採用したくなる     |

## **1. デザインシステム刷新**

### **1-1. ブランドのデザインコンセプト**

私が推奨する方向性は、次の組み合わせです。

## **CAST：Premium Playful**

温かみのあるアイボリー × エネルギッシュなオレンジ × 成長を感じるティール

**参考にする体験**

- Duolingo：継続したくなる成長演出
- Spotify：情報整理とカラーの使い方
- Nike Run Club：実績・達成感・データ表現
- Strava：ランキングとコミュニティ
  ## **BUSINESS：Executive Precision**
  深いネイビー × ホワイト × シャンパンゴールド × クールグレー

  **参考にする体験**
- Stripe：信頼感のある情報設計
- Linear：余白と情報密度のバランス
- Apple Keynote：主役を際立たせるプレゼン
- Notion：情報の読みやすさ

### **1-2. カラーシステム**

既存のオレンジ・ティールを完全に捨てる必要はありません。ブランドの親しみやすさを残しながら、彩度や使い方を整理します。

**CAST用カラー**

| トークン         | HEX       | 用途       |
| ------------ | --------- | -------- |
| Primary      | `#F28C45` | CTA・ポイント |
| Primary Dark | `#D96C2B` | 押下・強調    |
| Secondary    | `#13A899` | 成長・成功    |
| Background   | `#F6F3EC` | 全体背景     |
| Surface      | `#FFFFFF` | カード      |
| Surface Alt  | `#FFF3E8` | 強調背景     |
| Text         | `#202C43` | メイン文字    |
| Text Muted   | `#7A8493` | 補助文字     |
| Border       | `#E9E5DC` | 境界線      |
| Gold         | `#F1BC43` | Sランク・達成  |

**BUSINESS用カラー**

| トークン          | HEX       | 用途      |
| ------------- | --------- | ------- |
| Primary       | `#17263D` | メインネイビー |
| Primary Light | `#263D5C` | セカンダリー  |
| Accent        | `#C6A66B` | Sランク・指名 |
| Accent Light  | `#F4EBD8` | ゴールド背景  |
| Background    | `#F4F6F9` | 画面背景    |
| Surface       | `#FFFFFF` | カード     |
| Text          | `#182438` | メイン文字   |
| Text Muted    | `#748196` | 補助文字    |
| Border        | `#E5EAF0` | 境界線     |
| Success       | `#159B83` | 成功・稼働   |

**重要：** オレンジとゴールドは役割を分けます。

- オレンジ：キャストの楽しさ、行動、ポイント。
- ゴールド：企業に提示する価値、Sランク、指名対象。
- ティール：成長、実績、達成。
- ネイビー：信頼、専門性、企業向け情報。

### **1-3. フォント**

日本語は `Noto Sans JP`、英数字は `Inter` を推奨します。

```
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+JP:wght@400;500;600;700;800;900&display=swap');

body {
  font-family: 'Inter', 'Noto Sans JP', sans-serif;
  -webkit-font-smoothing: antialiased;
}
```

| 用途        | サイズ     | Weight  |
| --------- | ------- | ------- |
| メインタイトル   | 30〜36px | 800     |
| セクションタイトル | 22〜24px | 700     |
| カードタイトル   | 17〜19px | 700     |
| 本文        | 14〜15px | 400〜500 |
| 補足        | 12〜13px | 400     |
| 大きな数値     | 36〜48px | 800     |

ポイントやランキングの数値は `Inter` の太字を使用します。数字の印象がかなり良くなります。

### **1-4. 余白・角丸・影**

8pxを基本単位に統一します。

| 項目          | 推奨値     |
| ----------- | ------- |
| 画面左右余白（スマホ） | 20px    |
| 画面左右余白（PC）  | 32〜48px |
| カード内余白      | 20〜24px |
| カード間隔       | 16px    |
| セクション間隔     | 28〜36px |
| 小型カード角丸     | 14px    |
| 通常カード角丸     | 20px    |
| ヒーローカード角丸   | 28px    |
| ボタン角丸       | 14px    |
| ピル型バッジ      | 999px   |

影は強くしすぎないことが重要です。

```
:root {
  --shadow-card:
    0 4px 16px rgba(32, 44, 67, .04),
    0 1px 3px rgba(32, 44, 67, .03);

  --shadow-elevated:
    0 12px 32px rgba(32, 44, 67, .09);

  --shadow-hero:
    0 18px 50px rgba(242, 140, 69, .12);

  --shadow-premium:
    0 16px 48px rgba(23, 38, 61, .10);
}
```

# **2. 画面ごとのビフォー→アフター設計**

## **① キャスト用ホーム画面**

最優先改善

現在の画面で一番改善したいのは、アバターの存在感です。

今はプロフィールカードの中にアバターが配置されていますが、これでは「育てる楽しさ」が伝わりません。

**アバターをホーム画面の主役に昇格させます。**

### **A. ヒーローエリア**

現在：

- 白いカードの中にアバター
- 上部にランクバッジ
- 下にポイントと名前
- 装備変更ボタン

改善後：

**MY CHARACTER**

あなたの成長ステージ

S RANK

[Dash Whimsy - Character Life Simulation by Jabali AI](https://images.openai.com/static-rsc-4/_XFpAsdee7vp74-S3L75tpkDz34NhK7wUBk9HlOGbsqAG6fTX9AyQ_NUMWR_jaDNwXGzC8Cq8MH3NkA9KW2EGq581o_fJCkOm2nZaxMbD8FwmWTdw2VbPy3OelmGPwFwfHWs3xPJeoEbmYAJjEvxriWAnhnA555ShU-SXK6u0K4?purpose=inline)

LEVEL 18

# **はるぴよ**

総合ランク S ・ 累計 1,380 pt

**NEXT RANK**

**あと 120 pt**

次のランクまで、あと少し！

**現在の装備**

**EDIT →**

帽子

トップス

ボトムス

アクセサリー

上記はレイアウト・カラーの方向性を示す簡易モックです。

実装仕様：

**ヒーロー背景**

- 基本背景：`#202C43`
- アバター背面に円形のライトグラデーション。
- ランクによって背景演出を変える。
- Sランク以上では控えめな粒子エフェクトを追加。
- アバターの周囲に光のリングを配置。

背景CSSの例：

```
.avatar-stage {
  background:
    radial-gradient(
      circle at 50% 40%,
      rgba(255, 196, 105, .34),
      transparent 52%
    ),
    linear-gradient(145deg, #FCECCB, #F7D59A);
}
```

### **B. ランクアップのプログレスバー**

ポイントを表示するだけではなく、次の目標を明確にします。

表示例：

- 現在：1,380 pt
- 次ランク：1,500 pt
- 残り：120 pt
- 達成率：92%

プログレスバーはティールからオレンジへのグラデーション。

達成率80%を超えたら、バーの端に小さな光のアニメーションを入れます。

ランクアップ時には次の演出を入れたいです。

1. 画面中央にランクアップ表示。
2. 背景を一瞬暗くする。
3. アバターの周囲に光のエフェクト。
4. 新しいランクバッジを表示。
5. 新しく解放された装備アイテムを見せる。

CSSだけでなく、必要なら Framer Motion で制御します。

### **C. 着せ替え機能を楽しくする**

ここはサービスの差別化ポイントです。

現在の「ショップ／装備変更」というボタンだけでは弱いです。

**装備スロットを独立したコンテンツとして見せる**ことをおすすめします。

**HEAD**

帽子・ヘアスタイル

装備中

**TOPS**

制服・衣装

装備中

**BOTTOMS**

パンツ・シューズ

未解放

**ACCESSORY**

バッジ・小物

装備中

ショップは以下の3種類に分けます。

- 無料装備：初期装備・ポイント解放
- 限定装備：イベント・期間限定
- ランク装備：Sランクなど特定ランクで解放

ここで重要なのは、装備を増やすことだけでなく、**まだ持っていない装備を見せること**です。

「あと120ptでゴールドキャップ解放！」という表示は、次回の勤務に向けた動機になります。

### **D. 得意商材レーダーチャート**

現在のレーダーチャートは小さく、データの意味が伝わりづらいです。

改善方針：

- 背景のグリッドを薄くする。
- 塗りを半透明のオレンジにする。
- 線は濃いオレンジ。
- 頂点に小さな丸を配置。
- 項目名をチャートの外側に配置。
- 重要な最大値を強調する。

さらに、チャートだけで終わらせないこと。

**YOUR SPECIALTY**

得意商材分析

# **食品・飲料**

## **92 / 100**

食品・飲料

**92**

健康グッズ

**78**

美容・コスメ

**65**

家電・ガジェット

**48**

サービス案内

**70**

実績データに基づく得意分野の可視化

おすすめは、レーダーチャートと横棒グラフを使い分けることです。

- レーダーチャート：全体の能力バランス
- 横棒グラフ：個別ジャンルの得意度

スマホでは横棒グラフの方が読みやすいので、ホーム画面では横棒グラフをメインにする案も有力です。

## **② キャスト用ランキング画面**

現在のランキングは、一覧としては分かりやすいですが、競争の楽しさがまだ足りません。

ここはSNSとスポーツ表彰式の中間のようなデザインにします。

### **A. TOP3を表彰台にする**

通常のランキング一覧より、上位3人を大きく見せます。

**TOP PERFORMERS**

# **今週のランキング**

あなたの次の目標を見つけよう

2ND

**ももみかん**

## **920**

# **2**

1ST

**はるぴよ**

# **1,380**

# **1**

3RD

**そらまめ**

## **760**

# **3**

※デザインイメージ。実際の順位・ポイントを表示。

ポディウムの高さは、1位90px、2位65px、3位48pxを目安にします。

1位は王冠、2位はシルバー、3位はブロンズで視覚的に差をつけます。

### **B. ランクバッジの質感**

S/A/B/C/Dの単なる色付き丸は卒業します。

| ランク | デザイン        | 印象       |
| --- | ----------- | -------- |
| S   | ゴールドグラデーション | Elite    |
| A   | プラチナグラデーション | Premium  |
| B   | ブルーグラデーション  | Skilled  |
| C   | スチールグレー     | Standard |
| D   | グレージュ       | Rookie   |

例：

```
.rank-s {
  color: #68480B;
  background: linear-gradient(135deg, #FFE9A7, #E7AD32);
  border: 1px solid #F9D77A;
  box-shadow: 0 2px 8px rgba(210, 158, 43, .22);
}

.rank-a {
  color: #34465B;
  background: linear-gradient(135deg, #F4F7FA, #B7C7D8);
  border: 1px solid #D9E3EC;
}

.rank-b {
  color: #164D85;
  background: linear-gradient(135deg, #BCE6FF, #69B8EB);
}

.rank-c {
  color: #46566B;
  background: linear-gradient(135deg, #DCE2E8, #AAB6C4);
}

.rank-d {
  color: #635C55;
  background: linear-gradient(135deg, #F0EAE1, #CFC4B8);
}
```

### **C. 自分の順位を固定表示**

これはぜひ導入してください。

ランキングが下にスクロールしても、自分の順位が分かるようにします。

画面下部のナビゲーションの直上に固定します。

YOUR RANK

**あなたの現在順位**

# **#1**

**はるぴよ**

**1,380 pt**

**現在 TOP RANKER！**

ランキング画面の構成は以下にします。

1. タイトル・開催期間
2. TOP3表彰台
3. カテゴリタブ
4. エリアフィルター
5. 4位以下のランキングリスト
6. 自分の順位固定バー
7. ボトムナビゲーション

フィルターは現在の「総合・食品・飲料・健康グッズ」などを維持し、選択時にアクティブカラーをオレンジにします。

また、実名を公開せずアバター名だけ表示する現在のプライバシー設計は維持します。

## **③ 管理者用・商談プレゼンモード**

売上への影響が最も大きい改善

ここはキャスト用とは完全に別のデザイン思想にします。

現在の管理画面は情報を確認するための画面です。

これを、企業担当者にキャストを提案するための**セールスプレゼンテーション画面**に変えます。

最も重要なことは、担当者が見た瞬間に以下を理解できることです。

- このキャストは何が得意なのか。
- どんな実績を持っているのか。
- 自社の商品に合っているのか。
- なぜ55,000円/日を払う価値があるのか。
- 指名すると何が変わるのか。

### **A. PC向けレイアウト**

現在の画面はスマホの縦型カードをそのまま並べたような印象です。

PCでは以下のレイアウトに変更します。

## **CAST TALENT DECK**

SOKUBUY! BUSINESS PRESENTATION

PRESENTATION MODE

**優秀キャスト一覧**

候補者 24名

S ELITE

[ラッパー 素材｜AI百科「シンテリ」で調べる語句・イラスト](https://images.openai.com/static-rsc-4/pDVQT3lLvkcbw97GNm9HW4B4UyrcAtnnS-ir9sCmjkZeIL7i4HjAEc0fWJbZtMBz7NQqag_JDBVABPkf_X455-CXuaPQl8FsTz-uzTC8o7bkseFxpqMJgXA_SqvcDdhNKauaRAfsRwtx7Xd7FFgXTjSCMbegbyzVBlpBsc-Vupo?purpose=inline)

## **はるぴよ**

福岡・北九州

# **92 / 100**

食品・飲料の得意度

累計ポイント

**1,380 pt**

**指名オプション対象**

A PREMIUM

[A Charming 3D Render Of A Smiling Girl She Is Cute And Happy PNG Images | PNG Free Download - Pikbest](https://images.openai.com/static-rsc-4/KfDrhoUHAskjU6YuNejZd4Icisn_XVR40xDQHM2g8bkKDzvuahTtEJrko-KrBtZNDGmB41sEf5ghH4E5ndjwI-4Fbn7JFxQGgm21MQYhKcwg0XSkJiZbFE4JQHWSaV_pkJvYVLNXNVN3zNxzVnN0df_jPF0cvtzEL05hNkL2CE4?purpose=inline)

## **ももみかん**

福岡・関西

# **85 / 100**

食品・飲料の得意度

累計ポイント

**920 pt**

**優秀キャスト**

商談画面の方向性を示す概念モック。実装時は候補者数・実績・料金を実データと連動させます。

PCの画面構成：

| エリア    | 幅の目安  | 内容           |
| ------ | ----- | ------------ |
| 左サイドバー | 220px | ロゴ・検索・管理メニュー |
| メイン    | 残り    | キャスト一覧       |
| 右詳細パネル | 360px | 選択キャストの詳細    |
| ヘッダー   | 72px  | 画面名・表示モード    |

画面幅が狭い場合は、右パネルをドロワー形式に切り替えます。

### **B. キャストカードを高級感のあるものにする**

今のカードはプロフィール情報をまとめただけに見えます。

改善後は、カード自体を「人材提案資料」のように見せます。

カードに表示する情報：

**上段**

- アバター
- キャスト名
- ランクバッジ
- 対応可能エリア

**中段**

- 得意商材トップ3
- 総合評価
- 累計ポイント
- 稼働可能条件

**下段**

- 指名オプション対象か
- 指名料
- 詳細を見るボタン

重要なのは、数値を大きくすることです。

例えば：

[Anime boy with black hair and orange jacket standing in front of a white background - SeaArt AI](https://images.openai.com/static-rsc-4/pFbjETRPb3us2ImErzn7jqgb-Kya7ZVEGXaUynNRSGzs2DIrqQNso1WBuLtiIrKeV2SSevMmwSq2NUO1m6alRCSfJyOVel7OBDgJDIFTh1AmV4yuQwGLG8XfoezzI03nCmt-Gv0IsIODp3n1MmG-ymsKRqSLnUmVynxoFS9v7vE?purpose=inline)

# **はるぴよ**

S

福岡・北九州

**ELITE CAST**

# **92**

食品・飲料

# **78**

健康グッズ

# **70**

サービス案内

累計実績ポイント

# **1,380 pt**

**指名オプション対象**

# **＋¥15,000**

基本料金に加算する場合の表示例

※数値・指名料は添付プロトタイプのサンプル情報を使った表現例です。

### **C. 商談で使う詳細表示**

カードをクリックすると、右側に詳細パネルを表示する設計にします。

詳細パネルは以下の構成。

1. キャストのアバター・ランク
2. 得意商材のレーダーチャート
3. 得意商材ランキング
4. 累計ポイント・稼働実績
5. 対応可能エリア
6. 稼働可能曜日・時間
7. 指名オプション
8. 提案料金

特に大事なのは、企業の商品に合ったキャストを見つけやすくすることです。

例えば食品メーカーなら、食品・飲料の得意度が高いキャストを上に表示する。

フィルターは以下を用意します。

- ランク：S / A / B / C / D
- エリア：全国 / 福岡 / 北九州 / 関西など
- 得意商材：食品 / 健康 / 美容 / 家電 / サービス
- 稼働条件：土日 / 平日 / 両方
- 指名オプション：対象 / 対象外

### **D. 55,000円/日の価値を伝える**

ここはデザイン以上に営業設計が重要です。

料金だけを表示すると、企業担当者は高いか安いかの判断しかできません。

そのため、料金の隣に「何を期待できるのか」を提示します。

**CAST SERVICE PRICE**

# **¥55,000 / 日**

基本キャスト料金・税区分は契約条件に合わせて明記

**ご提案する価値**

実績に基づいたキャスト選定

商材との適性を考慮したマッチング

対応エリア・稼働条件の確認

指名オプションによるキャスト指定

**PREMIUM CAST OPTION**

# **＋¥15,000**

対象キャストの指名オプション例

おすすめは、キャストのプロフィールを見せた後に料金を見せること。

先に価値を伝えてから価格を提示する順番にします。

また、実績データは以下のように整理してください。

- 実際の稼働日数
- 実際の接客・案内件数
- 実際の商談・成約実績（取得している場合）
- 企業からの評価
- 得意商材ごとの実績

ポイント数と販売成果は別物です。ポイントを売上実績のように見せず、企業が信頼できる実測値を追加することが重要です。

### **E. 商談プレゼンモードの特別演出**

管理者が商談中に使うなら、通常の管理画面とは別のプレゼンモードを作ります。

- 左サイドバーを非表示。
- 上部の管理メニューを非表示。
- 画面全体をネイビーとホワイトで統一。
- 1人のキャストを大きく表示。
- 重要な数値を大きく表示。
- 次の候補者へ切り替えるボタンを設置。
- ブラウザの全画面表示に対応。

企業担当者に見せる際は、内部情報を絶対に表示しない設計にします。

現在の「本名・電話・メール・内部日当コストを非表示」という方針はとても良いです。これをUI上だけでなく、APIレスポンスやデータ取得段階でも分離することを推奨します。

# **3. アバター表現を劇的に進化させる**

ここは個人的に、今回のリニューアルで最も投資価値が高い部分だと思います。

現在のアバターはシンプルで親しみやすいですが、着せ替えアイテムを集めたくなるほどの魅力には、まだ届いていません。

## **3-1. おすすめは「3D風フラット・トイキャラクター」**

推奨デザイン

[Jabali Jabii - Character Life Simulation by Jabali AI](https://images.openai.com/static-rsc-4/sXnih_h4yObOf3WAKaoTnG8Eezgt_WEFtESfVf1IKKKT1thTfgHMuPxWGCccyW1vAhi0xRlUpVzuOSv1Fx95bSpSvtnsoaPgMtURiqj7c3vme5DfykngJTJsa9PHTcjzmgLjU2Kl-Vl9xg_dq5j6ggnHXGPUidyh41SdZy8YAxo?purpose=inline)

**A. 3Dトイ風**

立体感・コレクション性・着せ替えとの相性が良い。

[Illustration character for coffee shop :: Behance](https://images.openai.com/static-rsc-4/vdOB5fqtWIJf8RAGxY4WrgA8P5JqV_86UtxmsMh8wpJTQto0tXjq5R9Kwf1Lpmb0DDnk2DjS3bkSC5gkPzgTF6vGUPYe1emgVBYtSe0tBc-F1sqNqCeyTYOpEzI7kzc4UKs_QHCiBcpurZCjjFerUvnBC4dMFd4au3eo67Yk6hw?purpose=inline)

**B. フラットイラスト**

軽量で親しみやすい。少し個性を出しにくい。

[CryptoD | 1000X GEM (@CryptoDevinL) on X](https://images.openai.com/static-rsc-4/NeNupPQJFzySZVcQ3NxmO7cyBitV2lSbL-4iINW0ExJCzuK7VtRGoE7wTA4P7L_SUxvJhQzd_0aFM1Tm14ZHfC8pPqUmY8k8QroN52pCS_MHA-LGs4Mi6VrikNhbxbcWiwKvSzVok3gmdqaJ2aF6x3JK_00GiSpAnNURHLScFHw?purpose=inline)

**C. デザイナーズトイ風**

ファッション性が高い。限定装備との相性が良い。

[デフォルメキャライラスト](https://images.openai.com/static-rsc-4/UTtvxE7Jr2cwkhUziSapOPXPSqlstlVnmC5WNxpZaGOeCySMXC40RoKCZXEzSsnbQ0c3c3e4CgImy4MTzDCxj97kJ2luLvxx8y9dmVvvXHlglB81SI8h3gB-ILQf-HWAS3DlWRe8DlpvxSn8HRmHS3NFulKyL0wLMqHHsjIkEZE?purpose=inline)

**D. 王道チビキャラ**

親しみやすいが、他サービスとの差別化が課題。

私の推奨は、**Aの3Dトイ風をベースに、Cのファッション性を加える方向**です。

理由は3つ。

1. 衣装を集めたくなる。
2. ランクが上がったときの見た目の変化を表現しやすい。
3. 企業向けのプレゼン画面でも安っぽく見えない。

## **3-2. アバターの具体的な仕様**

| 項目  | 推奨仕様           |
| --- | -------------- |
| 頭身  | 2.5〜3頭身        |
| 顔   | シンプルで親しみやすい    |
| 目   | 少し大きめ          |
| 輪郭  | 丸みを持たせる        |
| 塗り  | 滑らかな3D風グラデーション |
| 輪郭線 | 細め、またはなし       |
| 表情  | 通常・笑顔・達成・喜び    |
| 背景  | ランク別ステージ       |
| 服装  | パーツごとに着せ替え可能   |

### **着せ替えのレイヤー構成**

これは技術的にも重要です。

```
Avatar
 ├── Shadow
 ├── Body_Base
 ├── Bottom
 ├── Shoes
 ├── Top
 ├── Head
 ├── Hair_Back
 ├── Hair_Front
 ├── Hat
 ├── Accessory
 └── Effect
```

各パーツを独立した透過PNGまたはSVGとして用意します。

おすすめは、すべて同じキャンバスサイズ、同じ基準座標で制作することです。

例えば1024×1024pxで統一し、各パーツの位置合わせを行います。

これならReact側でレイヤーを重ねるだけで着せ替えできます。

### **3-3. 画像生成用プロンプト案**

まずはベースキャラクターを作るためのプロンプトです。

A premium collectible game avatar character for a modern Japanese promotional event staffing platform.

Create a full-body cute human character with approximately 2.5-head proportions, combining premium 3D designer toy aesthetics and modern Japanese mobile game character design.

STYLE:

- Sophisticated, premium vinyl toy appearance.
- Smooth, soft 3D shading with subtle material depth.
- Rounded geometric shapes.
- Friendly, confident, approachable expression.
- High-quality professional character design.
- Modern fashion brand aesthetic.
- Not childish, not overly cartoonish.
- No excessive outlines.
- Beautiful, carefully balanced proportions.

CHARACTER:

- Neutral starter outfit: simple white sleeveless tank top and dark navy pants.
- Standing upright, facing directly forward.
- Both arms slightly separated from the torso.
- Both hands fully visible.
- Both legs clearly separated.
- Symmetrical body proportions.
- Neutral friendly smile.
- Gender-neutral base character design.

TECHNICAL REQUIREMENTS:

- Full body, centered.
- Orthographic front view.
- Fixed camera angle.
- Consistent character scale.
- Plain transparent background.
- No text, no logo, no watermark.
- Square composition.
- Character must be suitable for modular clothing and accessory replacement.

The character should look like a premium collectible figure that users would genuinely enjoy customizing and collecting.

**重要：** このプロンプトはベースキャラクター用です。

帽子・服・靴などは別々に生成し、キャラクター本体と同じ位置・角度・縮尺で制作してください。

また、画像生成だけで完璧なレイヤー位置合わせを実現するのは難しいため、最終的にはデザイナーまたは画像処理工程で位置を調整するのが確実です。

## **3-4. ランク別ステージ演出**

キャラクターそのものだけでなく、背景もランクに応じて進化させます。

[Abstract background for 3D product presentation, empty product stand](https://images.openai.com/static-rsc-4/rfNvO4PMEXxiaFKpMrJK3Cu1ZdAmxW-d0UHcJ0FCTyg356Xmd7y1Dkw89omfiiVNURWNKfkTlxhStCeNc7gJCSGgzSYDtgH7v3V9ccuXeQ2QnUqIbpouXMyJTvN_DadHXEvhLqDVjapR-AF2TCguqFTXtd11v9rQ7GTGbZoGsbkg9wG7kxHaHpSMGbOyqMV0?purpose=inline)

**D〜C：STARTER STAGE**

明るいクリーム色。シンプルなステージ。

[The Melody of Miku | Story.com](https://images.openai.com/static-rsc-4/6IIlgGU8esqI_MzetdVXaRog2vYqJn4RaDGuc4-_7x3ePSOW3yY8G0O72C6KhUzPaluym0J3vtzVNcaz00cpieuDdSQmunffitl-mtErxyZawO99nm_ei8b6hZwfJo4foOYlhTIMaBj-BDQmcSXwdGq-rZyO2sscJ3GVfq_qQnc?purpose=inline)

**B：RISING STAGE**

ティールの光。少し華やかな背景。

[心舞手游丨精灵孵化池新增合体精灵「眷恋小兽」](https://images.openai.com/static-rsc-4/vKeutGpfQWbNs66IsTGGRTqQkT1F8PXNQjtDO58nZRmnExE4ONeTbAPPNsYxh5GZJzlV195Qdm1i5bG5iJL8ThmJfvsWJbmMulIAzJ45dvAeyyQ-HxLjj_Hg_f6u0hbfVFc60mYQGId-ge2F10nYEEPSAZt_zEbeqSQtnknTqzI?purpose=inline)

**A：PREMIUM STAGE**

シャンパンゴールドの光。特別感。

[Myethos Honkai: Star Rail Gift+ Sunday (Star Rail Live Ver.) 1/8 Scale Figure – HsunnyToy](https://images.openai.com/static-rsc-4/P0KGs4Wt3ahywt3uwjaTq_pOdjFji9QEPIovL7jcYp9IcFF1qnmO34xCmv5PJl1wzh3zSdh21Eh5rpS8-1k7K9JMZ4Bq_t2-htJ7_Jk_iI8y0RLxYP8J3omZ1kursriVn94noGueCwqIer3oqQV8zKAXR3DKoZ-IChhTEOBO398?purpose=inline)

**S：ELITE STAGE**

ネイビー×ゴールド。最上位の演出。

この演出だけでも、ランクアップの価値が視覚的に伝わるようになります。

# **4. エンジニア向けデザイン実装チェックリスト**

以下は、そのままReact + Tailwind CSSの実装担当者に渡せる仕様です。

## **4-1. CSS Variables**

```
:root {
  /* CAST */
  --cast-primary: #F28C45;
  --cast-primary-dark: #D96C2B;
  --cast-secondary: #13A899;
  --cast-bg: #F6F3EC;
  --cast-surface: #FFFFFF;
  --cast-surface-alt: #FFF3E8;
  --cast-text: #202C43;
  --cast-muted: #7A8493;
  --cast-border: #E9E5DC;
  --cast-gold: #F1BC43;

  /* BUSINESS */
  --biz-primary: #17263D;
  --biz-primary-light: #263D5C;
  --biz-accent: #C6A66B;
  --biz-accent-light: #F4EBD8;
  --biz-bg: #F4F6F9;
  --biz-surface: #FFFFFF;
  --biz-text: #182438;
  --biz-muted: #748196;
  --biz-border: #E5EAF0;
  --biz-success: #159B83;

  /* COMMON */
  --radius-sm: 14px;
  --radius-md: 20px;
  --radius-lg: 28px;

  --shadow-card:
    0 4px 16px rgba(32, 44, 67, .04);

  --shadow-hover:
    0 12px 32px rgba(32, 44, 67, .09);

  --transition-base: 200ms ease;
}
```

## **4-2. Tailwind CSS設定**

CSS Variablesを利用し、画面ごとのテーマを分離します。

```
// tailwind.config.js

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],

  theme: {
    extend: {
      colors: {
        cast: {
          primary: "var(--cast-primary)",
          secondary: "var(--cast-secondary)",
          bg: "var(--cast-bg)",
          surface: "var(--cast-surface)",
          text: "var(--cast-text)",
          muted: "var(--cast-muted)",
          gold: "var(--cast-gold)",
        },

        biz: {
          primary: "var(--biz-primary)",
          accent: "var(--biz-accent)",
          bg: "var(--biz-bg)",
          surface: "var(--biz-surface)",
          text: "var(--biz-text)",
          muted: "var(--biz-muted)",
        }
      },

      borderRadius: {
        card: "20px",
        hero: "28px",
      },

      boxShadow: {
        card: "var(--shadow-card)",
        hover: "var(--shadow-hover)",
      },

      fontFamily: {
        sans: [
          "Inter",
          "Noto Sans JP",
          "sans-serif"
        ]
      }
    }
  },

  plugins: []
};
```

## **4-3. 推奨コンポーネント構成**

```
src/
├── components/
│   ├── common/
│   │   ├── RankBadge.tsx
│   │   ├── PointBadge.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── AvatarRenderer.tsx
│   │   ├── AvatarStage.tsx
│   │   └── StatCard.tsx
│   │
│   ├── cast/
│   │   ├── CastHero.tsx
│   │   ├── EquipmentSlots.tsx
│   │   ├── SpecialtyRadar.tsx
│   │   ├── SpecialtyBars.tsx
│   │   └── AchievementCard.tsx
│   │
│   ├── ranking/
│   │   ├── RankingPodium.tsx
│   │   ├── RankingList.tsx
│   │   ├── RankingItem.tsx
│   │   ├── RankingFilter.tsx
│   │   └── MyRankStickyBar.tsx
│   │
│   └── business/
│       ├── PresentationLayout.tsx
│       ├── CastTalentCard.tsx
│       ├── CastDetailPanel.tsx
│       ├── TalentFilters.tsx
│       ├── PerformanceMetrics.tsx
│       └── PricingPanel.tsx
│
├── pages/
│   ├── CastHome.tsx
│   ├── CastRanking.tsx
│   └── BusinessPresentation.tsx
│
└── styles/
    ├── tokens.css
    ├── cast.css
    └── business.css
```

## **4-4. ボタン・カードのクラス設計**

**キャスト用カード**

```
<div className="
  rounded-[20px]
  border border-[#E9E5DC]
  bg-white
  p-5
  shadow-card
  transition-all duration-200
  hover:-translate-y-1
  hover:shadow-hover
">
```

**キャスト用メインボタン**

```
<button className="
  rounded-xl
  bg-[#F28C45]
  px-6 py-3
  font-bold text-white
  shadow-md
  transition-all duration-200
  hover:bg-[#D96C2B]
  hover:-translate-y-0.5
  active:scale-[0.98]
">
  装備を変更する
</button>
```

**企業向けカード**

```
<div className="
  rounded-2xl
  border border-[#E5EAF0]
  bg-white
  p-6
  shadow-sm
  transition-all duration-200
  hover:border-[#C6A66B]
  hover:shadow-lg
">
```

**企業向けボタン**

```
<button className="
  rounded-xl
  bg-[#17263D]
  px-6 py-3
  font-semibold text-white
  transition-all duration-200
  hover:bg-[#263D5C]
">
  キャスト詳細を見る
</button>
```

## **4-5. マイクロインタラクション**

| 対象      | アニメーション    | 時間      |
| ------- | ---------- | ------- |
| カードホバー  | 2〜4px浮く    | 200ms   |
| ボタン押下   | 0.98倍      | 100ms   |
| ポイント獲得  | 数字がカウントアップ | 800ms   |
| ランクアップ  | 光＋スケール＋表示  | 1,200ms |
| プログレスバー | 左から伸びる     | 700ms   |
| アバター切替  | フェード＋スケール  | 300ms   |
| ランキング変動 | 順位がスライド    | 400ms   |
| 装備解放    | アイテム出現＋光   | 600ms   |

実装には Framer Motion を推奨します。

ただし、すべての画面にアニメーションを入れる必要はありません。

**アバター・ポイント・ランクアップという重要な体験に集中**させてください。

また、`prefers-reduced-motion` に対応し、動きを減らしたいユーザーには演出を抑制します。

# **5. 実装の優先順位**

全部を一度に変更するより、段階的に進めた方が品質を担保できます。

## **Phase 1：見た目の刷新**

最優先

- デザインシステム・カラー統一
- フォント・余白・角丸の統一
- キャストホームのヒーローエリア刷新
- ランキングTOP3の表彰台
- 管理画面のPC向けレイアウト変更\
  ## **Phase 2：体験の刷新**
- アバターの新デザイン制作
- 着せ替えパーツのレイヤー化
- ランク別ステージ背景
- ランクアップ演出
- 自分の順位固定バー\
  ## **Phase 3：営業力の強化**
- キャスト詳細プレゼン画面
- 得意商材の視覚化
- 実績データの表示
- 指名オプションのプレミアム表示
- 料金提案画面
- 商談用フルスクリーン表示\
  ## **Phase 4：品質確認**
- スマホ・タブレット・PCのレスポンシブ対応
- 実データでの表示崩れ確認
- アクセシビリティ・文字コントラスト確認
- 管理情報と企業公開情報の分離
- ローディング・空データ・エラー状態のデザイン

## **6. 最後に、私が特に重要だと考える3つの提案**

### **① アバターをサービスの顔にする**

「ソクバイ！キャスト」を開いたときに、最初に目に入るのはアバターにしてください。

キャストにとって、アバターは単なるプロフィール画像ではありません。

自分の努力が形になったものです。

装備が増える、背景が豪華になる、ランクが上がる。

この成長体験が継続利用につながります。

### **② 管理画面を「人材販売のプレゼンツール」にする**

今回のプロダクトで、事業上かなり大きな価値を生み出せる部分です。

企業担当者に対して、

「このキャストは食品・飲料の得意度が高く、福岡エリアで稼働できるSランクキャストです」

と、視覚的に説明できる。

単なる人材一覧ではなく、キャストの価値を伝える営業ツールにするべきです。

### **③ キャスト画面と企業画面のブランド体験を分ける**

キャストには「ここで働くのが楽しい」と思ってもらう。

企業には「ここに依頼すれば良いキャストを提案してもらえる」と思ってもらう。

この2つを同時に成立させることが、ソクバイ！キャストのデザインの本質です。

# **最終的な完成イメージ**

# **SOCKBUY! CAST**

## **働くを、ゲームに。実績を、価値に。**

**CAST EXPERIENCE**

# **自分のキャラクターを育てたくなる。**

着せ替え、ポイント、ランクアップ、ランキング。仕事の実績が自分の成長として見える。

**BUSINESS EXPERIENCE**

# **このキャストにお願いしたい。**

得意分野、実績、稼働条件、指名オプション。企業が納得してキャストを選べる。

**目指す状態**

キャストが使いたくなるアプリであり、企業が信頼して発注できる営業プラットフォーム。

私なら、開発の順番は **①アバター・ホーム画面 → ②ランキング → ③商談プレゼン画面** にします。

ただし、営業上の効果を早く検証したい場合は、③を①と並行して進める価値があります。

**特に、アバターの品質には妥協しないでほしいです。**

ソクバイ！キャストは、一般的な人材管理システムとは違います。キャストが自分の価値を育て、その価値を企業に届けるサービスです。

その思想をUIに落とし込めれば、単に見た目が綺麗なアプリではなく、使うこと自体に価値を感じてもらえるプロダクトになると思います。