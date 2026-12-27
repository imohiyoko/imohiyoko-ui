# imohiyoko-ui

サービスで共通に使う画面の部品（React と [React Aria Components](https://react-aria.adobe.com/)）と配色。アクセシビリティ（WCAG 2.2 AA）を土台から組み込む。Go の共通ライブラリは [imohiyoko-go](https://github.com/imohiyoko/imohiyoko-go)。

- 配色：見え方 5 種類（標準・P 型・D 型・T 型・色を使わない）× ライト・ダーク。コントラスト比と状態の色の見分けやすさを `make check` が確かめる
- 部品：`Button`・`Status`・`Tag`・`TextField`・`Dialog`・`ConfirmDialog`・`DataTable`・`DisplaySettings`
- 使い方の決まりは [AGENTS.md](AGENTS.md)

## 使う

```sh
npm install @imohiyoko/ui react react-dom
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

## 確かめる

Node.js 22 以上が要る。手元でも CI でも同じ 1 つのコマンドで全部を確かめる。

```sh
make check       # lint → 型 → 配色 → ビルド → 見本のビルド → axe とキーボードの e2e
make storybook   # 見本を http://localhost:6006 で開く
```

手元の Chromium の版が Playwright と違うときは、`PW_CHROMIUM_PATH=/path/to/chrome make check`。

## ライセンス

[Apache-2.0](LICENSE)。配色の寸法の考え方は freee の [vibes](https://github.com/freee/vibes)（Apache-2.0）を参考にした（コード・色の値は使っていない）。
