# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

（上記 AGENTS.md の補足: App Router 向けドキュメントは `node_modules/next/dist/docs/app/` 配下。）

## コーディングルール

- 変更後は必ず `npm test` を実行し、テストが通ることを確認する。
- 変更は1つの関心事に絞り、小さい単位で行う。
- 指示された範囲以外のコードは変更しない。

## コーディング規約

- コンポーネントは関数コンポーネントで記述する。
- 変数名・関数名はキャメルケースで書く。
- コミットメッセージは日本語で書く。

## 禁止事項

- `console.log` を本番コードに残さない。
- 既存のテストを削除しない。
- `any` 型を使用しない。

## MCP 活用ルール

- ライブラリ・フレームワークの最新仕様は Context7 MCP で確認する。
- Supabase プロジェクトの情報（URL・公開キー・テーブル構成など）は Supabase MCP で確認する。スキーマを変更する前に `list_tables` で現在の構成を確認する。

## テストルール

### 可読性
- テスト名は日本語で「〜のとき、〜になる」のように、条件と期待する結果が分かる形で書く。
- 準備 → 実行 → 検証（Arrange / Act / Assert）の順に書き、1つのテストで検証する振る舞いは1つにする。
- 要素は `getByRole` / `getByLabelText` など、ユーザーから見える情報で取得する。`data-testid` は最後の手段にする。

### 網羅性
- 正常系だけでなく、異常系と境界値（0件、空文字、上限値など）もテストする。
- 機能追加・バグ修正の際は、その振る舞いを検証するテストを追加する。

### 保守性
- 内部 state やクラス名などの実装の詳細ではなく、ユーザーから見た振る舞いを検証する。
- テストデータは生成用の関数にまとめ、各テストでは必要な値だけを上書きする。
- 期待値はテスト内でロジックを再計算せず、具体的な値で書く。

### 独立性
- 各テストは単独でも、どの順番で実行しても通るようにし、他のテストの結果や共有の可変な状態に依存しない。
- Vitest の `globals` を無効にしているため、Testing Library の自動クリーンアップが働かない。描画するテストファイルでは `afterEach(cleanup)` を呼ぶ。
- モックやフェイクタイマーは `afterEach` で元に戻す（`vi.restoreAllMocks()` / `vi.useRealTimers()`）。

### 状態遷移
- 状態を持つ機能（タスクのステータス移動など）は、許可された遷移と禁止された遷移の両方をテストする。
- 「操作前の状態 → 操作 → 操作後の状態」を検証し、操作の結果が画面に反映されることまで確認する。

### モック方針
- モックは外部との境界（API 通信、現在日時、jsdom で動かない `next/navigation` などの Next.js の機能）に限定し、自前のコンポーネントや関数はモックしない。
- 日時に依存する処理は `vi.useFakeTimers()` と `vi.setSystemTime()` で日時を固定する。
- モックの返り値は、各テストの中で明示的に設定する。

## 技術スタック

| 分類 | 使用技術 |
| --- | --- |
| フレームワーク | Next.js 16.5（App Router / Turbopack） |
| UI | React 19.3 |
| 言語 | TypeScript 5.9（`strict: true`） |
| スタイリング | Tailwind CSS 4.3（`@tailwindcss/turbopack` で処理） |
| フォント | `next/font/google`（Geist / Geist Mono） |
| Lint | ESLint 10 + `eslint-config-next`（core-web-vitals / typescript） |
| データベース | Supabase（`@supabase/supabase-js` 2.120 + `@supabase/ssr` 0.12） |
| テスト | Vitest 5 + React Testing Library 16 + jsdom 31 |
| パッケージ管理 | npm（`package-lock.json`） |
| 実行環境 | Node.js 24.15 以上（Vitest 5 / jsdom 31 の要件） |

## フォルダ構成

```
task-kanban/
├── src/
│   ├── app/              # App Router のルート（ページ・レイアウト）
│   │   ├── layout.tsx    # ルートレイアウト（フォント・globals.css の読み込み）
│   │   ├── page.tsx      # トップページ (/)
│   │   ├── globals.css   # Tailwind の読み込みとテーマ変数 (@theme inline)
│   │   └── favicon.ico
│   ├── lib/
│   │   └── supabase/
│   │       ├── env.ts             # 環境変数の取得（未設定ならエラー）
│   │       ├── client.ts          # Client Component 用クライアント
│   │       ├── server.ts          # Server Component / Server Action / Route Handler 用クライアント
│   │       └── checkConnection.ts # 接続確認（Auth のヘルスチェック）
│   └── instrumentation.ts # サーバー起動時に Supabase の接続を確認
├── .env.example          # 環境変数のキー一覧（値は .env.local に書く）
├── public/               # 静的ファイル（/ 直下で配信される SVG など）
├── __tests__/            # Vitest のテストファイル
├── next.config.ts        # Next.js 設定（Cache Components・Turbopack ルール）
├── vitest.config.mts     # Vitest 設定
├── eslint.config.mjs     # ESLint flat config
├── tsconfig.json         # パスエイリアス @/* → ./src/*
└── AGENTS.md             # next dev が自動生成するエージェント向け指示
```

## コマンド

```bash
npm run dev        # 開発サーバー (http://localhost:3000)
npm run build      # 本番ビルド
npm run lint       # ESLint (flat config: eslint.config.mjs)
npx tsc --noEmit   # 型チェック

npm test                                  # Vitest (watch モード)
npm run test:run                          # Vitest を1回だけ実行 (CI 向け)
npx vitest run __tests__/page.test.tsx    # 単一ファイルのみ実行
npx vitest run -t "テスト名の一部"          # テスト名で絞り込み
```

## アーキテクチャ・構成のポイント

- **App Router + `src/` ディレクトリ構成**。ルートは `src/app/`。パスエイリアス `@/*` → `./src/*`。
- **`next.config.ts` で実験的機能を有効化**: `cacheComponents: true`（Cache Components）と `partialPrefetching: true`。データ取得・キャッシュ・プリフェッチ周りを書く際は、これらを前提にドキュメントを確認すること。
- **Tailwind CSS v4 は PostCSS ではなく Turbopack ローダー (`@tailwindcss/turbopack`) で処理**しており、`next.config.ts` の `turbopack.rules` に設定がある。PostCSS 設定ファイルや `tailwind.config.*` は存在しない。テーマ変数は `src/app/globals.css` の `@theme inline` で定義。
- `LayoutProps<"/">` のようなルート型ヘルパーは Next.js が生成するグローバル型（`.next/types`）。

## Supabase

- **環境変数**: `NEXT_PUBLIC_SUPABASE_URL` と `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` の2つ（キー一覧は `.env.example`）。実際の値は `.env.local` に書き、コミットしない。キーは旧来の anon キーではなく、公開キー（`sb_publishable_...`）を使う。シークレットキーはブラウザに渡るため `NEXT_PUBLIC_` 付きの変数に入れない。
- **環境変数は直接読まず、`getSupabaseEnv()`（`src/lib/supabase/env.ts`）を通して取得する**。値がないときは分かりやすいエラーを投げる。
- **クライアントは用途で使い分ける**:
  - Client Component → `@/lib/supabase/client` の `createClient()`（同期）。
  - Server Component / Server Action / Route Handler → `@/lib/supabase/server` の `createClient()`（**async**。`await createClient()` で使う）。リクエストごとに作成し、モジュールのトップレベルで共有しない。
- `server.ts` は `@supabase/ssr` 推奨の `getAll` / `setAll` で Cookie を扱う（非推奨の `get` / `set` / `remove` は使わない）。Server Component からは Cookie を書き込めないため `setAll` の例外は握りつぶしている。認証を導入してセッションを更新する場合は Proxy（旧 Middleware）での実装が別途必要。
- **起動時の接続確認**: `src/instrumentation.ts` の `register()` が Node.js ランタイムでのみ `checkSupabaseConnection()` を実行し、**失敗時だけ** `console.error` で `[supabase] 接続に失敗しました: <理由>` を出す（成功時は何も出さない）。`register()` はサーバー起動時に1回しか呼ばれないため、`.env.local` や `instrumentation.ts` を変更したら dev サーバーを再起動する。
- 接続確認はテーブルに依存しないよう `/auth/v1/health` に `apikey` ヘッダー付きで問い合わせている（タイムアウト 5 秒）。
- テストでは `vi.stubEnv` で環境変数を、`vi.stubGlobal("fetch", ...)` で通信を差し替え、`afterEach` で `vi.unstubAllEnvs()` / `vi.unstubAllGlobals()` を呼んで元に戻す（例: `__tests__/checkConnection.test.ts`）。

## テスト

- `@/` エイリアスは `vite-tsconfig-paths` プラグインではなく Vite 標準の `resolve.tsconfigPaths: true` で解決している（プラグインは非推奨のため削除済み）。
- テストファイルはルートの `__tests__/` に配置（`app` 配下に同居させることも可能）。
- Vitest は **async Server Component に非対応**。また jsdom では App Router のナビゲーションランタイムが動かないため、それらは E2E テストで検証する。
