// すべての見本を、ライトとダークで axe にかける。見本を足せば、ここに何も書かなくても検査される。
import { readFileSync } from "node:fs";
import { test } from "@playwright/test";
import { expectNoViolations, openStory } from "./helpers";

const index = JSON.parse(readFileSync(new URL("../storybook-static/index.json", import.meta.url), "utf8")) as {
  entries: Record<string, { id: string; title: string; name: string; type: string }>;
};
const stories = Object.values(index.entries).filter((e) => e.type === "story");

for (const scheme of ["light", "dark"]) {
  for (const story of stories) {
    test(`axe: ${story.title} / ${story.name}（${scheme}）`, async ({ page }) => {
      await openStory(page, story.id, `scheme:${scheme};vision:standard`);
      await expectNoViolations(page);
    });
  }
}
