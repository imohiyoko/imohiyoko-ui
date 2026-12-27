// キーボードだけで使えることと、読み上げに必要な名前・状態が付いていることを、役割と名前で確かめる。
import { expect, test } from "@playwright/test";
import { expectNoViolations, openStory } from "./helpers";

test("確認の段：キーボードで開き、最初は取り消しにフォーカスし、Escape で閉じてきっかけに戻る", async ({ page }) => {
  await openStory(page, "部品-dialog--confirm");
  const trigger = page.getByRole("button", { name: "取引先を削除する" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("alertdialog", { name: "取引先を削除しますか" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "やめる" })).toBeFocused();
  await expectNoViolations(page);
  // フォーカスはダイアログの中を回る
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "削除する" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "やめる" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("入力のダイアログ：開くと入力欄にフォーカスし、名前が付いている", async ({ page }) => {
  await openStory(page, "部品-dialog--form");
  await page.getByRole("button", { name: "取引先を足す" }).click();
  const dialog = page.getByRole("dialog", { name: "取引先を足す" });
  await expect(dialog.getByRole("textbox", { name: "会社名" })).toBeFocused();
  await expectNoViolations(page);
});

test("表示設定：型をキーボードで選ぶとすぐ反映され、2つ以上なら複数の型向けの配色になる", async ({ page }) => {
  await openStory(page, "部品-dialog--display");
  await page.getByRole("button", { name: "表示設定" }).click();
  const group = page.getByRole("group", { name: "色の見え方" });
  await expect(group).toBeVisible();
  await expectNoViolations(page);
  const html = page.locator("html");
  const p = group.getByRole("checkbox", { name: /赤が暗く見える/ });
  await p.focus();
  await page.keyboard.press("Space");
  await expect(p).toBeChecked();
  await expect(html).toHaveAttribute("data-vision", "p");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const t = group.getByRole("checkbox", { name: /青と黄が近く見える/ });
  await expect(t).toBeFocused();
  await page.keyboard.press("Space");
  await expect(html).toHaveAttribute("data-vision", "multi");
  await expect(page.getByRole("status").filter({ hasText: "複数の型向け" })).toBeVisible();
  await expectNoViolations(page);
  // 色を使わない を選ぶと、ほかの型より優先する
  await page.keyboard.press("Tab");
  await expect(group.getByRole("checkbox", { name: /色を使わない/ })).toBeFocused();
  await page.keyboard.press("Space");
  await expect(html).toHaveAttribute("data-vision", "a");
});

test("表：見出しを Enter で並べ替え、矢印キーで行を移る", async ({ page }) => {
  await openStory(page, "部品-datatable--default");
  const table = page.getByRole("grid", { name: "商談" });
  const amount = table.getByRole("columnheader", { name: /金額/ });
  await expect(amount).toHaveAttribute("aria-sort", "descending");
  await amount.focus();
  await page.keyboard.press("Enter");
  await expect(amount).toHaveAttribute("aria-sort", "ascending");
  await page.keyboard.press("ArrowDown");
  await expect(table.getByRole("row").nth(1)).toContainText("追加ライセンス");
});

test("表：0 件なら、その言葉を出す", async ({ page }) => {
  await openStory(page, "部品-datatable--empty");
  await expect(page.getByText("まだありません")).toBeVisible();
});

test("入力欄：エラーを入力欄に結び付けて読み上げる", async ({ page }) => {
  await openStory(page, "部品-textfield--invalid");
  const input = page.getByRole("textbox", { name: "メール" });
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(input).toHaveAccessibleDescription(/メールの形ではありません/);
});
