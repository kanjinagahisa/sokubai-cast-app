# ソクバイ！ 人材（アライアンス／PRキャスト）向けWebアプリ 設計書

Dec 12, 2026 · @永冨寛治

## 0. 本書の前提と未確定事項

本アプリの背骨は2点です。1つは「ポイントは自動QRでも自己申告でもなく、管理者が承認した台帳（ledger）の記録でしか増減しない」こと。もう1つは「本名・連絡先・日当原価を、キャストや出展企業が物理的に読めない別の保管場所に置く」ことです。以降の章はすべてこの2点に従います。

### 0.1 設計の5原則

| 原則 | 本アプリでの適用 | 理由 |
| --- | --- | --- |
| 1. 入口で分ける | ログイン時にFirebase Authのカスタムクレーム（role）を確定し、キャスト用・管理者用・出展企業への提示用の3つの入口を分ける | 誰がどのデータを読めるかを、画面ではなくログインの時点で決めるため |
| 2. 道を作らない | 本名・連絡先・日当原価は `castPrivate` などの別コレクションに置き、Security Rulesでキャストと提示ページからの読み取り経路そのものを作らない | 「画面で隠す」方式は、開発者ツールや画面共有の操作ミスで漏れるため採らない |
| 3. 分岐をAIに任せない | ランク判定・不正スコアはマスタの数値と固定ロジック（Cloud Functions）で計算し、判定に使った値と基準のバージョンを毎回記録する | 後から「なぜこのランクか」を検証・再現できるようにするため |
| 4. 共有は人が選んで出す | 出展企業への提示は、管理者が選んだキャストだけを安全な項目でコピーした提示用データ（`pitchDecks`）から表示する | 本番のキャストデータを外部に直接つながないため |
| 5. ポイントは台帳でしか動かない | 累計ポイントは追記専用の `pointLedger` の合計で決まり、直接書き換えない。取り消しも「マイナスの記録」を追加して行う | 不正発覚時の没収・異議申し立て時の復元を、履歴付きで行えるようにするため |

### 0.2 用語

| 用語 | 定義 |
| --- | --- |
| キャスト | PRキャスト・アライアンス人材。本アプリの利用者 |
| 開催 | 1会場で連続した日程で行うソクバイ！の実施単位（例：ゆめタウン〇〇店 2日間） |
| 稼働（アサイン） | 1キャスト × 1開催 × 1日。日当ランクと実績レポートはこの単位で扱う |
| 実績レポート | キャストが稼働ごとに提出する実績（件数・エビデンス）。承認されるまでポイントにならない |
| 日次生産性ポイント | 1稼働の承認済み実績から計算する点数。日当ランクの判定に使う |
| 累計ポイント | 承認済みの日次生産性ポイント、ボーナス、ペナルティの台帳上の合計。総合ランクとアバター解放に使う |
| 日当ランク | 1稼働の報酬ランク（C／B／A／S）。その日の日次生産性ポイントで決まる |
| 総合ランク | 過去実績から決まるキャストのランク（S／A／B／C／D／E）。アサイン可否・指名可否に使う |
| ジャンルパラメーター | 商材ジャンル別の得意度（0〜100）と経験数 |
| アバター名 | キャスト同士・出展企業への提示で使う公開名。本名とは別に必ず設定する |
| 提示モード | 商談で出展企業に見せる表示。本名・連絡先・日当原価を含むデータを一切読み込まない |
| 指名料オプション | Sランク等のキャストを出展企業が指名する際の追加料金 |

### 0.3 実装前に決める未確定事項

次の項目は要件ファイルの時点で確定していません。本書では仮の値や両案を示し、確定値はすべて管理画面のマスタで後から変えられる設計にしています。

| # | 項目 | 現状 | 影響する章 |
| --- | --- | --- | --- |
| 1 | 日次生産性ポイントの対象指標と配点（QR読込・公式LINE登録・販売個数・体験人数など） | 未確定 | 4章・5章 |
| 2 | 日当ランクの閾値（何ポイントでBか等） | 金額は例（C 15,000円／B 20,000円／A 25,000円／S 30,000円）、閾値は未確定 | 4章 |
| 3 | 総合ランクの閾値と、新規登録者の初期ランク | 未確定（本書はDを初期値とする案） | 4章 |
| 4 | 指名料の金額と、キャストへの還元の有無・割合 | 未確定 | 4章 |
| 5 | 現場のQRを誰がどのシステムで発行・計測しているか（既存のソクバイ管理アプリ `sokubai-app.web.app` 側か） | 未確認 | 5章・6章 |
| 6 | 登録してもらう公式LINEがどのアカウントか（出展企業のものか、ProNoahのものか）と、ブロック数を取得できるか | 未確認 | 5章 |
| 7 | UTAGEから外部への登録通知の方法 | 7章で整理 | 7章 |
| 8 | 既存Firebaseプロジェクトのコレクション構成とAuthの使い方 | 未確認 | 1章・6章 |
| 9 | キャストとの契約形態（業務委託など）と利用規約・個人情報の同意文面 | 未確定 | 7章・8章 |
| 10 | 報酬の振込を本アプリで扱うか | 本書では対象外とし、日当額の算出・表示までを扱う | 4章 |
| 11 | アバター画像素材の作り方（イラスト発注か、パーツ合成か） | 未確定 | 4章・8章 |
| 12 | 出展企業の担当者に実績確認をどこまでお願いするか | 未確定 | 5章 |

## 1. プロダクト全体像とアーキテクチャ

UTAGEは「募集と登録の入口」、本アプリ（Firebase）は「実績・ランク・コミュニティ・商談提示の本体」として役割を分け、両者は招待リンク（と任意のWebhook）だけでつなぎます。ポイント・ランク・不正判定に関わる書き込みはすべてCloud Functionsだけが行い、ブラウザから直接は書けません。

&#91;embedded content: システム構成 · 外部の入口とFirebase\]

矢印はデータが流れる向きです。点線は将来の連携で、既存アプリの構成を確認してから決めます。

### 1.1 システムごとの役割分担

| システム | 役割 | 持つデータ | 持たないデータ |
| --- | --- | --- | --- |
| UTAGE | PRキャスト募集LP・登録フォーム・メール／LINE配信 | 登録時の氏名・連絡先・UTAGE上のタグやランク | 実績・ポイント・アバター |
| 本アプリ（Firebase） | キャスト登録・アバター・実績レポート・審査・ランク・ランキング・掲示板・商談提示 | キャストの公開プロフィール、非公開情報（本名・連絡先・日当原価）、実績、ポイント台帳、マスタ | 募集LPそのもの・配信履歴 |
| 既存のソクバイ管理アプリ（`sokubai-app.web.app` 等） | 開催・出展企業の管理（と想定。構成は未確認） | 開催マスタ | 本アプリのキャスト情報 |
| 公式LINE | 来場者の友だち追加先 | 友だち追加数・ブロック数 | キャスト情報 |
| 出展企業担当者 | 商談時の提示ページ閲覧、実績確認リンクへの回答 | なし（ログイン不要のトークン付きURLのみ） | 本アプリの一切のデータ |

### 1.2 Firebase構成

| サービス | 用途 | 設定方針 |
| --- | --- | --- |
| Firebase Hosting | キャスト用（スマホ）・管理者用（PC）・提示用の3サイト | マルチサイト機能で3つに分ける（サイト名案：`sokubai-cast`／`sokubai-admin`／`sokubai-pitch`）。入口ごとにビルドも分けるので、キャスト用の配布物に管理画面のコードが入らない |
| Firebase Authentication | キャスト・管理者のログイン | メールリンク認証とGoogleログイン。権限はカスタムクレーム `role` で付与（7章） |
| Cloud Firestore | 本体データベース | リージョンは `asia-northeast1`（東京）。公開用と非公開用のコレクションを分ける（6章） |
| Cloud Functions（第2世代） | ポイント・ランク・不正判定・QR受付・UTAGE受信・通知 | TypeScript、`asia-northeast1`。台帳・ランク・アラートへの書き込みはここだけ |
| Cloud Storage | 現場写真などのエビデンス、アバター素材、掲示板の画像 | エビデンスは本人と管理者だけが読める。アップロード時にFunctionsで撮影日時（EXIF）を読み、記録する |
| Firebase App Check | 正規のアプリ以外からの呼び出しを拒否 | reCAPTCHA Enterpriseを使う。QR受付の連打対策にも使う |
| Secret Manager | UTAGE受信用の秘密鍵、LINEのチャネルシークレット等 | Functionsからのみ参照 |
| Trigger Email拡張機能 | 招待・審査結果などのメール送信 | 送信サービス（SendGrid等）の選定は未確定 |
| BigQueryエクスポート | 分析・不正の傾向分析 | 拡張フェーズで導入（8章） |

### 1.3 フロントエンド構成

React + TypeScript + Vite + Tailwind CSSで作り、Next.jsは使いません。検索エンジンに載せる必要がなく、Firebase Hostingに静的ファイルとして置くのが最も単純で、運用も既存アプリと揃えやすいためです。

```
sokubai-cast-app/          … モノレポ（pnpm workspaces）
├─ apps/cast/              … キャスト用スマホUI（PWA対応）
├─ apps/admin/             … 管理者用PC UI
├─ apps/pitch/             … 出展企業への提示ページ（読み取り専用）
├─ packages/shared/        … 型定義・ランク計算・スコア計算の共通ロジック
├─ functions/              … Cloud Functions
├─ firestore.rules
├─ firestore.indexes.json
└─ storage.rules
```

ランク計算などのロジックは `packages/shared` に1か所だけ書き、Functionsと画面の「次のランクまであと何ポイント」表示の両方から使います。同じ計算を2か所に書くと、画面の表示と実際の判定がずれるためです。

### 1.4 環境と既存プロジェクトとの関係

- 環境は開発・検証・本番を別のFirebaseプロジェクトに分けます（例：`sokubai-cast-dev`／`-stg`／`-prod`）。テスト用のキャストや実績が本番に混ざる経路を最初から作らないためです。
- 古河氏の既存Firebaseプロジェクトとは、当面は別プロジェクトとし、開催マスタだけを既存側から本アプリへ一方向に同期する案を推奨します。既存アプリのSecurity Rulesに影響を与えず、本アプリの非公開情報が既存側から読める経路も作らないためです。
- 将来同じプロジェクトに統合する場合に備え、トップレベルのコレクション名は `users` のような一般的な名前を避け、すべて本アプリ固有の名前にします（6章）。統合するか同期のままにするかは、既存プロジェクトの構成を確認してから決めます（未確認）。

## 2. ユーザーロールと権限マトリクス（RBAC）

ロールは4つ（キャスト・審査担当・管理者・オーナー）と、ログインしない外部アクセス2種（提示ページ・実績確認リンク）です。本名・連絡先・日当原価は、キャストと外部アクセスからは「見えない」のではなく「読みに行く経路がない」状態にします。

### 2.1 ロール定義

| ロール | 想定する人 | 付与方法 | 主な操作 |
| --- | --- | --- | --- |
| `cast`（キャスト） | PRキャスト・アライアンス人材 | 招待リンクの受諾時にFunctionsが付与 | 実績レポート提出、アバター、ランキング閲覧、掲示板 |
| `reviewer`（審査担当） | 実績審査を任されたスタッフ | オーナーが管理画面で付与 | 実績レポートの承認・差戻し、不正アラートの確認、ペナルティの起案 |
| `admin`（管理者） | ProNoah側の管理者（永冨・古河・ゆり氏等） | オーナーが管理画面で付与 | 上記すべて＋キャスト管理、開催・アサイン、提示リンク発行、指名料、掲示板モデレーション、ポイント手動調整 |
| `owner`（オーナー） | 最終責任者 | 初回のみスクリプトで付与、以降はオーナーが付与 | 上記すべて＋マスタ編集、ロール付与、監査ログ閲覧 |
| 提示ページ（ログインなし） | 商談中の出展企業 | 管理者が発行する期限付きURL | 選ばれたキャストの公開項目の閲覧のみ |
| 実績確認リンク（ログインなし） | 開催先の出展企業担当者 | 開催終了時にFunctionsが発行する期限付きURL | 当該開催の実績件数への「確認」「相違あり」の回答のみ |

キャストの状態（審査中・有効・停止）はロールとは別に、カスタムクレーム `status` で持ちます。停止時はFunctionsがクレームを更新し、ログイン中のトークンも失効させます。

### 2.2 権限マトリクス

○＝閲覧・操作可、△＝条件付き、×＝不可（経路なし）。

| データ・操作 | キャスト本人 | 他のキャスト | 審査担当 | 管理者 | オーナー | 提示ページ | 実績確認リンク |
| --- | --- | --- | --- | --- | --- | --- | --- |
| アバター名・アバター・総合ランク・活動エリア・得意ジャンル・累計ポイント | ○ | ○ | ○ | ○ | ○ | △ 管理者が選んだキャストのみ | △ 当該開催のアバター名のみ |
| 本名 | ○ | × | ○ | ○ | ○ | × | × |
| 連絡先（電話・メール・住所） | ○ | × | × | ○ | ○ | × | × |
| 日当額・日当ランク（実額） | △ 自分の分のみ | × | × | ○ | ○ | × | × |
| 指名料・出展企業への請求額 | × | × | × | ○ | ○ | △ 料金表として表示する項目のみ | × |
| 実績レポートの作成・提出 | ○ 自分の稼働のみ | × | × | × | × | × | × |
| 実績レポートの閲覧 | ○ 自分の分のみ | × | ○ | ○ | ○ | × | × |
| 実績レポートの承認・差戻し | × | × | ○ | ○ | ○ | × | × |
| 不正スコア・不正アラート | × | × | ○ | ○ | ○ | × | × |
| ペナルティ | △ 自分への通知と異議申し立て | × | △ 起案のみ | ○ 決定 | ○ | × | × |
| ポイント台帳 | △ 自分の分の閲覧 | × | ○ 閲覧 | ○ 手動調整（理由必須） | ○ | × | × |
| 掲示板の投稿・コメント・リアクション | ○ | ○ | ○ | ○ | ○ | × | × |
| 掲示板のモデレーション（削除・固定） | × | × | × | ○ | ○ | × | × |
| 提示リンクの発行・失効 | × | × | × | ○ | ○ | × | × |
| マスタ設定 | × | × | × | △ 閲覧のみ | ○ 編集 | × | × |
| ロール付与 | × | × | × | × | ○ | × | × |
| 監査ログ | × | × | × | × | ○ | × | × |

「不正スコア」をキャスト本人にも見せないのは、どの数値で検知しているかが伝わると、検知を避ける水増しが起きるためです。本人には審査結果と差戻し理由だけを伝えます。

### 2.3 本名・原価の秘匿設計

1. **保管場所を分ける**：公開してよい項目は `casts/{castId}`、本名・連絡先は `castPrivate/{castId}`、日当額は `assignmentPay/{assignmentId}` に分けます。1つの文書の中で「一部のフィールドだけ隠す」ことはFirestoreではできないため、文書ごと分けるのが唯一の確実な方法です。
2. **非公開情報はFunctions経由でしか読まない**：`castPrivate` はSecurity Rulesでクライアントからの読み取りを全員不可にし、管理者も呼び出し関数 `getCastPrivate` 経由で読みます。関数が「誰がいつ誰の本名を見たか」を監査ログに残します。Firestoreは読み取りの記録を残せないため、この形にしています。
3. **提示ページは別のデータだけを読む**：提示ページは `pitchDecks/{deckId}` だけを読みます。この文書は管理者が選んだキャストの公開項目だけを、発行時点でコピーしたものです。本番の `casts` や `castPrivate` を読む経路は提示ページのコードにもRulesにも存在しません。
4. **管理画面の「提示モード」も同じデータを使う**：管理画面で提示モードに切り替えると、画面は提示ページと同じ部品で `pitchDecks` を表示します。管理者の画面に本名を読み込んだまま「表示だけ隠す」ことはしないので、画面共有中に誤って本名が映ることがありません。
5. **アバター名の入力チェック**：アバター名は全体で重複不可です。登録時にFunctionsが本名（姓・名・読み）を含んでいないか、NGワードを含んでいないかを確認します。
6. **掲示板での連絡先の書き込みを止める**：電話番号・メールアドレス・LINE ID・SNSアカウントらしい文字列を含む投稿は、公開前に保留にして管理者の確認待ちにします。個人情報の流出と、キャスト同士の外部での直接取引を防ぐためです。
7. **ストレージも同じ考え方**：エビデンス写真は `evidence/{castId}/...` に置き、本人と審査担当以上だけが読めます。アバター素材は全員が読めます。

## 3. 画面一覧・画面遷移・主要UI仕様

キャスト向けはスマホ専用のPWA（16画面）、管理者向けはPC専用のWebアプリ（18画面）、提示ページは1画面です。キャスト向けは下部タブ5つで全画面に2タップ以内で届く構成にします。

### 3.1 キャスト向け画面一覧（スマホ）

| ID | 画面 | 主な内容 |
| --- | --- | --- |
| C-01 | 招待受諾・ログイン | 招待リンクから開く。メールリンクまたはGoogleでログイン |
| C-02 | 初回登録（オンボーディング） | 規約・個人情報の同意 → アバター名 → 初期アバター（白タンクトップ）表示 → 活動エリア → 得意ジャンルの自己申告 → 完了 |
| C-03 | ホーム | アバター、アバター名、総合ランク、累計ポイント、次のアイテム解放までの残りポイント、次の稼働、未提出レポートの警告、お知らせ |
| C-04 | 稼働予定・稼働詳細 | 自分のアサイン一覧。詳細に会場・日時・出展企業名・商材ジャンル・自分専用QR |
| C-05 | 実績レポート入力 | 稼働ごとの実績件数、現場写真、コメント、虚偽申告がないことの確認 |
| C-06 | レポート履歴・審査状況 | 提出済み・審査中・承認・差戻しの一覧と差戻し理由 |
| C-07 | アバター着せ替え | カテゴリ別のアイテム一覧、未解放アイテムの解放条件、装備と保存 |
| C-08 | ランキング | 総合／ジャンル別、月間／累計、エリア絞り込み |
| C-09 | キャスト一覧・プロフィール | 他キャストのアバター・ランク・エリア・ジャンルのレーダーチャート・累計ポイント |
| C-10 | 掲示板（スレッド一覧） | カテゴリ別スレッド、固定投稿が上 |
| C-11 | スレッド詳細 | コメント、リアクション、通報 |
| C-12 | 投稿作成 | タイトル・本文・画像・カテゴリ |
| C-13 | マイページ | 自分のレーダーチャート、稼働履歴、日当履歴、ポイント台帳、バッジ |
| C-14 | 設定 | 通知設定、登録情報の確認・変更申請、規約 |
| C-15 | お知らせ・ペナルティ通知 | 運営からの通知、ペナルティ内容と異議申し立てフォーム |
| C-16 | ランク・ルール説明 | 日当ランク・総合ランクの仕組み、禁止行為 |

### 3.2 キャスト向け画面遷移

- 初回：C-01 招待受諾 → C-02 初回登録 → C-03 ホーム
- 2回目以降：C-01 ログイン → C-03 ホーム
- 下部タブ（常時表示）
  - ホーム（C-03）→ お知らせ（C-15）、ルール説明（C-16）、着せ替え（C-07）
  - 稼働（C-04）→ 実績レポート入力（C-05）→ 提出完了 → レポート履歴（C-06）
  - ランキング（C-08）→ プロフィール（C-09）
  - 掲示板（C-10）→ スレッド詳細（C-11）、投稿作成（C-12）
  - マイページ（C-13）→ 着せ替え（C-07）、設定（C-14）、レポート履歴（C-06）
- 通知からの直接遷移：未提出レポート → C-05、差戻し → C-06、アイテム解放 → C-07、ペナルティ → C-15

### 3.3 管理者向け画面一覧（PC）

| ID | 画面 | 主な内容 | 使えるロール |
| --- | --- | --- | --- |
| A-01 | ログイン | Googleログイン（ProNoahのドメインに限定） | 全管理ロール |
| A-02 | ダッシュボード | 審査待ち件数、未対応アラート件数、今週の開催、新規登録者 | 全管理ロール |
| A-03 | キャスト検索 | エリア・総合ランク・ジャンル・指名可否・稼働可能日で絞り込み。初期表示は公開項目のみ | admin以上 |
| A-04 | キャスト詳細 | 公開項目、実績、台帳。「本名・連絡先を表示」ボタンで非公開情報を取得（監査ログに記録） | admin以上（本名のみreviewerも可） |
| A-05 | 提示リンク作成・提示モード | キャスト選択 → 表示項目の確認 → 有効期限 → 発行。全画面の提示モード | admin以上 |
| A-06 | 開催管理 | 開催の一覧・作成、会場・日程・出展企業・商材ジャンル・営業時間 | admin以上 |
| A-07 | アサイン管理 | 開催×日×キャストの割り当て。下限ランク・重複稼働・指名の確認 | admin以上 |
| A-08 | 実績承認キュー | 審査待ちレポートを不正スコアの高い順に表示し、承認・一部承認・差戻し | reviewer以上 |
| A-09 | 不正アラートキュー | アラート一覧、根拠データ、対応記録 | reviewer以上 |
| A-10 | ペナルティ管理 | 起案・決定・異議申し立ての処理 | 起案はreviewer、決定はadmin以上 |
| A-11 | 指名料オプション管理 | 指名受付中のキャスト、仮押さえ、確定、指名料の記録 | admin以上 |
| A-12 | ポイント台帳・手動調整 | キャスト別の台帳、理由付きの手動加減算 | 閲覧reviewer以上、調整admin以上 |
| A-13 | 掲示板モデレーション | 通報・保留中の投稿、削除、固定、投稿停止 | admin以上 |
| A-14 | マスタ設定 | 総合ランク基準・下限ランク・日当ランク・指名料・実績指標と配点・アバター解放条件・不正判定しきい値 | 編集owner、閲覧admin |
| A-15 | アバターアイテム管理 | アイテム登録、画像アップロード、解放条件の紐付け | admin以上 |
| A-16 | 招待・UTAGE取込 | UTAGE登録者の取込状況、招待の再送、手動招待 | admin以上 |
| A-17 | 管理者ユーザー・ロール管理 | ロールの付与・剥奪 | owner |
| A-18 | 監査ログ | 本名閲覧・マスタ変更・ロール変更・手動調整の履歴 | owner |

提示ページ（P-01）は1画面のみで、選ばれたキャストのカードを並べて表示します。ログインもメニューもありません。

### 3.4 主要画面のUI仕様

**C-03 ホーム**

- 画面上半分にアバターを大きく表示し、その下にアバター名と総合ランクのバッジを置きます。
- 「次のアイテム解放まであと〇〇pt」の進捗バーと、「次の総合ランクに必要な条件」のチェックリスト（例：累計ポイント・稼働日数・評価）を表示します。
- 未提出の実績レポートがあるときは、最上部に赤帯で「〇月〇日の実績レポートが未提出です（締切：〇日23:59）」と出します。

**C-05 実績レポート入力**

- 提出できるのは、自分にアサインされていて締切（初期値：稼働翌日23:59、マスタで変更可）を過ぎていない稼働だけです。
- QR読込数・公式LINE登録数のように**システムで数えられる指標は入力欄を作らず**、「システム記録（参考）」として読み取り専用で表示します。自己申告で水増しできる余地をなくすためです。
- 販売個数・体験人数など、システムで数えられない指標だけを数値で入力します。指標の種類はマスタで開催ごとに選べます。
- 現場写真は最低枚数（初期値2枚、マスタで変更可）を必須にし、アプリ内カメラでの撮影を推奨します。
- 送信前に「虚偽の申告はポイント没収・ランク降格の対象です」への同意チェックを必須にします。
- 送信後は編集できません。修正は差戻し後の再提出だけです。

**C-07 アバター着せ替え**

- 上にアバターのプレビュー、下にカテゴリタブ（トップス・アウター・帽子・アクセサリー・背景）を置きます。
- 未解放アイテムは鍵付きのグレー表示にし、タップすると「あと1,200ptで解放」「バッジ〇〇の獲得で解放」のように条件を表示します。

**C-08 ランキング／C-09 プロフィール**

- 1行に順位・アバターの顔部分・アバター名・総合ランク・活動エリア・ポイントを表示し、自分の行は画面下に固定表示します。
- プロフィールには商材ジャンルのレーダーチャートを表示します。経験数が少ないジャンルは点線で描き、「データ不足」と表示します（4.3参照）。

**C-10〜C-12 掲示板**

- カテゴリは「ノウハウ」「質問」「雑談」「運営からのお知らせ」の4つから始めます。お知らせへの投稿は管理者のみです。
- リアクションは「いいね」「なるほど」「ありがとう」の3種類にします。ノウハウ投稿に「なるほど」が一定数付くと、投稿者にバッジを付与できます（4.4参照）。
- 全投稿に「通報」ボタンを付けます。

**A-05 提示モード**

- 管理画面の右上に「クライアント提示モード」の切替を置きます。切り替えると全画面になり、選んだキャストのカードだけが表示されます。
- カードの表示項目は、アバター・アバター名・総合ランク・累計実績（稼働日数・累計ポイント）・得意ジャンル上位3つとレーダーチャート・活動エリア・指名可否と指名料です。
- 提示モードの終了には確認ダイアログを出します。画面共有中に誤って管理画面に戻るのを防ぐためです。

**A-08 実績承認キュー**

- 一覧は不正スコアの高い順に並べ、列は「提出日時・アバター名・開催・申告値・システム記録・会場平均との比・不正スコア・アラート」です。
- 行を開くと右側に詳細パネルを出し、写真（撮影日時つき）・同じ開催の他キャストとの比較・出展企業担当者の確認結果を並べます。
- 操作は「承認」「件数を修正して承認」「差戻し（理由必須）」「保留してアラート化」の4つです。

**A-14 マスタ設定**

- 変更は「下書き → 差分の確認 → 適用開始日を指定して公開」の順で行い、過去の版はすべて残します。
- ランク判定・ポイント計算は、その時点で有効だった版の番号を結果と一緒に記録します（4章・6章）。

### 3.5 UIの共通方針

- キャスト向けは幅375px基準、タップ領域は44px以上、ホーム画面への追加（PWA）に対応します。
- 管理者向けは幅1280px以上を前提とし、一覧はすべて並べ替えと絞り込み、CSV出力に対応します。
- 本名・連絡先・日当額を表示する欄には共通の「非公開」ラベルを付け、画面上で公開項目と見分けられるようにします。

## 4. ランク・スコア・ゲーミフィケーション設計

日当ランクは「その日の承認済み実績」だけで決まり、総合ランクは「過去の実績の積み上げ」で決まります。2つは計算元も確定タイミングも別で、日当ランクが高い日があっても総合ランクはすぐには上がりません。本章の数値はすべてプロトタイプ用の仮値で、確定値はマスタで設定します。

### 4.1 日当ランクと総合ランクの違い

| 項目 | 日当ランク | 総合ランク |
| --- | --- | --- |
| 段階 | C／B／A／S | S／A／B／C／D／E |
| 単位 | 1稼働（1キャスト×1開催×1日） | キャスト |
| 計算元 | その稼働の日次生産性ポイント | 台帳の実績ポイント累計・稼働日数・直近の実績・ペナルティ |
| 確定 | 実績レポートの承認時 | 毎日深夜の再計算（Functionsの定期実行） |
| 影響 | その日の日当額 | 通常案件へのアサイン可否、指名料オプションの対象可否、ランキング表示 |
| 公開範囲 | 本人と管理者のみ（金額を含むため） | 全キャストと提示ページ |

### 4.2 日次生産性ポイントと日当ランク

1稼働の日次生産性ポイントは、承認済みの指標ごとの件数に配点を掛けて足し、会場係数を掛けたものです。

```latex
P_{day} = k_{v} \times \sum_{m} w_{m} \times c_{m}
```

| 記号 | 意味 | 設定場所 |
| --- | --- | --- |
| c\_m | 指標mの承認済み件数 | 審査で確定 |
| w\_m | 指標mの配点 | マスタ（指標と配点） |
| k\_v | 会場係数。来場者数が大きく違う会場どうしを公平に比べるための補正（初期値1.0） | マスタ（会場区分ごと） |

指標と配点の基準値は次のとおりです（2026-12-11 アライアンス向け資料ベース・2026-12-13 永冨寛治さん確定。※12/8決定どおり定期便・サブスク5ptは採用しない）。

| 指標 | 数え方 | 配点（確定ベース） |
| --- | --- | --- |
| 商品販売（〜3,000円） | 自己申告＋出展企業確認 | 1pt |
| 商品販売（3,001〜10,000円） | 自己申告＋出展企業確認 | 2pt |
| 商品販売（10,001〜30,000円） | 自己申告＋出展企業確認 | 4pt |
| 商品販売（30,001円〜） | 自己申告＋出展企業確認 | 8pt |
| 専用QR遷移 | システム記録。同一端末の同日2回目以降は数えない | 0.2pt |
| 公式LINE有効登録 | 登録後、確認時点（初期値24時間後）でブロックされていない件数。取得できない場合は5章の代替手段 | 0.5pt |

日当ランクは、日次生産性ポイントがマスタのしきい値以上かどうかで決めます（12/11アライアンス向け資料ベース・Cランク15,000円確定）。

| 日当ランク | 日当額（最新ベース） | しきい値（確定ベース） |
| --- | --- | --- |
| S | 30,000円 | 80pt以上 |
| A | 25,000円 | 50〜79pt |
| B | 20,000円 | 25〜49pt |
| C | 15,000円 | 25pt未満（最低ランク） |

- 判定結果は `assignmentPay` に、使ったポイント・しきい値・マスタの版番号と一緒に保存します。後から「なぜこの日はBだったか」を説明できるようにするためです。
- 差戻し中の稼働は日当ランクを確定しません。締切までに再提出されなかった場合はCで確定します（マスタで変更可）。
- 不正発覚で承認を取り消した場合は、日当ランクも再計算します。すでに支払った後の扱い（返金請求の有無）は運用ルールで決めます（未確定）。

### 4.3 累計ポイントと総合ランク

台帳 `pointLedger` の記録は4種類に分け、総合ランクとアバター解放で使う範囲を変えます。掲示板の投稿などのボーナスで総合ランクが上がると、販売力と関係なくランクを稼げてしまうためです。

| 種類 | 例 | 総合ランクに使う | アバター解放に使う |
| --- | --- | --- | --- |
| `performance`（実績） | 実績レポート承認による日次生産性ポイント | ○ | ○ |
| `bonus`（ボーナス） | 初回稼働、出展企業からの高評価、ノウハウ投稿 | × | ○ |
| `penalty`（ペナルティ） | 不正による没収 | ○（減算） | ○（減算） |
| `adjustment`（手動調整） | 管理者による理由付きの加減算 | ○ | ○ |

総合ランクは、下の条件を**すべて**満たす最も高いランクです（仮値、未確定事項3）。

| 総合ランク | 実績累計（performance＋penalty＋adjustment） | 承認済み稼働日数 | 直近90日の平均日次pt | 直近180日のペナルティ | 通常案件 | 指名 |
| --- | --- | --- | --- | --- | --- | --- |
| S | 5,000pt以上 | 30日以上 | 100pt以上（日当A相当） | なし | 可 | 対象 |
| A | 2,500pt以上 | 15日以上 | 60pt以上（日当B相当） | なし | 可 | 対象外（マスタで変更可） |
| B | 1,000pt以上 | 6日以上 | 条件なし | 条件なし | 可 | 対象外 |
| C | 300pt以上 | 2日以上 | 条件なし | 条件なし | 可 | 対象外 |
| D | 登録完了（初期ランク） | 0日 | 条件なし | 条件なし | 可（下限ランクの初期値をDとする） | 対象外 |
| E | ペナルティ決定による降格のみ | ― | ― | ― | 不可 | 対象外 |

- **上がるとき**：毎日の再計算で条件を満たした時点で上がります。
- **下がるとき**：「直近90日の平均」の条件を2回連続（初期値30日おきの判定）で満たさなかった場合に1段階だけ下がります。一度の不調ですぐ下がると、やる気を削ぐためです。
- **Eランク**：自動では落ちません。管理者がペナルティを決定したときだけEになり、解除日もペナルティで決めます（5.5参照）。
- **アサイン下限**：通常案件にアサインできる最低ランクはマスタ `minAssignableRank` で決め、開催ごとに上書きできます（例：大型商業施設はC以上）。
- 判定結果は `rankHistory` に、判定日・各条件の値・マスタの版番号と一緒に保存します。

### 4.4 商材ジャンル別パラメーター

ジャンルは「食品・飲料」「健康グッズ」「美容・コスメ」「家電・ガジェット」「サービス案内」の5つから始め、マスタで追加できます。各ジャンルの得意度は、「同じ日・同じ会場の平均と比べてどれだけ取れたか」を、経験数が少ないうちは50（平均）に寄せて計算します。

```latex
r_{g} = \frac{\sum P_{day}(\text{own}, g)}{\sum \bar{P}_{day}(\text{same event-day}, g)}, \quad raw_{g} = \min(100, 50 \times r_{g}), \quad score_{g} = 50 + (raw_{g} - 50) \times \min\left(1, \frac{n_{g}}{N_{0}}\right)
```

| 記号 | 意味 |
| --- | --- |
| n\_g | ジャンルgの承認済み稼働数 |
| r\_g | 自分のポイント合計を、同じ開催・同じ日の全キャスト平均の合計で割った値（1.0が平均並み）。同じ日に他のキャストがいない場合は、そのジャンルの直近180日の全体平均を使う |
| N0 | 得意度を信頼するのに必要な稼働数（初期値5、マスタで変更可） |
| score\_g | 0〜100の得意度。レーダーチャートに描く値 |

- **表示の区分**：score\_gが70以上は「得意」、35以下は「苦手」、n\_gが3未満は「データ不足」として点線で描きます。
- **自己申告との分離**：初回登録時の自己申告は「本人の希望ジャンル」として別に保存し、実績のレーダーチャートには混ぜません。商談で見せる数字を実績だけにするためです。
- 平均と比べる理由は、会場や日によって来場者数が大きく違うためです。件数そのもので比べると、混む会場に入った人ほど得意に見えてしまいます。

### 4.5 アバター解放テーブル（案）

アバターはパーツを重ねて表示します（背景 → 体 → トップス → アウター → アクセサリー → 帽子の順）。保存時にFunctionsが1枚の画像に合成して `avatars/{castId}/current.png` に置き、ランキングや提示ページはその画像を使います。

| アイテム | カテゴリ | 解放条件（仮） |
| --- | --- | --- |
| ダサい白タンクトップ | トップス | 登録完了（初期装備） |
| 無地Tシャツ | トップス | 累計100pt |
| ソクバイ！ロゴTシャツ | トップス | 初回稼働の承認 |
| キャップ | 帽子 | 累計500pt |
| ショッピングモール背景 | 背景 | 承認済み稼働10日 |
| デニムジャケット | アウター | 累計1,000pt |
| サングラス | アクセサリー | いずれかのジャンルの得意度が70以上 |
| ノウハウ博士メガネ | アクセサリー | 掲示板で受け取った「なるほど」累計50 |
| レザージャケット | アウター | 累計3,000pt |
| ゴールドネックレス | アクセサリー | 総合ランクA到達 |
| ステージ背景 | 背景 | 総合ランクS到達 |
| 王冠 | 帽子 | 月間総合ランキング1位（翌月末まで着用可） |

- 累計ポイントで解放したアイテムは、ポイントが減っても通常は失いません。ただし不正による没収で条件を下回った場合は再ロックします。
- 解放条件はマスタ `avatarUnlockRules` に「種類（累計pt・稼働日数・ランク・ジャンル得意度・バッジ・ランキング順位）＋しきい値」の形で持ち、コードを変えずに追加できます。

バッジは解放条件にもプロフィール表示にも使います。初期案は「初稼働」「稼働10日」「稼働50日」「期限内提出10回連続」「ジャンル得意（ジャンルごと）」「ノウハウ共有」です。

### 4.6 指名料オプション

- **指名の対象**：総合ランクがマスタ `nominationEligibleRanks`（初期値S）に含まれ、本人が「指名を受け付ける」をオンにしていて、直近180日にペナルティがないキャストです。
- **料金**：1日あたりの指名料をランクごとにマスタ `nominationFees` で持ちます（金額は未確定事項4）。将来は「ジャンル指名（得意ジャンルの指定）」も同じ仕組みで追加できます。
- **キャストへの還元**：マスタ `nominationCastShare` を設定した場合だけ、`assignmentPay` に指名手当として加算します（有無・割合は未確定）。
- **流れ**：商談で提示 → 出展企業が指名を希望 → 管理者が仮押さえ（有効期限の初期値72時間）→ 契約確定 → 指名付きアサイン作成 → 稼働 → 完了。期限切れ・キャンセルで仮押さえは自動解除します。
- **二重予約の防止**：仮押さえとアサインはどちらも `castSchedules/{castId}_{yyyymmdd}` をトランザクションで作成し、すでにあれば失敗させます。
- **提示ページでの空き状況**：指名対象キャストは、提示ページに「空き／埋まり」だけを表示します。どこの開催に入っているかは表示しません。

## 5. 不正防止（Anti-Fraud）詳細設計

不正対策は「数えさせない」「気づく」「人が決める」の3段で行います。システムで数えられるものはキャストに申告させず、数え方そのものを重複しない形にします。そのうえで異常をスコア化して審査に回し、ポイントの没収やランク降格は必ず人が根拠を確認して決めます。自動判定だけで罰することはしません。

### 5.1 実績が確定するまでの流れ

&#91;embedded content: 実績レポートの流れ · 判断1か所、差戻し1か所\]

承認後に不正がわかった場合は、台帳に同じ点数のマイナスを記録して「承認取消」にします（元の記録は消しません）。

| 状態 | 意味 | 次に進む条件 |
| --- | --- | --- |
| `draft`（下書き） | キャストが入力中 | キャストが提出 |
| `submitted`（提出済み） | 提出直後。Functionsが自動チェックを実行 | 自動チェック完了 |
| `in_review`（審査待ち） | 不正スコアが保留ライン未満 | 審査担当が承認・一部承認・差戻し |
| `on_hold`（保留） | 不正スコアが保留ライン以上。アラートを起票 | 調査のうえ管理者が承認・却下 |
| `returned`（差戻し） | 理由付きでキャストに戻した | 締切までに再提出 |
| `approved`（承認） | 件数が確定し、台帳に記録済み | 不正発覚時のみ `revoked` へ |
| `rejected`（却下） | ポイントにしない | ペナルティ起案の対象になりうる |
| `revoked`（承認取消） | 承認後に不正が判明し、台帳にマイナスを記録 | ― |

公式LINEの有効登録数のように、確認に時間がかかる指標がある開催では、確認時刻（初期値は登録の24時間後）を過ぎてから審査待ちにします。

### 5.2 QR計測の仕組み

現場のQRがどのシステムで発行されているかは未確認です（未確定事項5）。本書では本アプリでQRを発行する前提で設計し、既存の仕組みがある場合はその記録を取り込む形に置き換えます。

1. **キャストごと・開催ごとにQRを分ける**：QRのURLは `https://<キャスト用サイト>/q/{qrToken}` とし、`qrToken` から稼働（どのキャストの、どの開催の、どの日か）を特定します。実績の付け替えはこれで起きなくなります。
2. **読込はFunctionsが記録してから転送する**：Hostingの転送設定で `/q/**` をFunctions `qrScan` に渡し、記録したあと公式LINEの友だち追加URLへ転送します。転送にかかる時間は未確認のため、プロトタイプで実機測定します（8章）。
3. **記録する項目**：日時、IPアドレスのハッシュ値（秘密の値を混ぜて変換し、元のIPは保存しない）、ブラウザ情報のハッシュ値、端末ID（初回読込時に発行する推測できない値をCookieに保存）、数えたかどうかとその理由。
4. **数え方**：同じ稼働の中で、同じ端末IDからの読込は1回だけ数えます。営業時間外（前後30分を除く、初期値）の読込は数えません。
5. **キャスト本人の端末を見分ける**：QRの転送先とキャスト用アプリを同じドメインに置くと、キャストがアプリにログインした端末の端末IDと、QR読込の端末IDを照合できます。一致した読込は数えず、アラートを起票します。
6. **限界の明記**：シークレットモードやCookie削除で端末IDは変わります。また商業施設のWi-Fiや携帯回線では、別の人でも同じIPになります。そのため端末IDとIPは「数えない根拠」には使いますが、IPだけを理由に不正と断定はしません。

### 5.3 公式LINEの即時ブロック率

登録してもらう公式LINEがどのアカウントで、どこまでデータを取れるかは未確認です（未確定事項6）。取れるデータに応じて2つの方法を用意します。

| 方法 | 使える条件 | 取り方 | ブロック率の単位 |
| --- | --- | --- | --- |
| A：自動取得 | ProNoahがMessaging APIのWebhookを設定できるアカウント | 友だち追加・ブロックのイベントをFunctionsで受け取り、`lineEvents` に記録 | 開催・日ごと。その日の担当キャストが1人ならキャスト単位 |
| B：手入力 | Webhookを設定できない（出展企業のアカウントなど） | 開催の翌日以降に、出展企業または管理者がLINE公式アカウントの分析画面にある日別の友だち追加数・ブロック数を管理画面に入力（分析画面の項目は要確認） | 開催・日ごと |

```latex
BlockRate = \frac{\text{blocks within check window}}{\text{follows on the event day}}
```

ブロック率がマスタのしきい値（初期値30%）を超えるか、全開催平均の2倍を超えた開催・日はアラートを起票します。1日に複数のキャストがいる場合は開催単位のアラートとし、各キャストのQR読込の偏りと合わせて審査担当が判断します。

### 5.4 不正手口と対策の一覧

しきい値はすべて初期値で、マスタ `fraudRules` から変更できます。

| # | 想定される手口 | システムでの対策 | 運用での対策 | アラート条件（初期値） |
| --- | --- | --- | --- | --- |
| 1 | 同じ人が何度もQRを読み込む | 同じ稼働の中で同じ端末IDは1回しか数えない | ― | 同じ端末IDから同じ日に3回以上 |
| 2 | 友人・知人を呼んで大量に読ませる | 短時間の集中、同じIPでの端末IDの多発、会場平均との乖離を検知 | 出展企業担当者による件数確認、抜き打ちの現場確認 | 5分間に10件以上／同じIPハッシュで端末ID5種以上／会場・日の平均の3倍以上 |
| 3 | 公式LINEに登録させてすぐブロックさせる | 5.3のブロック率を開催・日ごとに計算し、有効登録だけを点数にする | 禁止行為として規約に明記 | ブロック率30%超、または全体平均の2倍超 |
| 4 | キャストが自分の端末で読み込む | アプリにログインした端末IDとQR読込の端末IDを照合 | ― | 一致したら1件でもアラート |
| 5 | 営業時間外・別の日に読み込む | 開催の営業時間外の読込を数えない | ― | 時間外の読込が10件以上 |
| 6 | 販売数・体験人数などの自己申告を盛る | 会場・日の平均、出展企業の確認結果との差を計算 | 出展企業担当者確認リンク | 出展企業確認との差が20%超／会場平均の3倍以上 |
| 7 | 現場写真を使い回す・別の日の写真を出す | 写真の撮影日時（EXIF）と稼働日を照合、画像の類似度（知覚ハッシュ）で過去の写真との重複を検知 | ― | 撮影日が稼働日と違う／過去の写真とほぼ同一 |
| 8 | 同じ会場の他のキャストの実績を自分の分にする | QRをキャストごとに分ける。自己申告の開催合計を出展企業の確認合計と照合 | 出展企業担当者確認リンク | 開催の申告合計が確認合計を20%超えて上回る |
| 9 | アカウントを貸し借りする・別人が稼働する | 同じ端末で複数キャストがログインした記録を検知 | アサイン時の本人確認、現場での確認 | 同じ端末IDで2人以上のキャストがログイン |
| 10 | 同じ日に複数の開催に出たと申告する | `castSchedules` の予約で1日1稼働に制限 | ― | 作成時点で失敗させる（アラート不要） |
| 11 | 出展企業担当者確認リンクに自分で回答する | 確認リンクは管理者が登録した担当者の連絡先にだけ送り、1回限り有効にする。回答時の端末IDを記録 | ― | 回答した端末IDがキャストの端末IDと一致 |
| 12 | 掲示板で不正の手口を共有する・外部での直接取引に誘う | 連絡先らしい文字列やNGワードを含む投稿を保留にする | 通報への対応、投稿停止 | 通報3件以上で自動的に非表示にし、管理者確認へ |

### 5.5 不正スコア

提出時と、確認時刻を過ぎたとき（LINEのブロック数などが揃ったとき）の2回、Functionsが不正スコアを計算します。スコアは当てはまった項目の重みの合計で、上限は100です。

| 項目 | 重み（仮） |
| --- | --- |
| キャスト本人の端末からの読込（#4） | 60 |
| 確認リンクへの本人回答（#11） | 60 |
| 写真が過去の写真とほぼ同一（#7） | 40 |
| 出展企業確認との差が20%超（#6・#8） | 30 |
| 短時間の集中・同じIPでの端末ID多発（#2） | 25 |
| ブロック率がしきい値超（#3） | 25 |
| 会場・日の平均の3倍以上（#2・#6） | 20 |
| 写真の撮影日が稼働日と違う、または撮影日時なし（#7） | 15 |
| 同じ端末で複数キャストがログイン（#9） | 30 |

| スコア | 扱い |
| --- | --- |
| 0〜29 | 通常の審査待ち |
| 30〜59 | 審査待ち。審査画面に根拠を強調表示し、承認時に確認コメントを必須にする |
| 60以上 | 保留にしてアラートを起票。承認は管理者以上だけができる |

スコアを計算するたびに、当てはまった項目・そのときの実測値・しきい値・マスタの版番号を `reports.fraudSignals` に保存します。結果の点数だけを保存すると、後から「なぜ保留になったか」を検証できないためです。

### 5.6 ペナルティとランク降格のフロー

| 段階 | 内容 | 主な対象 |
| --- | --- | --- |
| 1. 注意 | 記録のみ。本人に通知 | 軽微な申告ミス |
| 2. 警告 | 該当分の承認取消（台帳にマイナスを記録） | 根拠のある水増し |
| 3. ポイント没収＋指名停止 | 該当分に加えてマスタで決めた点数を没収し、一定期間は指名の対象外 | 繰り返しの水増し |
| 4. Eランク降格 | 期間を決めてEランクにし、通常案件にアサインしない。ランキングからも外す | 組織的な不正、サクラの手配 |
| 5. 契約解除 | アカウントを停止 | 重大な不正、規約違反 |

1. 審査担当がアラートを調査し、根拠を添えてペナルティを起案します。
2. 本人にペナルティ案と根拠の概要を通知し、弁明の期間（初期値7日）を設けます。検知の方法そのものは伝えません。
3. 管理者が弁明を確認して決定します。決定と同時に、Functionsが台帳へのマイナス記録・総合ランクの変更・アカウント状態の変更を1つの処理で行います。
4. 本人は1回だけ異議を申し立てられます。異議はオーナーが審査し、取り消す場合は台帳にプラスを記録して元に戻します。
5. Eランクの期間が終わると、毎日の再計算で通常の条件に従ったランクに戻ります。

### 5.7 抑止と個人情報への配慮

- 禁止行為と処分は利用規約と C-16 に明記し、初回登録で同意を取ります。「実績はすべて審査で確認している」ことは伝え、具体的な検知方法は伏せます。
- ランキング上位と指名対象のキャストは、スコアに関係なく一定割合（初期値10%）を抜き打ちで詳しく確認します。
- 来場者の端末にCookieを保存するため、QRの転送前に表示する案内や出展企業のプライバシーポリシーとの関係を確認する必要があります。法令面の扱いは未確認のため、本番前に確認します（8章）。
- IPアドレスは秘密の値を混ぜたハッシュ値だけを保存し、QR読込の個別記録は180日（初期値）で削除して集計値だけを残します。

## 6. Firestoreデータモデル設計

コレクションは「誰が読んでよいか」で分け、同じ文書に公開項目と非公開項目を混ぜません。Firestoreのセキュリティルールは文書単位でしか読み取りを許可・拒否できないため、隠したい項目は必ず別の文書に置きます。ポイント・ランク・審査・不正判定に関わるコレクションへの書き込みは、すべてCloud Functions（Admin SDK）だけが行います。

### 6.1 コレクション一覧

| コレクション | 文書ID | 中身 | 読める人 | 書く人 |
| --- | --- | --- | --- | --- |
| `casts` | castId（＝Auth uid） | 公開プロフィール | キャスト・スタッフ | Functions |
| `castPrivate` | castId | 本名・連絡先・UTAGE連携情報・同意記録 | なし（Functions経由のみ） | Functions |
| `castInventory` | castId | 解放済みアバターアイテム | 本人・スタッフ | Functions |
| `invites` | ランダムID | 招待トークンのハッシュ・送付先・期限 | なし | Functions |
| `events` | eventId | 開催（会場・日程・出展企業名・ジャンル・営業時間・使う指標） | スタッフ | Functions（管理画面から） |
| `eventPrivate` | eventId | 出展企業担当者の連絡先・契約金額・請求する指名料 | admin以上 | Functions |
| `assignments` | `{eventId}_{castId}_{yyyymmdd}` | 稼働（開催の要約を複製して持つ） | 本人・スタッフ | Functions |
| `assignmentPay` | assignmentIdと同じ | 日当ランク・日当額・指名手当・判定根拠 | 本人・admin以上 | Functions |
| `castSchedules` | `{castId}_{yyyymmdd}` | 1日1稼働の予約（アサイン・仮押さえ） | スタッフ | Functions |
| `qrTokens` | qrToken | QRと稼働の対応 | なし | Functions |
| `qrScans` | 自動ID | QR読込の記録（期限付きで自動削除） | スタッフ | Functions |
| `deviceSessions` | `{deviceId}_{castId}` | キャストがアプリを使った端末 | スタッフ | Functions |
| `lineDailyStats` | `{eventId}_{yyyymmdd}` | 公式LINEの追加数・ブロック数 | スタッフ | Functions |
| `lineEvents` | 自動ID | LINE Webhookの受信記録（期限付きで自動削除） | なし | Functions |
| `reports` | assignmentIdと同じ | 実績レポート（キャストに見せてよい項目だけ） | 本人・スタッフ | 下書きは本人、それ以外はFunctions |
| `reportReviews` | assignmentIdと同じ | 不正スコア・根拠・写真の解析結果・審査メモ | スタッフ | Functions |
| `exhibitorConfirmations` | ランダムID | 出展企業担当者確認リンクと回答 | スタッフ | Functions |
| `fraudAlerts` | 自動ID | 不正アラートと対応記録 | スタッフ | Functions |
| `penalties` | 自動ID | ペナルティ（本人に見せる項目だけ） | 本人・スタッフ | Functions |
| `pointLedger` | 自動ID | ポイント台帳（追記のみ） | 本人・スタッフ | Functions |
| `rankHistory` | 自動ID | 総合ランクの判定履歴と判定根拠 | 本人・スタッフ | Functions |
| `rankings` | 例：`overall_monthly_202612_fukuoka` | ランキングの集計結果 | キャスト・スタッフ | Functions |
| `avatarItems`／`badges` | itemId／badgeId | アバターアイテム・バッジのマスタ | ログイン済み全員 | Functions（管理画面から） |
| `boardThreads` | 自動ID | 掲示板スレッド（配下に `comments`・`reactions`） | キャスト・スタッフ | 作成は本人、それ以外はFunctions |
| `boardReports` | 自動ID | 掲示板の通報 | admin以上 | 作成は本人 |
| `pitchDecks` | 推測できない長いランダムID | 提示ページ用のキャスト情報の写し | ID（URL）を知っている人 | Functions |
| `nominations` | 自動ID | 指名の仮押さえ・確定 | admin以上 | Functions |
| `masterVersions` | 版番号 | マスタ設定の全項目（版ごと） | admin以上 | Functions |
| `masterPublic` | `current` | マスタのうちキャストに見せてよい項目の写し | ログイン済み全員 | Functions |
| `notifications/{castId}/items` | 自動ID | お知らせ | 本人 | Functions（既読日時だけ本人） |
| `adminUsers` | uid | 管理者のロール | スタッフ | Functions |
| `auditLogs` | 自動ID | 本名閲覧・マスタ変更・ロール変更・手動調整の記録 | owner | Functions |
| `utageInbox` | 自動ID | UTAGEからの受信記録 | なし | Functions |
| `mail` | 自動ID | Trigger Email拡張機能への送信依頼 | なし | Functions |

「スタッフ」は reviewer・admin・owner を指します。コレクション名はすべて本アプリ固有の名前にしてあり、将来既存のFirebaseプロジェクトと統合しても衝突しません。

### 6.2 主要コレクションのフィールド定義

```ts
// casts/{castId} … 公開プロフィール。本名・連絡先・金額は絶対に入れない
interface Cast {
  avatarName: string;            // 全体で重複不可（一意性は avatarNames/{正規化名} で担保）
  avatarImageUrl: string;        // 合成済み画像 avatars/{castId}/current.png
  avatarEquip: { tops: string; outer?: string; hat?: string; accessory?: string; background?: string };
  overallRank: 'S' | 'A' | 'B' | 'C' | 'D' | 'E';
  areas: string[];               // 例 ['fukuoka', 'kitakyushu']（マスタ areaList のキー）
  genreScores: Record<string, { score: number; n: number }>; // 4.4 の計算結果
  preferredGenres: string[];     // 本人の希望ジャンル（実績とは別）
  rankPoints: number;            // performance + penalty + adjustment の合計
  totalPoints: number;           // 全種類の合計（アバター解放用）
  workDays: number;              // 承認済み稼働日数
  badges: string[];
  acceptsNomination: boolean;    // 本人が指名受付をオンにしているか
  nominationEligible: boolean;   // 4.6 の条件を満たすか（Functionsが計算）
  listed: boolean;               // 一覧・ランキングに表示するか（停止中・E中はfalse）
  searchKeys: string[];          // 管理者検索用（6.4参照）
  createdAt: Timestamp; updatedAt: Timestamp;
}

// castPrivate/{castId} … クライアントからは誰も読めない
interface CastPrivate {
  legalName: string; legalNameKana: string;
  email: string; phone: string; prefecture: string;
  utage: { contactId?: string; tags?: string[]; rank?: string; syncedAt?: Timestamp };
  consent: { termsVersion: string; privacyVersion: string; agreedAt: Timestamp };
  adminNote?: string;
}

// assignments/{eventId}_{castId}_{yyyymmdd}
interface Assignment {
  castId: string; eventId: string; date: string;      // 'YYYY-MM-DD'（日本時間）
  eventSummary: { venueName: string; exhibitorName: string; genre: string; open: string; close: string };
  nominated: boolean;
  status: 'scheduled' | 'worked' | 'absent' | 'cancelled';
  dailyRank?: 'S' | 'A' | 'B' | 'C';                // 確定後に入る（金額は assignmentPay）
}

// assignmentPay/{assignmentId} … 本人と admin 以上だけ
interface AssignmentPay {
  castId: string; dailyRank: 'S' | 'A' | 'B' | 'C';
  wageYen: number; nominationBonusYen: number;
  basis: { pDay: number; thresholds: Record<string, number>; masterVersion: string };
  finalizedAt: Timestamp;
}

// reports/{assignmentId} … キャストに見せてよい項目だけ
interface Report {
  castId: string; assignmentId: string; eventId: string; date: string;
  status: 'draft' | 'submitted' | 'in_review' | 'on_hold' | 'returned' | 'approved' | 'rejected' | 'revoked';
  selfReported: Record<string, number>;   // 自己申告できる指標だけ（metricId → 件数）
  systemCounts: Record<string, number>;   // QR有効読込数など（Functionsが書く・参考表示）
  approvedCounts?: Record<string, number>;
  photos: string[];                       // Storageのパス
  comment?: string;
  declarationAgreed: boolean;
  returnReason?: string;                  // 差戻し理由（本人に見せる文面）
  submittedAt?: Timestamp; decidedAt?: Timestamp;
  revision: number;                       // 再提出のたびに+1（旧版は reports/{id}/revisions に保存）
}

// reportReviews/{assignmentId} … スタッフだけ
interface ReportReview {
  queueStatus: 'waiting' | 'in_review' | 'on_hold' | 'done';
  fraudScore: number;
  fraudSignals: { code: string; value: number | string; threshold?: number; weight: number }[];
  fraudMasterVersion: string;
  photoAnalysis: { path: string; exifTakenAt?: Timestamp; phash: string; duplicateOf?: string }[];
  venueAverage: Record<string, number>;   // 同じ開催・同じ日の平均
  exhibitorConfirmation?: { status: 'sent' | 'confirmed' | 'disputed'; counts?: Record<string, number> };
  reviewerId?: string; reviewNote?: string; reviewableAfter: Timestamp; // LINE確認時刻など
}

// pointLedger/{entryId} … 追記のみ。更新・削除は一切しない
interface LedgerEntry {
  castId: string;
  category: 'performance' | 'bonus' | 'penalty' | 'adjustment';
  points: number;                         // マイナス可
  sourceType: 'report' | 'report_revoke' | 'bonus' | 'penalty' | 'appeal_restore' | 'manual';
  sourceId: string;                       // reportId・penaltyId など
  reason: string; masterVersion: string;
  createdBy: string;                      // 'system' または管理者uid
  createdAt: Timestamp;
}

// qrScans/{autoId}
interface QrScan {
  qrToken: string; assignmentId: string; castId: string; eventId: string;
  scannedAt: Timestamp; deviceId: string; ipHash: string; uaHash: string;
  counted: boolean;
  rejectReason?: 'duplicate_device' | 'outside_hours' | 'cast_device' | 'inactive_token';
  expireAt: Timestamp;                    // TTLポリシーで自動削除（初期値180日後）
}

// pitchDecks/{deckId} … deckId は推測できない長いランダム文字列
interface PitchDeck {
  title: string; clientName: string;
  casts: {
    avatarName: string; avatarImageUrl: string; overallRank: string;
    workDays: number; rankPoints: number; areas: string[];
    genreScores: Record<string, { score: number; n: number }>; badges: string[];
    nominationAvailable: boolean; nominationFeeYen?: number;
    availability?: Record<string, 'free' | 'busy'>;
  }[];
  expiresAt: Timestamp; revoked: boolean;
  createdBy: string; createdAt: Timestamp;
}

// masterVersions/{version} … マスタは版ごとに丸ごと保存し、上書きしない
interface MasterVersion {
  status: 'draft' | 'published'; effectiveFrom: Timestamp; createdBy: string;
  metrics: { id: string; label: string; weight: number; source: 'system' | 'self' }[];
  venueCoefficients: Record<string, number>;
  dailyRankLadder: { rank: 'S' | 'A' | 'B' | 'C'; minPoints: number; wageYen: number }[];
  overallRankRules: { rank: string; minRankPoints: number; minWorkDays: number; minAvg90?: number; noPenaltyDays?: number }[];
  minAssignableRank: string; demotionGraceChecks: number;
  nominationEligibleRanks: string[]; nominationFees: Record<string, number>; nominationCastShare?: number;
  reportDeadlineHours: number; minPhotos: number; lineCheckWindowHours: number;
  genreList: { id: string; label: string }[]; areaList: { id: string; label: string }[];
  fraudRules: Record<string, { threshold: number; weight: number }>;
  fraudBands: { review: number; hold: number };
}
```

### 6.3 Cloud Functions一覧

| 関数 | 種類 | 役割 |
| --- | --- | --- |
| `utageWebhook` | HTTP | UTAGEからの登録通知を受け、署名を確かめて招待を作成（7章） |
| `createInvite` | 呼び出し（admin） | 手動招待・CSV取込からの招待作成 |
| `redeemInvite` | 呼び出し | 招待トークンを検証し、`casts`・`castPrivate` を作成して `role: cast` を付与 |
| `completeOnboarding` | 呼び出し | アバター名の重複・本名混入・NGワードを確認して登録完了 |
| `registerDevice` | 呼び出し | ログイン時に端末IDを `deviceSessions` に記録 |
| `qrScan` | HTTP（`/q/**`） | QR読込を記録して公式LINEへ転送 |
| `lineWebhook` | HTTP | LINE Messaging APIの友だち追加・ブロックを記録 |
| `submitReport` | 呼び出し | 提出可否（担当者・締切・写真枚数）を確認し、状態を `submitted` に変更 |
| `onReportSubmitted` | Firestoreトリガー | システム記録の集計・写真解析・不正スコア計算・審査待ちか保留かの振り分け |
| `onEvidenceUploaded` | Storageトリガー | 写真の撮影日時（EXIF）と知覚ハッシュを取得して `reportReviews` に記録 |
| `reviewReport` | 呼び出し（reviewer以上） | 承認・一部承認・差戻し。承認時は台帳記録と日当ランク確定を1トランザクションで実行 |
| `onLedgerCreated` | Firestoreトリガー | `casts.rankPoints`・`totalPoints` を加算し、アイテム解放を判定 |
| `nightlyRecompute` | 定期実行（毎日3:00） | 総合ランク・ジャンル得意度・指名可否の再計算、台帳合計と表示値の突き合わせ |
| `buildRankings` | 定期実行（1時間ごと） | ランキングを集計して `rankings` に保存 |
| `sendExhibitorConfirmations` | 定期実行 | 開催終了後に出展企業担当者確認リンクを送信 |
| `exhibitorConfirm` | HTTP | 確認リンクの回答を受け付ける |
| `proposePenalty`／`decidePenalty`／`submitAppeal`／`decideAppeal` | 呼び出し | 5.6のペナルティフロー |
| `equipAvatar` | 呼び出し | 解放済みかを確認して装備を保存し、画像を合成 |
| `setNominationAcceptance` | 呼び出し | 本人の指名受付のオン・オフ |
| `holdNomination`／`confirmNomination`／`releaseExpiredHolds` | 呼び出し／定期実行 | 指名の仮押さえ・確定・期限切れ解除 |
| `createPitchDeck`／`revokePitchDeck` | 呼び出し（admin以上） | 提示ページ用データの作成・失効 |
| `getCastPrivate` | 呼び出し（reviewer以上） | 非公開情報を返し、監査ログに記録（reviewerには本名だけ返す） |
| `onThreadCreated`／`onCommentCreated` | Firestoreトリガー | 連絡先・NGワードを確認して `visible` か `held` に振り分け |
| `publishMaster` | 呼び出し（owner） | マスタの新しい版を公開し、`masterPublic` を更新 |
| `setRole` | 呼び出し（owner） | 管理者ロールの付与・剥奪 |

### 6.4 インデックス

| コレクション | フィールド（順） | 使う画面 |
| --- | --- | --- |
| `reportReviews` | `queueStatus` ASC, `fraudScore` DESC | A-08 承認キュー |
| `reports` | `castId` ASC, `date` DESC | C-06 レポート履歴 |
| `assignments` | `castId` ASC, `date` ASC | C-04 稼働予定 |
| `assignments` | `eventId` ASC, `date` ASC | A-07 アサイン管理 |
| `qrScans` | `assignmentId` ASC, `scannedAt` ASC | 集計・不正判定 |
| `qrScans` | `eventId` ASC, `scannedAt` ASC | 会場平均・集中の検知 |
| `qrScans` | `deviceId` ASC, `scannedAt` DESC | 同一端末の検知 |
| `pointLedger` | `castId` ASC, `createdAt` DESC | C-13・A-12 台帳 |
| `fraudAlerts` | `status` ASC, `severity` DESC, `createdAt` DESC | A-09 アラートキュー |
| `boardThreads` | `status` ASC, `category` ASC, `pinned` DESC, `lastActivityAt` DESC | C-10 掲示板 |
| `casts` | `searchKeys` CONTAINS, `overallRank` ASC, `rankPoints` DESC | A-03 キャスト検索 |
| `penalties` | `castId` ASC, `createdAt` DESC | C-15・A-10 |

Firestoreでは1回の検索で「配列に含まれるか」の条件を1つしか使えません。そこでキャスト検索用に、`searchKeys` へ `area:fukuoka`・`genre:food`・`area:fukuoka|genre:food` のような組み合わせの値をFunctionsが入れておき、「エリア×得意ジャンル」を1つの条件で検索できるようにします。

TTLポリシー（期限が来た文書の自動削除）は `qrScans.expireAt` と `lineEvents.expireAt` に設定します。

### 6.5 Security Rules

方針は「書かれていない読み書きはすべて拒否」「ポイント・ランク・審査に関わる書き込みはルール上すべて拒否し、Functions（Admin SDK、ルールの対象外）だけが書く」の2つです。主要部分は次のとおりです。

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function signedIn()   { return request.auth != null; }
    function role()       { return signedIn() ? request.auth.token.role : ''; }
    function active()     { return signedIn() && request.auth.token.status == 'active'; }
    function isCast()     { return role() == 'cast' && active(); }      // 有効なキャスト
    function isCastAny()  { return role() == 'cast'; }                   // 停止中も含む（本人宛のペナルティ確認用）
    function isStaff()    { return role() in ['reviewer', 'admin', 'owner']; }
    function isAdmin()    { return role() in ['admin', 'owner']; }
    function isOwner()    { return role() == 'owner'; }
    function mine()       { return resource.data.castId == request.auth.uid; }

    // 公開プロフィール：読むだけ
    match /casts/{castId}          { allow read: if isCast() || isStaff(); }

    // 非公開情報：クライアントからは誰も読めない（Functions経由のみ）
    match /castPrivate/{castId}    { allow read, write: if false; }

    match /castInventory/{castId}  { allow read: if (isCast() && request.auth.uid == castId) || isStaff(); }
    match /assignments/{id}        { allow read: if (isCast() && mine()) || isStaff(); }
    match /assignmentPay/{id}      { allow read: if (isCastAny() && mine()) || isAdmin(); }   // reviewerは金額を読めない
    match /pointLedger/{id}        { allow read: if (isCastAny() && mine()) || isStaff(); }
    match /rankHistory/{id}        { allow read: if (isCastAny() && mine()) || isStaff(); }
    match /penalties/{id}          { allow read: if (isCastAny() && mine()) || isStaff(); }
    match /rankings/{id}           { allow read: if isCast() || isStaff(); }
    match /avatarItems/{id}        { allow read: if signedIn(); }
    match /badges/{id}             { allow read: if signedIn(); }
    match /masterPublic/{id}       { allow read: if signedIn(); }
    match /masterVersions/{id}     { allow read: if isAdmin(); }

    // 実績レポート：本人は下書き（と差戻し中）の決められた項目だけ書ける。提出は submitReport 経由
    match /reports/{reportId} {
      allow read: if (isCast() && mine()) || isStaff();
      allow create: if isCast()
        && request.resource.data.castId == request.auth.uid
        && request.resource.data.status == 'draft'
        && get(/databases/$(database)/documents/assignments/$(reportId)).data.castId == request.auth.uid
        && request.resource.data.keys().hasOnly(['castId', 'assignmentId', 'eventId', 'date', 'status', 'selfReported', 'photos', 'comment', 'revision', 'updatedAt']);
      allow update: if isCast() && mine()
        && resource.data.status in ['draft', 'returned']
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['selfReported', 'photos', 'comment', 'updatedAt']);
      match /revisions/{rev}     { allow read: if isStaff(); }
    }
    match /reportReviews/{id}      { allow read: if isStaff(); }   // 不正スコアは本人にも見せない
    match /fraudAlerts/{id}        { allow read: if isStaff(); }
    match /qrScans/{id}            { allow read: if isStaff(); }
    match /deviceSessions/{id}     { allow read: if isStaff(); }
    match /lineDailyStats/{id}     { allow read: if isStaff(); }
    match /castSchedules/{id}      { allow read: if isStaff(); }
    match /exhibitorConfirmations/{id} { allow read: if isStaff(); }
    match /events/{id}             { allow read: if isStaff(); }
    match /eventPrivate/{id}       { allow read: if isAdmin(); }
    match /nominations/{id}        { allow read: if isAdmin(); }
    match /adminUsers/{id}         { allow read: if isStaff(); }
    match /auditLogs/{id}          { allow read: if isOwner(); }

    // 掲示板：作成は本人が「checking」状態でだけ行い、公開はトリガーが判断する
    match /boardThreads/{threadId} {
      allow read: if isStaff() || (isCast() && (resource.data.status == 'visible' || resource.data.authorCastId == request.auth.uid));
      allow create: if isCast()
        && request.resource.data.authorCastId == request.auth.uid
        && request.resource.data.status == 'checking'
        && request.resource.data.category in ['knowhow', 'question', 'chat']
        && request.resource.data.title is string && request.resource.data.title.size() <= 80
        && request.resource.data.body is string && request.resource.data.body.size() <= 4000
        && request.resource.data.keys().hasOnly(['authorCastId', 'category', 'title', 'body', 'imagePaths', 'status', 'createdAt']);
      match /comments/{commentId} {
        allow read: if isStaff() || (isCast() && (resource.data.status == 'visible' || resource.data.authorCastId == request.auth.uid));
        allow create: if isCast()
          && request.resource.data.authorCastId == request.auth.uid
          && request.resource.data.status == 'checking'
          && request.resource.data.body is string && request.resource.data.body.size() <= 2000
          && request.resource.data.keys().hasOnly(['authorCastId', 'body', 'status', 'createdAt']);
      }
      match /reactions/{castId} {
        allow read: if isCast() || isStaff();
        allow write: if isCast() && castId == request.auth.uid
          && request.resource.data.keys().hasOnly(['types', 'updatedAt'])
          && request.resource.data.types.hasOnly(['like', 'insight', 'thanks']);
      }
    }
    match /boardReports/{id} {
      allow create: if isCast() && request.resource.data.reporterCastId == request.auth.uid;
      allow read: if isAdmin();
    }

    // 提示ページ：IDを知っている人が1件だけ取得できる。一覧取得はできない
    match /pitchDecks/{deckId} {
      allow get: if resource.data.revoked == false && resource.data.expiresAt > request.time;
    }

    match /notifications/{castId}/items/{id} {
      allow read: if signedIn() && request.auth.uid == castId;
      allow update: if signedIn() && request.auth.uid == castId
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['readAt']);
    }
  }
}
```

- 掲示板の一覧取得は、クライアント側も必ず `where('status', '==', 'visible')` を付けて検索します。ルールは「結果に読めない文書が含まれうる検索」をまとめて拒否するためです。
- キャストの停止はカスタムクレーム `status` を変えて行います。ルールで毎回 `casts` を `get()` して状態を確認する方法は、読み取り回数が増えるため採りません。
- `pitchDecks` はログインなしで読めるため、App Checkを有効にして、正規の提示ページ以外からの読み取りを拒否します。

7.4で追加する通知設定 `castSettings/{castId}` は、本人だけが通知の種類ごとのオン・オフを読み書きできるようにします。

```
match /castSettings/{castId} {
  allow read: if signedIn() && request.auth.uid == castId;
  allow write: if isCast() && request.auth.uid == castId
    && request.resource.data.keys().hasOnly(['notify', 'updatedAt'])
    && request.resource.data.notify is map;
}
```

### 6.6 Storage Rules

| パス | 読める人 | 書ける人 | 条件 |
| --- | --- | --- | --- |
| `evidence/{castId}/{reportId}/{file}` | 本人・スタッフ | 本人（有効なキャスト） | 画像のみ、1枚10MB以下、対象レポートが下書きか差戻し中 |
| `avatarParts/**` | ログイン済み全員 | Functionsのみ | ― |
| `avatars/{castId}/current.png` | 誰でも（提示ページで使うため） | Functionsのみ | 合成画像。個人を特定できる情報は含まない |
| `board/{threadId}/{file}` | キャスト・スタッフ | 本人（有効なキャスト） | 画像のみ、1枚5MB以下 |

### 6.7 整合性を保つための仕組み

- **台帳と表示値の突き合わせ**：`nightlyRecompute` が毎晩、台帳の合計と `casts.rankPoints`・`totalPoints` を比べ、ずれがあれば台帳の合計で直してアラートを起票します。表示用の合計値は台帳から作る「写し」という位置づけです。
- **1つの処理で書く**：承認時の「レポート状態の更新・台帳記録・日当ランク確定」や、ペナルティ決定時の「台帳のマイナス記録・ランク変更・状態変更」は、Firestoreのトランザクションでまとめて書き、途中で失敗したら全部を取り消します。
- **同じ処理が2回走っても結果が変わらないようにする**：Firestoreトリガーは同じイベントで2回以上動くことがあるため、台帳の文書IDを `{sourceType}_{sourceId}` のように元の処理から決め、同じ記録が二重にできないようにします。

## 7. UTAGE連携・認証・通知設計

UTAGEからの連携は、UTAGEの登録完了時に動くWebhook（UTAGEから外部へのデータ送信）で本アプリに登録者を知らせ、本アプリは「事前に知らされたメールアドレスの人だけをキャストにする」形にします。Webhookが届かなかった場合に備えて、管理者による手動承認とCSV取込の2つの予備の道も用意します。

### 7.1 UTAGE連携の方式

UTAGEには、ファネルアクションやシナリオアクションで「webhook」を選び、置き換え文字（`%name%`・`%mail%` など）を使って外部へデータを送る機能があります（[UTAGEヘルプ：外部システム側への読者登録方法](https://help.utage-system.com/archives/12591)、[UTAGEヘルプ：取得した情報を外部サイトに連携したい](https://help.utage-system.com/archives/9014)）。送信される形式（送り方・項目名）や、独自のヘッダーを付けられるかは未確認のため、プロトタイプで実際に送って確認します。

| 方式 | 内容 | 位置づけ |
| --- | --- | --- |
| A：UTAGEのWebhook | UTAGEの登録フォームのアクションに `utageWebhook` のURLを設定し、氏名・メール・電話番号・固定の合言葉を送る | 基本の方式 |
| B：管理者の手動承認 | UTAGE登録者が本アプリにログインしたのに招待が見つからない場合、「承認待ち」として管理者に知らせ、管理者が承認する | Webhookの失敗時・設定前 |
| C：CSV取込 | UTAGEから書き出した登録者一覧を管理画面（A-16）で取り込み、一括で招待を作る | 既存登録者の移行・一括処理 |

- **合言葉の扱い**：UTAGEのWebhookに署名の仕組みがあるかは未確認のため、URLに含めない固定の合言葉を送信項目の1つとして送り、`utageWebhook` はSecret Managerの値と一致したときだけ受け付けます。合言葉は定期的に変更します。
- **受信の記録**：受け取った内容はそのまま `utageInbox` に保存してから処理します。処理に失敗しても、受信記録から再処理できます。
- **本アプリからUTAGEへの書き戻し**（総合ランクをUTAGEのタグに反映するなど）は、UTAGE側で外部から読者情報を更新できるかが未確認のため、拡張フェーズで調べてから決めます（8章）。

### 7.2 招待からキャスト登録までの流れ

1. 応募者がUTAGEの募集LP・登録フォームで登録します。
2. UTAGEのWebhookが `utageWebhook` に氏名・メール・電話番号を送ります。
3. `utageWebhook` が招待（`invites`）を作り、Trigger Email拡張機能で招待メールを送ります。招待メールのリンクには推測できない招待トークンが入り、有効期限は7日（初期値）です。
4. UTAGEの登録完了ページとステップメールにも、本アプリの入口URL（トークンなし）を載せておきます。
5. 応募者が招待リンクか入口URLから本アプリを開き、メールリンクまたはGoogleでログインします。
6. `redeemInvite` が「招待トークン」または「確認済みのメールアドレス」で招待を探し、見つかれば `casts`・`castPrivate` を作って `role: cast`・`status: onboarding` を付与します。見つからなければ `status: pending`（承認待ち）にします。
7. 初回登録（C-02）を終えると `completeOnboarding` が `status: active` にし、アバター（白タンクトップ）が表示されます。

キャストになれるのは「UTAGEから知らされた人」か「管理者が承認した人」だけです。入口URLを知っているだけではキャストになれません。

### 7.3 Firebase Authenticationの設計

| 項目 | キャスト | 管理者 |
| --- | --- | --- |
| ログイン方法 | メールリンク（パスワードなし）、Google | Googleのみ（ドメイン限定はせず、`adminUsers` 許可リストに登録されたGoogleアカウントのみ許可。会社アドレス・Gmailいずれも運用可） |
| 二段階認証 | 任意 | Googleアカウント側の2段階認証を必須にする運用 |
| 権限の持ち方 | カスタムクレーム `role: 'cast'`、`status`（`pending`／`onboarding`／`active`／`suspended`） | カスタムクレーム `role: 'reviewer'`／`'admin'`／`'owner'` |
| 権限の付与 | `redeemInvite`・`completeOnboarding` が自動で付与 | `setRole`（owner）が付与し、監査ログに記録 |
| 停止 | `decidePenalty` などがクレームを `suspended` にし、ログイン中のトークンを失効 | `setRole` でロールを外し、トークンを失効 |
| LINEログイン | 拡張フェーズ。Firebase AuthにはLINEログインが標準で用意されていないため、FunctionsでLINEの認証結果を確かめてからFirebaseのカスタムトークンを発行する方式を想定 | 対象外 |

- カスタムクレームを変えても、利用者の手元のトークンは次の更新（最長1時間）まで古いままです。そこでクレームを変えたFunctionsは `notifications/{castId}/items` に「権限更新」を書き、アプリはそれを受けてトークンを取り直します。
- 招待で受け取ったメールアドレスと違うGoogleアカウントでログインした場合は、招待トークンがあるときだけ紐付けを許し、トークンなしの場合は承認待ちにします。

### 7.4 通知設計

| 通知 | タイミング | アプリ内 | メール | Web Push | LINE |
| --- | --- | --- | --- | --- | --- |
| 招待 | UTAGE登録時 | ― | MVP | ― | ― |
| アサイン決定・変更 | 管理者の確定時 | MVP | MVP | 本番 | 拡張 |
| 稼働前日のリマインド | 前日18:00 | MVP | ― | 本番 | 拡張 |
| 実績レポート未提出 | 稼働終了の2時間後、締切の3時間前 | MVP | MVP | 本番 | 拡張 |
| 審査結果（承認・差戻し） | 審査時 | MVP | MVP（差戻しのみ） | 本番 | 拡張 |
| アイテム解放・ランクアップ | 判定時 | MVP | ― | 本番 | 拡張 |
| ペナルティ・異議の結果 | 決定時 | MVP | MVP | ― | ― |
| 掲示板の返信・リアクション | 発生時 | MVP | ― | 本番 | ― |
| 運営からのお知らせ | 管理者の投稿時 | MVP | 任意 | 本番 | 拡張 |
| 出展企業担当者確認リンク | 開催終了後 | ― | MVP（出展企業担当者宛） | ― | ― |

- 通知はすべて、まず `notifications/{castId}/items` に書き、そこから各送信手段に配ります。送信手段が増えても、通知を作る側の処理は変わりません。
- 本人の通知設定は新たに `castSettings/{castId}` に置き、本人だけが読み書きできるようにします（通知の種類ごとのオン・オフだけを許可）。
- 22:00〜8:00（日本時間）はペナルティ以外のPush・LINEを送らず、朝にまとめて送ります。
- Web PushはFirebase Cloud Messagingで送ります。iPhoneではホーム画面に追加したWebアプリでないと届かないため、ホーム画面への追加を初回登録の最後に案内します。
- LINE通知は、ProNoahがキャスト連絡用の公式LINEを持ち、キャストのLINEアカウントと本アプリのアカウントを紐付けた場合に使います。メッセージ数に応じた費用がかかるため、配信数の見込みと料金プランを確認してから導入します（未確認）。
- メールの送信サービス（SendGrid等）の選定と、送信元ドメインの設定（なりすまし対策のSPF・DKIM）は本番前に行います。

## 8. 開発フェーズ計画とリスク対策

開発は「皮（プロトタイプ）→ MVP → 本番 → 拡張」の4段階で進めます。最初の皮の段階では画面の印象より先に、仕組みが成り立つかどうかの土台（UTAGEのWebhookが届くか、QRから公式LINEまで実機で問題なく動くか、公式LINEのデータを取れるか）を本番と同じ条件で確かめます。土台が崩れたまま画面を作り込むと、後から大きく作り直すことになるためです。

&#91;embedded content: 開発ロードマップ · 4フェーズと3つの関門\]

### 8.1 フェーズごとの範囲

| フェーズ | 含めるもの | 含めないもの | 次に進む条件 |
| --- | --- | --- | --- |
| 0. 皮（プロトタイプ） | ダミーデータで動くキャスト画面（ホーム・レポート入力・着せ替え・ランキング）と提示モード、8.2の検証 | 審査・台帳・ペナルティなどの本体 | 8.2の検証がすべて終わり、未確定事項1〜6が決まっている |
| 1. MVP | 招待（方式A・B）、初回登録、アバター（数点）、アサイン、QR計測、実績レポートと審査、台帳、日当ランク、総合ランク、総合ランキング、プロフィール、提示ページ、主要マスタ、アプリ内通知・メール、監査ログ、不正検知の基本項目（一覧の#1・#4・#5・#10） | 掲示板、指名、ジャンル別ランキング、Web Push | 1エリア・少人数のキャストで一定期間運用し、審査にかかる時間と誤検知の割合を測れている |
| 2. 本番 | 不正検知の全項目と不正スコア、出展企業担当者確認リンク、ブロック率（方法A・B）、ペナルティと異議、掲示板とモデレーション、ジャンル別パラメーターとランキング、指名料オプション、アバター解放テーブル全体、Web Push、CSV取込 | LINEログイン・LINE通知、分析基盤 | 8.4の本番移行チェックリストがすべて完了 |
| 3. 拡張 | LINEログイン・LINE通知、BigQueryでの分析、既存Firebaseプロジェクトとの開催マスタ同期または統合、UTAGEへの書き戻し、ジャンル指名、出展企業による評価 | ― | ― |

AIはランク判定・不正判定・ペナルティの判断には使いません。使う場合も、審査メモの要約や掲示板のノウハウ整理など、人の判断を助ける用途に限ります。

### 8.2 皮（プロトタイプ）で確かめること

「本番と同じ条件で実際に動かして確かめたもの」だけを確認済みとします。上から順に、仕組みの土台に関わるものです。

- [ ] **UTAGEのWebhook**：実際の登録フォームから `utageWebhook` に届くか、届くデータの形式と項目名、合言葉を送れるか
- [ ] **QRから公式LINEまでの実機動作**：iPhoneとAndroid、カメラアプリとLINEアプリ内のQRリーダーのそれぞれで、実際の会場の通信環境で、友だち追加画面が開くまでの時間を測る
- [ ] **端末IDが保たれるか**：同じ端末で2回読んだときに同じ端末IDになるか。LINEアプリ内のブラウザと通常のブラウザでCookieが別になるか
- [ ] **キャスト本人の端末を見分けられるか**：ホーム画面に追加したアプリ（PWA）と通常のブラウザはCookieを共有しない場合があるため、5.2の照合が実際に機能するか。機能しない場合は、キャストの端末のIP・ブラウザ情報との照合に切り替える
- [ ] **公式LINEのデータ**：登録先のアカウントでWebhookを設定できるか。できない場合、分析画面で日別の追加数・ブロック数を実際に取れるか
- [ ] **既存の仕組み**：現場のQRがどこで発行・計測されているか、既存のFirebaseプロジェクトの開催データの構成
- [ ] **実績レポートの入力時間**：実際のキャストに稼働後に入力してもらい、かかった時間と迷った箇所を記録する
- [ ] **アバターの受け止められ方**：「ダサい白タンクトップ」から始まる仕組みを、キャストが楽しめるか。絵の作り方（未確定事項11）もここで決める
- [ ] **提示モードの商談での使い勝手**：オンライン商談の画面共有で表示し、出展企業が「誰が来るか」を判断できるか
- [ ] **ランクの分布**：過去の実績があればそれを使って、仮のしきい値でS〜Dに何人ずつ入るかを計算し、しきい値を決める材料にする

### 8.3 実装の進め方（開発チーム・AIコーディングエージェント向け）

1. `packages/shared` に、日次生産性ポイント・日当ランク・総合ランク・ジャンル得意度・不正スコアの計算を、マスタを引数に取る関数として作り、本書の表の例をそのままテストにします。判定結果をコードに直接書き込まず、必ず判定のロジックとして実装します。
2. `firestore.rules`・`storage.rules` を書き、Firebase Emulatorで「読めてはいけないものが読めないこと」のテストを先に作ります（例：キャストが `castPrivate`・他人の `assignmentPay`・`reportReviews` を読めない、`pitchDecks` を一覧取得できない、期限切れの提示ページを読めない）。
3. Cloud Functionsを、招待 → アサイン → QR計測 → レポート提出 → 審査と台帳 → ランク再計算の順に作ります。各関数はエミュレータで動かすテストを付けます。
4. 画面は管理者の審査画面（A-08）とキャストのレポート入力（C-05）を先に作り、その後にホーム・アバター・ランキングを作ります。実績が入らないと、ランクもアバターも動かないためです。
5. 実装した内容・使った判定基準・対象範囲は、作業のたびに開発ログに記録します。

### 8.4 本番移行チェックリスト

**セキュリティと権限**

- [ ] Security Rulesのテストがすべて通っている（秘匿項目・書き込み禁止・提示ページの期限）
- [ ] クライアントから `pointLedger`・`casts`・`assignmentPay` に書き込めないことを確認した
- [ ] App CheckをFirestore・Storage・Functionsで有効にした
- [ ] ownerロールをスクリプトで付与し、管理者は `setRole` で付与した
- [ ] 管理者のGoogleログインをProNoahのドメインに限定し、全管理者が2段階認証を設定した
- [ ] Secret Managerに合言葉・LINEのシークレットを登録し、開発用とは別の値にした
- [ ] 本名閲覧・マスタ変更・ロール変更が監査ログに残ることを確認した

**データとインフラ**

- [ ] 開発・検証・本番のプロジェクトを分け、本番のデータを検証に使っていない
- [ ] FirestoreのインデックスとTTLポリシーを本番に反映した
- [ ] Firestoreのバックアップ（定期的な書き出し、または過去の時点への復元機能）を設定し、復元を一度試した
- [ ] Functionsのエラー・Webhook受信失敗・台帳と表示値のずれを知らせるアラートと、予算アラートを設定した
- [ ] QR転送の実機測定結果をもとに、営業時間中のFunctionsの待機台数を決めた（費用との兼ね合い）
- [ ] UTAGEの既存登録者をCSV取込で移行し、件数を照合した

**ルールと運用**

- [ ] 未確定事項1〜4（配点・日当ランク・総合ランク・指名料）を決め、マスタの初版として公開した
- [ ] 不正判定のしきい値をMVPの実データで試し、誤検知の割合を確認した
- [ ] 利用規約・プライバシーポリシー・キャストとの契約形態、来場者のCookieの扱いを専門家に確認した
- [ ] メールの送信元ドメインにSPF・DKIMを設定し、招待メールが迷惑メールに入らないことを確認した
- [ ] 不正対応・キャストからの問い合わせ・障害時の対応手順書を用意した
- [ ] キャスト向けの使い方ガイドと、管理者向けの審査ガイドを用意した
- [ ] 問題が起きたときに前の版に戻す手順を確認した

### 8.5 リスクと対策

| リスク | 起きるとどうなるか | 対策 |
| --- | --- | --- |
| QRから公式LINEへの転送が遅い | 来場者が途中でやめ、出展企業の成果が下がる | 皮の段階で実機測定。遅ければ記録を転送の後に回す、待機台数を増やす |
| 端末IDやCookieでの判定が端末の仕様で効かない | 重複や本人読込を見逃す | 複数の信号を組み合わせ、最後は出展企業確認と人の審査で判断する |
| 公式LINEのデータが取れない | 即時ブロックを検知できない | 方法B（手入力）を用意。契約時に出展企業へ数値の提供をお願いする |
| UTAGEのWebhookが想定と違う | 招待が自動で作られない | 方式B（手動承認）と方式C（CSV取込）で運用できる |
| 不正検知が厳しすぎる | 真面目なキャストのやる気が下がる | 自動では罰しない。誤検知の割合を記録し、しきい値をマスタで調整する。異議の道を必ず残す |
| 審査が管理者に集中する | 承認が遅れ、日当もランクも確定しない | reviewerロールを分ける。スコアの低いレポートは一覧で確認してまとめて承認できるようにする（判断は人が行う） |
| 本名や日当額が漏れる | キャストの信頼と出展企業との取引条件に影響 | 保管場所の分離、Functions経由の読み取りと監査ログ、提示ページの写し、ルールのテスト |
| アバターやランキングが受け入れられない | 使われなくなる | 皮の段階で実際のキャストに試してもらう。Eランクはランキングから外し、自分の成長を中心に見せる |
| マスタを月の途中で変える | 同じ月の中で基準が食い違う | 版ごとに適用開始日を決め、判定に使った版を結果と一緒に保存する |
| ランキング表示で読み取り回数が増える | Firestoreの費用が増える | ランキングは集計済みの1文書を読む形にしてある |
