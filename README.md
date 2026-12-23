# ソクバイ！キャスト（Sokubai Cast）

ProNoah の体験型 PR イベントサービス「ソクバイ！」向け、キャスト向けポータル＆管理者・商談ダッシュボードです。

## できること

- **キャスト画面（モバイル優先）**: アバター装備・ランク/ポイント・得意商材レーダー、ランキング、実績レポート、コミュ（掲示板／案件／運営チャット）
- **管理者・商談画面**: キャスト検索、商談プレゼンモード、実績承認、案件・シフト、チャット、マスタ設定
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
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

Firebase Console で Email/Password と Google ログインを有効化し、`firestore.rules` をデプロイしてください。
実績レポートのイベント画像は Firebase Storage に保存します。Console で Storage を有効にし、`storage.rules` もデプロイしてください。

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
