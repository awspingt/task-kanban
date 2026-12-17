# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

（上記 AGENTS.md の補足: App Router 向けドキュメントは `node_modules/next/dist/docs/app/` 配下。）

## コーディングルール

- 変更後は必ずテストを実行し、通ることを確認する。`npm test` は watch モードで終わらないため、1回だけ実行するときは `npm run test:run` を使う。あわせて `npx tsc --noEmit` と `npm run lint` も通す。
- 機能追加・仕様変更はテストを先に書き、失敗すること（Red）を確認してから実装して通す（Green）。
- 変更は1つの関心事に絞り、小さい単位で行う。
- 指示された範囲以外のコードは変更しない。
- コミット・プッシュは指示されたときだけ行う。コミットには今回の作業で変更したファイルだけを含め、`.mcp.json` や `.claude/` などユーザーが用意したファイルは確認してから含める。

## コーディング規約

- コンポーネントは関数コンポーネントで記述する。
- 変数名・関数名はキャメルケースで書く。
- コミットメッセージは日本語で書く。

## 禁止事項

- `console.log` を本番コードに残さない。正常時のログは出さず、運用上必要なエラーだけ `console.error` で出す（例: `src/instrumentation.ts`）。
- 既存のテストを削除しない。仕様変更で期待値が変わる場合は、テストを残したまま期待値を書き換える。
- `any` 型を使用しない。
- `.env.local` を読まない（権限で拒否される）。接続先の確認は Supabase MCP で行う。
- ユーザーが起動した dev サーバーを停止しない。`next dev` は同じディレクトリで2つ目を起動できないため、再起動が必要なときはユーザーに依頼する。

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

## アプリの仕様（タスクカンバン）

- トップページ（`/`）に見出し「タスクカンバン」と、「未着手 / 進行中 / 完了」の3列のカンバンを表示する。
- **追加**: 各列の見出し横の「＋」ボタンで、その列の中に追加フォームを開く。追加したタスクはその列のステータスで保存され、成功するとフォームは閉じる。
- **編集**: カードの「編集」でカードの中にフォームを開き、タイトル・内容・ステータスを変更する。ステータスを変えると対応する列へ移動する（ドラッグ&ドロップはなし）。
- **削除**: カードの「削除」で確認ダイアログを開き、「削除する」を押したときだけ削除する。
- 追加・編集・削除の結果は再読み込みなしで一覧にすぐ反映する。失敗時は一覧を変えずにエラーを表示する。
- 認証はまだない（全員が同じタスクを操作できる）。

## 技術スタック

| 分類 | 使用技術 |
| --- | --- |
| フレームワーク | Next.js 16.5（App Router / Turbopack） |
| UI | React 19.3 |
| 言語 | TypeScript 5.9（`strict: true`） |
| スタイリング | Tailwind CSS 4.3（`@tailwindcss/turbopack` で処理） |
| UI コンポーネント | shadcn/ui（CLI 4.24 / スタイル `base-nova`。土台は `@base-ui/react` 1.9、アイコンは `lucide-react`） |
| フォント | `next/font/google`（Geist / Geist Mono） |
| Lint | ESLint 10 + `eslint-config-next`（core-web-vitals / typescript） |
| データベース | Supabase（`@supabase/supabase-js` 2.120 + `@supabase/ssr` 0.12） |
| テスト | Vitest 5 + React Testing Library 16（+ user-event）+ jsdom 31 |
| パッケージ管理 | npm（`package-lock.json`） |
| 実行環境 | Node.js 24.15 以上（Vitest 5 / jsdom 31 の要件） |

## フォルダ構成

```
task-kanban/
├── src/
│   ├── app/              # App Router のルート（ページ・レイアウト）
│   │   ├── layout.tsx    # ルートレイアウト（フォント・globals.css の読み込み）
│   │   ├── page.tsx      # トップページ (/)。見出しと <TaskBoard /> を表示
│   │   ├── globals.css   # Tailwind・shadcn の読み込みとテーマ変数 (@theme inline / :root / .dark)
│   │   └── favicon.ico
│   ├── components/       # UI コンポーネント
│   │   ├── ui/               # shadcn/ui の部品（npx shadcn@latest add で追加。button.tsx / card.tsx / alert-dialog.tsx など）
│   │   ├── TaskBoard.tsx     # カンバン全体（一覧取得・追加・更新・削除の state 管理）
│   │   ├── TaskColumn.tsx    # ステータスごとの列（＋ボタンでその列のステータスのタスクを追加）
│   │   ├── TaskCard.tsx      # タスクカード（表示 ⇄ 編集の切り替え）
│   │   ├── TaskForm.tsx      # 追加・編集共用フォーム（列・カードの中に表示）
│   │   └── ConfirmDialog.tsx # 削除前の確認ダイアログ (role="alertdialog")
│   ├── lib/
│   │   ├── utils.ts          # cn()（クラス名の結合。shadcn 公式の cn パッケージを再エクスポート）
│   │   ├── tasks/
│   │   │   ├── types.ts      # Task 型・ステータスの並び順と表示名
│   │   │   ├── validation.ts # 入力チェック（DB の check 制約と同じ上限）
│   │   │   └── taskApi.ts    # tasks テーブルの CRUD
│   │   └── supabase/
│   │       ├── env.ts             # 環境変数の取得（未設定ならエラー）
│   │       ├── client.ts          # Client Component 用クライアント
│   │       ├── server.ts          # Server Component / Server Action / Route Handler 用クライアント
│   │       ├── database.types.ts  # DB の型（MCP で自動生成。手で編集しない）
│   │       └── checkConnection.ts # 接続確認（Auth のヘルスチェック）
│   └── instrumentation.ts # サーバー起動時に Supabase の接続を確認
├── .env.example          # 環境変数のキー一覧（値は .env.local に書く）
├── .mcp.json             # Claude Code 用の Supabase MCP サーバー設定（秘密情報なし）
├── public/               # 静的ファイル（/ 直下で配信される SVG など）
├── __tests__/            # Vitest のテストファイル
│   └── helpers/          # テスト用ヘルパー（fakeSupabase.ts など。テストとしては実行されない）
├── components.json       # shadcn/ui の設定（スタイル・エイリアス・CSS の場所）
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

## shadcn/ui

- **部品の追加は `npx shadcn@latest add <名前>`**（例: `npx shadcn@latest add card`）。`src/components/ui/` にソースがコピーされ、必要なパッケージも入る。手順やオプションは Context7 MCP で最新のドキュメントを確認する。
- `components/ui/` のファイルは自分のコードとして編集してよい。ただし `add` を `--overwrite` 付きでやり直すと上書きされる。
- 部品は Radix UI ではなく **Base UI（`@base-ui/react`）ベース**（`components.json` の `style: "base-nova"`）。props や合成の書き方は Radix 版と違うことがあるため、Base UI 版のドキュメントを参照する。
- クラス名の結合は `cn()` を使う。生成された部品は `cn` パッケージから直接 import しているが、自前のコンポーネントでは `@/lib/utils` から import する。
- **テーマの色は `globals.css` の CSS 変数で管理**する（`:root` がライト、`.dark` がダーク。`@theme inline` で `bg-primary` などのクラスに対応付け）。色を変えるときは部品ではなく変数を書き換える。
- **ダークモードは `.dark` クラスで切り替える**（`@custom-variant dark`）。OS の設定（`prefers-color-scheme`）では切り替わらず、現在はどこにも `.dark` を付けていないため常にライト表示。
- **`shadcn init` などで `globals.css` が書き換えられたら、フォントの変数を確認する**。導入時に `--font-sans: var(--font-sans)` と自分自身を参照する形にされ、Geist が効かなくなったため、`layout.tsx` が定義する `--font-geist-sans` を参照するよう直している。
- PostCSS は使っていない。`shadcn` の CLI は Tailwind v4 を検出して動くため、`postcss.config.*` を追加しない。
- **導入済みの部品**: `button` / `card` / `badge` / `input` / `textarea` / `label` / `native-select` / `alert` / `alert-dialog`。自前コンポーネントでは色を `zinc-*` などで直書きせず、`bg-card` / `text-muted-foreground` / `text-destructive` などテーマ変数のクラスを使う（例外: 列の差し色は `TaskColumn.tsx` の `statusAccents` で管理）。
- **ステータス選択は `NativeSelect`（ネイティブ `<select>`）を使う**。Base UI の `Select` はネイティブ要素ではなく、テストの `user.selectOptions` や E2E の `selectOption` が使えなくなるため。
- **`ConfirmDialog` は shadcn の `AlertDialog`（Base UI）で実装**している。親が描画している間だけ `open` で開き、閉じる操作は `onOpenChange` で `onCancel` に流す（処理中は `eventDetails.cancel()` で閉じさせない）。開いたときのフォーカスは `initialFocus` でキャンセルボタンに向ける。
- タスクカードは `<article>` として描画する必要があるため `Card` 部品は使わず、`TaskCard.tsx` で Card と同じクラスを当てている。

## Supabase

- **環境変数**: `NEXT_PUBLIC_SUPABASE_URL` と `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` の2つ（キー一覧は `.env.example`）。実際の値は `.env.local` に書き、コミットしない。キーは旧来の anon キーではなく、公開キー（`sb_publishable_...`）を使う。シークレットキーはブラウザに渡るため `NEXT_PUBLIC_` 付きの変数に入れない。
- **環境変数は直接読まず、`getSupabaseEnv()`（`src/lib/supabase/env.ts`）を通して取得する**。値がないときは分かりやすいエラーを投げる。
- **クライアントは用途で使い分ける**:
  - Client Component → `@/lib/supabase/client` の `createClient()`（同期）。
  - Server Component / Server Action / Route Handler → `@/lib/supabase/server` の `createClient()`（**async**。`await createClient()` で使う）。リクエストごとに作成し、モジュールのトップレベルで共有しない。
- `server.ts` は `@supabase/ssr` 推奨の `getAll` / `setAll` で Cookie を扱う（非推奨の `get` / `set` / `remove` は使わない）。Server Component からは Cookie を書き込めないため `setAll` の例外は握りつぶしている。認証を導入してセッションを更新する場合は Proxy（旧 Middleware）での実装が別途必要。
- **起動時の接続確認**: `src/instrumentation.ts` の `register()` が Node.js ランタイムでのみ `checkSupabaseConnection()` を実行し、**失敗時だけ** `console.error` で `[supabase] 接続に失敗しました: <理由>` を出す（成功時は何も出さない）。`register()` はサーバー起動時に1回しか呼ばれないため、`.env.local` や `instrumentation.ts` を変更したら dev サーバーを再起動する。
- 接続確認はテーブルに依存しないよう `/auth/v1/health` に `apikey` ヘッダー付きで問い合わせている（タイムアウト 5 秒）。
- **アプリと Claude Code は別経路で接続する**: アプリは公開キー（環境変数）で REST / Auth API に、Claude Code は `.mcp.json` の Supabase MCP にアカウントの OAuth で接続する。MCP はアカウント権限で動くため、テーブル作成や SQL 実行もできる。MCP が使えない（メンテナンスなど）ときもアプリには影響しない。
- テストでは `vi.stubEnv` で環境変数を、`vi.stubGlobal("fetch", ...)` で通信を差し替え、`afterEach` で `vi.unstubAllEnvs()` / `vi.unstubAllGlobals()` を呼んで元に戻す（例: `__tests__/checkConnection.test.ts`）。

### データベース（プロジェクト `kudzrsrurjxxxwbcxlgx`）

- **`public.tasks`**: `id`（uuid）、`title`（必須。前後の空白を除いて1〜100文字）、`description`（既定値は空文字、1000文字以内）、`status`（enum `task_status`: `todo` / `in_progress` / `done`、既定値は `todo`）、`created_at`、`updated_at`（トリガー `tasks_set_updated_at` で自動更新）。
- **スキーマの変更は Supabase MCP の `apply_migration` で行う**（DDL を `execute_sql` で流さない）。変更後は `get_advisors`（security）で警告を確認する。
- **新しいテーブルには `grant ... to anon, authenticated` が必要**。このプロジェクトでは API 用ロールに権限が自動で付与されないため、RLS ポリシーだけでは公開キーからアクセスできない（`permission denied for table` になる）。
- **RLS は有効で、現在は anon / authenticated に全操作を許可している（暫定）**。認証を導入したら、ユーザーごとに制限するポリシーへ置き換える。
- **権限・ポリシーの動作確認**は、`execute_sql` で `begin; set local role anon; ...; rollback;` のように公開キーと同じロールで実行し、ロールバックしてデータを残さない。
- **型の再生成**: スキーマを変えたら MCP の `generate_typescript_types` の出力で `src/lib/supabase/database.types.ts` を置き換える。両クライアントは `<Database>` 型付きで、`Task` などの型は `src/lib/tasks/types.ts` でここから導出している。
- 入力の上限（タイトル100文字・内容1000文字）は DB の check 制約と `src/lib/tasks/validation.ts` の両方にあるため、変えるときは両方を揃える。文字数は Postgres の `char_length` と同じくコードポイント単位で数える。

### タスク機能の実装方針

- 一覧の取得と CRUD は Client Component（`TaskBoard`）からブラウザ用クライアントで行う。Vitest は async Server Component に非対応のため、テストできる形を優先している。
- 追加は `TaskColumn` が列のステータスを付けて `TaskBoard` の `handleCreate(values, status)` を呼ぶ（`createTask(input, status)`）。編集は `TaskCard` の中で行う。
- `TaskForm` の `onSubmit` は保存に成功したら `true` を返し、呼び出し側（列・カード）がフォームを閉じる。
- 追加・更新は `.select().single()` で保存後の行を受け取り、その行で state を更新して即座に画面へ反映する（再取得はしない）。失敗したときは state を変えず、`role="alert"` でエラーを表示する。
- 削除は `ConfirmDialog` で確認してから行う。jsdom で動かない `<dialog>.showModal()` や `window.confirm` は使わない。
- **テストは `__tests__/helpers/fakeSupabase.ts` を使う**: `setupFakeSupabase({ tasks, failingMethods })` が環境変数と `fetch` を差し替え、`/rest/v1/tasks` への GET / POST / PATCH / DELETE に応答する（supabase-js 自体は本物を使う）。`requestsOf("POST")` で送信されたリクエスト（`method` / `url` / `body`）を確認でき、テストデータは `buildTask(overrides)` で作る。

## テスト

- `@/` エイリアスは `vite-tsconfig-paths` プラグインではなく Vite 標準の `resolve.tsconfigPaths: true` で解決している（プラグインは非推奨のため削除済み）。
- テストファイルはルートの `__tests__/` に配置（`app` 配下に同居させることも可能）。
- Vitest は **async Server Component に非対応**。また jsdom では App Router のナビゲーションランタイムが動かないため、それらは E2E テストで検証する。
- 操作は `@testing-library/user-event`（`userEvent.setup()`）で行う。`@testing-library/jest-dom` は入っていないため、検証は `toBeDefined()` / `toBeNull()` / `textContent` で行う。
- `it.each` で同じ値をテスト名に複数回使うときは、オブジェクト形式の引数と `$name` を使う（`%s` は引数を順に消費するため2つ目が `undefined` になる）。
- **画面要素のアクセシブルな名前**（テストではこれで取得する）:

  | 要素 | 取得方法 |
  | --- | --- |
  | 列 | `getByRole("region", { name: "未着手" })`（列見出しの `h2`） |
  | タスクカード | `getByRole("article", { name: <タスクのタイトル> })` |
  | 列の「＋」ボタン | `getByRole("button", { name: "未着手にタスクを追加" })` |
  | 追加・編集フォーム | `getByRole("form", { name: "タスクを追加" \| "タスクを編集" })`。入力欄は `getByLabelText("タイトル" \| "内容" \| "ステータス")` |
  | 削除の確認ダイアログ | `getByRole("alertdialog", { name: "タスクを削除しますか？" })` |
  | エラー表示 | `getByRole("alert")`（エラーがあるときだけ描画される） |
