# ソクバイ！キャスト（Sokubai Cast）

ProNoah の体験型 PR イベントサービス「ソクバイ！」向け、キャスト向けポータル＆管理者・商談ダッシュボードです。

## できること

- **キャスト画面（モバイル優先）**: アバター装備・ランク/ポイント・得意商材レーダー、ランキング、実績レポート、勤怠（出勤・休憩・退勤の打刻）、コミュ（掲示板／案件／運営チャット）
- **管理者・商談画面**: キャスト検索、商談プレゼンモード、実績承認、勤怠（月ごとの合計と修正）、案件・シフト、チャット、マスタ設定
- **デモモード**: `VITE_FIREBASE_*` 未設定時は `localStorage` + 日本語シードで全画面を操作可能

## 技術スタック

- React + TypeScript + Vite + Tailwind CSS v4
- Firebase Auth / Cloud Firestore（未設定時はデモ動作）

## セットアップ（編集・プレビュー）

```bash
npm install
npm run dev
```

ブラウザで表示されるローカル URL（通常 `http://localhost:5173`）を開いて編集・確認できます。

## Firebase 接続（本番）

`.env.example` をコピーして値を入れます。未設定のままならデモモードで動きます。

```bash
cp .env.example .env
```

必要な変数:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`（アプリを開くアドレスと同じにする。本番は `sokubai-cast.web.app`。
  違うアドレスにすると iPhone で Google ログインが失敗する。変えるときは先に、Google Cloud の
  OAuth クライアントの「承認済みのリダイレクト URI」に `https://<アドレス>/__/auth/handler` を足す）
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

Firebase Console で次を有効にします。

1. Authentication：Email/Password と Google
2. Firestore Database（本番モード）
3. Storage（実績レポートのイベント画像の保存先。Blazeプランが必要）

そのあと、ルール（誰が何を読み書きできるか）を反映します。

```bash
npx firebase-tools deploy --only firestore:rules,storage --project <プロジェクトID>
```

### 最初の運営を登録する

運営かどうかは Firestore の `admins/{メールアドレス（小文字）}` で決まります。最初の1人だけは Firebase Console で手で作ります。

| フィールド | 型 | 値 |
| --- | --- | --- |
| `displayName` | string | 名前 |
| `role` | string | `owner` |
| `active` | boolean | `true` |

登録したメールの **Googleアカウント** でログインすると運営画面に入れます（メールとパスワードでの登録は、持ち主の確認ができないため運営になれません）。2人目からは、運営画面の「マスタ設定」で owner が追加できます。

運営は、画面上の「利用者画面へ」「管理画面へ」で両方の画面を行き来できます。利用者画面で使う自分のプロフィールには `casts/{uid}.isOperator` が付き、ランキングとキャスト検索には出ません。

このリポジトリは公開なので、本物のメールアドレスや個人情報はコードに書かないでください。

### キャストの承認

新しく登録した人は、運営が「キャスト検索」画面で承認するまで、自分のプロフィールしか見られません。辞めた人は同じ画面で利用を停止できます。

### データの置き場所

| 場所 | 中身 | 読める人 |
| --- | --- | --- |
| `casts/{uid}` | アバター名・Pt・コイン・着せ替え | 承認されたキャストと運営 |
| `users/{uid}` | 本名・電話・メール | 本人と運営 |
| `admins/{email}` | 運営の名簿 | 運営 |
| `timecards/{uid}_{日付}` | 勤怠。打刻はサーバーの時計で入り、時刻を直せるのは運営だけ。出勤したときの場所と交通費も入る | 本人と運営 |
| Storage `arrival/` | 到着の写真。本人は差し替えも削除もできない | 本人と運営 |
| `venues` | 現場の名前・住所・緯度経度。出勤した場所と比べる | 承認されたキャストと運営 |
| `reports` / Storage `evidence/` | 実績レポートと写真 | 本人と運営 |

コインとガチャは端末側で計算しているため、詳しい人なら自分の分を増やせます（実績Pt・ランク・日当には影響しません）。

現場の住所検索には国土地理院の住所検索（無料・登録不要）を使い、入力した住所だけを送ります。GPSの位置は端末が申告するもので、位置を偽るアプリまでは見抜けません。

### ルールのテスト

`firestore.rules` / `storage.rules` を変えたら、必ず実行してください。手元のテスト用Firebaseで動き、本物には触りません（Java と `npm i -g firebase-tools` が必要）。

```bash
npm run test:rules
```

画面ごと試すときは `npm run emulators` を起動し、`.env` に仮の値と `VITE_FIREBASE_EMULATORS=1` を入れて `npm run dev` します。

## ビルド

GitHub Pages 等で `/sokubai-cast-app/` 配下に置く場合:

```bash
npx vite build --base=/sokubai-cast-app/
```

通常の本番ビルド:

```bash
npm run build
npm run preview
```

## Firebase Hosting

`firebase.json` / `firestore.rules` を同梱しています。`dist` を Hosting の公開ディレクトリとして想定しています。
