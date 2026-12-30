// 部品の言葉を英語にしたとき、部品が出す言葉と読み上げの名前に日本語が残らないことを確かめる。
import { expect, test } from "@playwright/test";
import { expectNoViolations, openStory } from "./helpers";

const EN = "scheme:light;vision:standard;locale:en";

test("英語：表示設定の言葉がすべて英語になる", async ({ page }) => {
  await openStory(page, "画面-appshell--hr-screen", EN);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Show more" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Switch company/ })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Menu" })).toBeVisible();
  await page.getByRole("button", { name: "Display settings" }).click();
  const dialog = page.getByRole("dialog", { name: "Display settings" });
  await expect(dialog.getByRole("group", { name: "Color vision" })).toBeVisible();
  await expect(dialog).not.toContainText(/[\u3040-\u30ff\u4e00-\u9fff]/);
  await expectNoViolations(page);
});

test("英語：入力のダイアログのボタンと必須の印が英語になる", async ({ page }) => {
  await openStory(page, "部品-formdialog--all-fields", EN);
  await page.getByRole("button", { name: "商談を足す" }).click();
  const dialog = page.getByRole("dialog", { name: "商談を足す" });
  await expect(dialog.getByRole("textbox", { name: "商談の名前 (required)" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeVisible();
});
