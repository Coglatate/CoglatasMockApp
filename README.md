# CoglatasMockApp

Coglatas の画面を **Angular 22 と Storybook 11** で試せる静的デモです。閲覧者は配信済みの URL をブラウザで開くだけで操作できます。.NET、DB、アプリのログイン、ローカルサーバーは不要です。架空の組織と 2026 年 10 月 18 日のサンプルを使います。

## ブラウザで試す

静的サイトのトップで「Demo → 操作デモ → ホームから始める」が開きます。左上の Coglatas を押すと、発表用の画面が別タブで開きます。

| 表示 | 配信先のルートからのパス | 試せること |
| --- | --- | --- |
| Storybook | `./` | 画面選択、表示幅の変更、操作デモ |
| 発表用 | `./demo.html#/home` | ホームから各機能へ移動し、Storybook の一覧を隠して実演 |
| 本体の Angular 画面 | `./?path=/story/product-workflow--workspaces` | ワークスペース → プロジェクト → タスクの編集と保存 |
| 権限の比較 | `./?path=/story/product-workflow--read-only` | 同じタスクの閲覧専用状態 |
| 計画変更 | `./?path=/story/demo--release` | 工数を変更して差分・検証・レビュー・反映へ進む |
| 会話から作業へ | `./?path=/story/demo--conversation` | スレッド返信、タスク確認、ファイルの関連付け |

### Story の使い分け

- **Demo（5件）**　「ホームから始める」と発表用画面は、操作結果を同じブラウザの localStorage に保存します。残りの4件は、サインイン・会話・計画変更・発表への回答から個別に開始できます。
- **Product → Workflow（4件）**　[Coglatate/Coglatas の固定リビジョン](https://github.com/Coglatate/Coglatas/tree/393669485fa9c90855882c250579aecb3c927219/frontend/src/app)からワークスペース、プロジェクト一覧、タスク詳細の Angular コンポーネントとスタイルをビルドします。ナビゲーションとプロジェクト内のタスク表はデモ専用です。通信はメモリ内の `HttpBackend` が受け、更新を同じ Story 内の一覧にも反映します。別の Story への切り替えで初期状態に戻ります。
- **Penpot（41件）**　Approved Dark をもとにした画面ごとの入口です。Demo と同じ HTML・CSS・JavaScript のモックを Angular のコンポーネント内で開きます。個別に開始した場合はブラウザに保存した通しデモのデータから独立し、開き直すとリセットされます。

Product と Penpot は別々のデータを使います。これらの件数は表示状態を含む Story の数です。

### 発表時の操作

- **検索**　上部の検索欄、または Ctrl + K / ⌘ + K。タスク ID、プロジェクト名、ファイル名、会話の内容で移動できます。
- **やり直し**　「ヘルプ」→「デモを初期状態に戻す」。設定からも初期化できます。
- **スマートフォン**　左上のメニューから画面を切り替えます。横に長いボードやガントはスクロールできます。
- **保存**　変更はブラウザの localStorage に保存します。ファイルを直接開いた場合の保持期間や保存範囲はブラウザの設定に依存します。

## 通しデモの進め方

| 入口 | 操作と確認ポイント |
| --- | --- |
| ホーム → チーム → デザイン | 「2件の返信」を開いて返信します。会話へ戻り、添付のデザインファイルをプレビューできます。 |
| チーム → デザイン → トップページのコーディング | タスクの状態やチェック項目を更新し、同じプロジェクトのファイルを関連付けます。親プロジェクトのボードに変更が反映されます。 |
| ホーム → プロジェクト → Coglatas Release | 概要、タスク、ボード、ガントを切り替えます。ボードではドラッグまたは「状態を変更」が使えます。 |
| Coglatas Release → ProjectIDE で開く | Graph で CG-204 を選択し、Inspector で 3 日から 4 日への変更案を保存します。幅が狭い場合は「詳細」で Inspector を表示できます。 |
| Semantic Diff → Merge Gate | 検証、レビュー承認、Merge の順で進めます。反映後にタスク詳細で予定工数を確認できます。 |
| フィードバック → 自分の発表 | 回答を入力して、件数、平均点、コメントの変化を確認します。 |
| レポート → 監査・検証センター | イベントを選び、対象の画面や CSV プレビューに移動できます。 |

## 通しデモの範囲

- 本番の認証や通信は行いません。招待、会議、ファイル転送、承認、検証、実行は画面上でのシミュレーションです。ファイルはメタデータと簡易プレビューのみを扱います。
- プロジェクトの集計にはデモ対象外のタスクを含みます。操作可能なサンプルの状態変更分を集計に反映します。ワークスペースとロールは表示用で、アクセス制御は実装していません。
- ProjectIDE では各プロジェクトの工数変更案を一度に 1 件扱います。代表タスク最大 2 件の実行順を表示できます。承認は同じ端末で模擬します。
- 入力には架空のデータを使ってください。ブラウザ間の同期はありません。

## 画面の参照元

添付の CoglatasUI の Approved Dark を優先し、G04、W09、PV13、TK03、IDE18–22、VC10–12、チーム・DM、FHV05–10、AD08 などをもとに、HTML、CSS、JavaScript で構成しました。ホームのカバー写真は添付内の WebP 素材です。全フレームの複製や本番の機能一覧ではありません。

[Coglatas の Angular ルート](https://github.com/Coglatate/Coglatas/blob/main/frontend/src/app/app.routes.ts)、[プロジェクト](https://github.com/Coglatate/Coglatas/tree/main/frontend/src/app/features/projects)、[メッセージング](https://github.com/Coglatate/Coglatas/tree/main/frontend/src/app/features/messaging)、[発表フィードバック](https://github.com/Coglatate/Coglatas/blob/main/frontend/src/app/features/aq/aq-feedback.ts) を参照し、階層、表示の切り替えや操作をデモ向けに再構成しています。アイコンは Lucide 1.8.0 の一部を使用しています。[利用条件](assets/LUCIDE-LICENSE.txt)

## ビルドと検証

開発環境には Git、Node.js 24.15 以降の 24 系と npm を推奨します。初回ビルド時に固定した Coglatas のソースを Git で取得します。実行時に GitHub やアプリの API へ接続する必要はありません。

```sh
npm ci
npm test
npm run build-storybook
node tests/smoke.mjs storybook-static/demo.html
npx playwright install chromium
npm run test:browser
```

- **静的配信**　`storybook-static/` の中身全体を同じ階層構成で HTTPS 配信します。サブディレクトリにも配置できます。GitHub のソース表示ページとは別に静的配信先が必要です。
- **手元での開発**　`npm run storybook` で起動します。ルート直下の HTML、CSS、JS を変更したときは再起動すると埋め込み用の `demo.html` も再生成されます。
- **オフラインでの発表**　`storybook-static/demo.html` は単体で開けます。通しデモだけならリポジトリ直下の `index.html` を開くか、`node build.mjs` で単一 HTML を作れます。Storybook 全体は HTTP(S) で利用します。
- **テスト**　Playwright が配信ファイルをブラウザに直接渡し、API、外部リクエスト、WebSocket、ページエラーを検出します。デスクトップとスマートフォン幅での操作、個別 Story の表示、保存データの分離、本体のタスク編集と閲覧専用状態を検査します。インストール済みの Chromium を使う場合は `CHROMIUM_PATH` で指定できます。

本体側の取り込み先は `vendor/` です。更新時は `scripts/prepare.mjs` で固定したコミットと依存関係を確認し、再ビルドと操作テストを行います。本体ソースと生成ファイルは Git 管理対象外です。製品コードには [Coglatas の利用条件](https://github.com/Coglatate/Coglatas/blob/393669485fa9c90855882c250579aecb3c927219/LICENSE) が適用されます。本体画面に必要な11種類のアイコンは Lucide の SVG から生成します。
