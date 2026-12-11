# CoglatasMockApp

Coglatas の画面遷移を試せる、日本語のオフラインデモです。架空の組織と 2026 年 10 月 18 日のデータで始まります。

## 起動

リポジトリ一式を展開して、ルートの `index.html` を新しい Chrome、Edge、Firefox、Safari などで開きます。ビルド、API キー、ログインは不要です。静的サーバーでの配信にも対応しています。

- **検索**　上部の検索欄、または Ctrl + K / ⌘ + K。タスク ID、プロジェクト名、ファイル名、会話の内容で移動できます。
- **やり直し**　「ヘルプ」→「デモを初期状態に戻す」。設定からも初期化できます。
- **スマートフォン**　左上のメニューから画面を切り替えます。横に長いボードやガントはスクロールできます。
- **保存**　変更はブラウザの localStorage に保存します。ファイルを直接開いた場合の保持期間や保存範囲はブラウザの設定に依存します。

## デモの進め方

| 入口 | 操作と確認ポイント |
| --- | --- |
| ホーム → チーム → デザイン | 「2件の返信」を開いて返信します。会話へ戻り、添付のデザインファイルをプレビューできます。 |
| チーム → デザイン → トップページのコーディング | タスクの状態やチェック項目を更新し、同じプロジェクトのファイルを関連付けます。親プロジェクトのボードに変更が反映されます。 |
| ホーム → プロジェクト → Coglatas Release | 概要、タスク、ボード、ガントを切り替えます。ボードではドラッグまたは「状態を変更」が使えます。 |
| Coglatas Release → ProjectIDE で開く | Graph で CG-204 を選択し、Inspector で 3 日から 4 日への変更案を保存します。幅が狭い場合は「詳細」で Inspector を表示できます。 |
| Semantic Diff → Merge Gate | 検証、レビュー承認、Merge の順で進めます。反映後にタスク詳細で予定工数を確認できます。 |
| フィードバック → 自分の発表 | 回答を入力して、件数、平均点、コメントの変化を確認します。 |
| レポート → 監査・検証センター | イベントを選び、対象の画面や CSV プレビューに移動できます。 |

## デモの範囲

- 本番の認証や通信は行いません。招待、会議、ファイル転送、承認、検証、実行は画面上でのシミュレーションです。ファイルはメタデータと簡易プレビューのみを扱います。
- プロジェクトの集計にはデモ対象外のタスクを含みます。操作可能なサンプルの状態変更分を集計に反映します。ワークスペースとロールは表示用で、アクセス制御は実装していません。
- ProjectIDE では各プロジェクトの工数変更案を一度に 1 件扱います。代表タスク最大 2 件の実行順を表示できます。承認は同じ端末で模擬します。
- 入力には架空のデータを使ってください。ブラウザ間の同期はありません。

## 画面の参照元

添付の CoglatasUI の Approved Dark を優先し、G04、W09、PV13、TK03、IDE18–22、VC10–12、チーム・DM、FHV05–10、AD08 などをもとに、HTML、CSS、JavaScript で構成しました。ホームのカバー写真は添付内の WebP 素材です。全フレームの複製や本番の機能一覧ではありません。

[Coglatas の Angular ルート](https://github.com/Coglatate/Coglatas/blob/main/frontend/src/app/app.routes.ts)、[プロジェクト](https://github.com/Coglatate/Coglatas/tree/main/frontend/src/app/features/projects)、[メッセージング](https://github.com/Coglatate/Coglatas/tree/main/frontend/src/app/features/messaging)、[発表フィードバック](https://github.com/Coglatate/Coglatas/blob/main/frontend/src/app/features/aq/aq-feedback.ts) を参照し、階層、表示の切り替えや操作をデモ向けに再構成しています。アイコンは Lucide 1.8.0 の一部を使用しています。[利用条件](assets/LUCIDE-LICENSE.txt)

## 開発とテスト

画面の追加は `C.pages` に描画関数、`C.action` にクリック時の処理を登録します。共通の状態と初期データは `core.js` と `data.js` にあります。ハッシュルーティングを採用し、例えば `index.html#/projects/4/tasks/CG-204` を直接開けます。

Node.js 22 以降で次のコマンドを実行できます。npm パッケージのインストールは不要です。

```sh
node tests/smoke.mjs
node build.mjs
node tests/smoke.mjs CoglatasMockApp.html
```

`build.mjs` は画像、スタイル、スクリプト、アイコンの利用条件を埋め込んだ単一 HTML を生成します。テストは Node の模擬 DOM 上で、リンク先の生成、操作による状態変化、入力値の扱い、レビューの条件、保存を検査します。ブラウザのレイアウトや実際のドラッグ操作は別途確認する必要があります。
