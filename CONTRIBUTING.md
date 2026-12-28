# 開発への参加

imohiyoko-ui に足りないもの、困ったこと、直したほうがよいところがあれば、気軽に Issue や Pull Request をください。小さな誤字の直しも歓迎します。日本語でも英語でもかまいません（Issues and pull requests in English are welcome）。

**脆弱性だけは、公開の Issue や Pull Request に書かないでください。** 報告の方法は [SECURITY.md](SECURITY.md) にあります。

## Issue

- **足りない機能**：何をしたいのか、今はどこで困っているのかを書いてください。作り方の案は無くてもかまいません
- **不具合**：使っている版（コミット）、構成、再現の手順、期待した結果と実際の結果を書いてください。ログや設定を貼るときは、鍵・トークン・個人情報を消してください

## Pull Request

- 小さな直しは、Issue なしでそのまま送ってください
- 大きな機能や、API・設定・保存の形が変わるものは、先に Issue で相談してください。作ったあとで方針が合わないことを防ぐためです
- 1 つの Pull Request には 1 つの目的だけを入れ、何を・なぜ変えたかを書いてください
- 振る舞いを変えたら、テストと文書も一緒に直してください
- CI が通り、メンテナーのレビューが済んだらマージします

## 手元での確かめ方

Node.js 22 以上が必要です。CI と同じ 1 つのコマンドで全部を確かめます。

```sh
make install && npx playwright install --with-deps chromium   # 最初の 1 回だけ（e2e で使うブラウザ）
make check       # lint → 型 → 配色 → ビルド → 見本のビルド → axe とキーボードの e2e
make storybook   # 見本を http://localhost:6006 で開く
```

手元の Chromium の版が Playwright と違うときは、`PW_CHROMIUM_PATH=/path/to/chrome make check` で動かします。

## このリポジトリの決まり

部品・配色・見本・テストの決まりは [AGENTS.md](AGENTS.md) にあります（人にも同じ決まりです）。とくに次を守ってください。

- 部品は React Aria Components の上に作り、足したら状態ごとの見本（`*.stories.tsx`）も足します
- 色は `src/tokens/palette.css` の変数だけを使い、状態を色だけで伝えません
- 画面にバックエンドの役割（ログイン・権限の判定など）を持たせません

## ライセンス

送ってもらった変更は、このリポジトリと同じ [Apache License 2.0](LICENSE) で提供されるものとして扱います（同ライセンスの第 5 条）。別の契約書（CLA）への署名は要りません。ほかから持ってきたコードを含むときは、出どころとライセンスを Pull Request に書いてください。
