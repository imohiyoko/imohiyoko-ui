# imohiyoko-ui

サービスで共通に使う画面の部品（React と [React Aria Components](https://react-aria.adobe.com/)）と配色。アクセシビリティ（WCAG 2.2 AA）を土台から組み込む。Go の共通ライブラリは [imohiyoko-go](https://github.com/imohiyoko/imohiyoko-go)。

- 配色：見え方 5 種類（標準・P 型・D 型・T 型・色を使わない）× ライト・ダーク。コントラスト比と状態の色の見分けやすさを `make check` が確かめる
- 部品：`Button`・`Status`・`Tag`・`TextField`・`TextArea`・`Select`・`Dialog`・`ConfirmDialog`・`FormDialog`・`DataTable`・`Panel`・`DisplaySettings`
- 画面の枠：`AppShell`（本文へ移るリンク・サービスの切り替え・メニュー・表示設定・ログアウト・本文・知らせ）。会社の名前と切り替えは `CompanySwitcher` を `account` に渡す（どの会社に切り替えられるかは BFF が決める）。メニューの中身やサービスの名前は各サービスから渡す
- エラーの出し方：入力欄のエラーは入力欄に結び付ける（`TextField` など）、保存や削除の失敗はダイアログを閉じずに理由を出す（`FormDialog`・`ConfirmDialog`）、画面全体のエラー（権限がない・見つからない・通信の失敗）は `ErrorNotice`、操作の結果は `useToast`。ログイン切れ（401）はログインの画面へ送る
- 画面の道具：`createClient`（API の呼び出しと、失敗を利用者の言葉に直す）・`useCursorList`（一覧の続きを読む）・`useHashRoute`（#/画面/ID の切り替え）・`formatDay` など
- 使い方の決まりは [AGENTS.md](AGENTS.md)

## 使う

版は [Releases](https://github.com/imohiyoko/imohiyoko-ui/releases) に、ビルド済みの包み（`.tgz`）として置く。版を指定して入れる。

```sh
npm install https://github.com/imohiyoko/imohiyoko-ui/releases/download/v0.4.0/imohiyoko-ui-0.4.0.tgz react react-dom
```

```html
<!-- index.html の <head>。表示設定を最初の描画の前に反映する（色のちらつきを防ぐ） -->
<script src="/assets/display-init.js"></script>
```

```tsx
import "@imohiyoko/ui/palette.css";
import "@imohiyoko/ui/base.css";
import "@imohiyoko/ui/components.css";
import { Button, ConfirmDialog, DataTable } from "@imohiyoko/ui";
```

React を使わない画面（iam のログイン画面など）は、`palette.css` と `base.css` だけを読めば色と文字がそろう。

## 言葉を変える

部品が自分で出す言葉（「もっと見る」「ログアウト」、API の失敗の理由、表示設定など）は、日本語と英語を用意している。既定は日本語で、何もしなければ変わらない。最初の描画の前に選ぶ。

```tsx
import { pickLocale, setLanguage } from "@imohiyoko/ui";

setLanguage("en"); // 英語にする
setLanguage(pickLocale(["ja", "en"], "en")); // ブラウザの言語に合わせる。どちらでもなければ英語
setLanguage("ja", { logout: "サインアウト" }); // 一部だけ差し替える
setLanguage("fr", { logout: "Se déconnecter" /* … */ }); // ほかの言語。渡さなかった言葉は英語になる
```

- 差し替えられる言葉の一覧は型 `Messages`（[src/i18n/messages.ts](src/i18n/messages.ts)）
- `formatDay`・`formatDayTime` の書式と `<html lang>` も、選んだ言語になる
- 1 か所だけ変えるなら、今までどおり `loadMoreLabel` などで渡せる
- 必須や形式の誤りを伝える言葉はブラウザが出すので、ブラウザの言語になる

## 版を出す

`package.json` の `version` を上げる PR をマージすると、CI（`.github/workflows/release.yml`）が main で `make check` を通し、`npm pack` で作った `.tgz` を `v<版>` のタグの Release に付ける。同じ版の Release がもうあれば何もしない。

## 確かめる

Node.js 22 以上が要る。手元でも CI でも同じ 1 つのコマンドで全部を確かめる。

```sh
make check       # lint → 型 → 配色 → ビルド → 見本のビルド → axe とキーボードの e2e
make storybook   # 見本を http://localhost:6006 で開く
```

手元の Chromium の版が Playwright と違うときは、`PW_CHROMIUM_PATH=/path/to/chrome make check`。

## 開発への参加

足りないものや不具合があれば、気軽に Issue や Pull Request をください（[CONTRIBUTING.md](CONTRIBUTING.md)）。脆弱性は公開の場所に書かず、[SECURITY.md](SECURITY.md) の方法で報告してください。

## ライセンス

[Apache-2.0](LICENSE)。配色の寸法の考え方は freee の [vibes](https://github.com/freee/vibes)（Apache-2.0）を参考にした（コード・色の値は使っていない）。
