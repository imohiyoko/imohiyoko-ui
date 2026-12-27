import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

/** 目標の基準（WCAG 2.2 AA）に当たる axe のルール。 */
export const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/** 見本を 1 つ開く。scheme と vision は見本の切り替えと同じ値。 */
export async function openStory(page: Page, id: string, globals = "scheme:light;vision:standard") {
  await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=${globals}`);
  await expect(page.locator("#storybook-root > *").first()).toBeVisible();
}

/** axe で検査し、違反があれば、どのルールのどの要素かを並べて落とす。 */
export async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const found = violations.map((v) => `${v.id}（${v.help}）: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  expect(found).toEqual([]);
}
