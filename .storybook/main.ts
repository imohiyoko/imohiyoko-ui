import { readFileSync } from "node:fs";
import type { StorybookConfig } from "@storybook/react-vite";

// 各サービスと同じく、表示設定（display-init.js）は <head> で同期に読む（色のちらつきを防ぐ）。
const displayInit = readFileSync(new URL("../src/tokens/display-init.js", import.meta.url), "utf8");

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.tsx"],
  framework: "@storybook/react-vite",
  core: { disableTelemetry: true },
  previewHead: (head) => `${head}<script>${displayInit}</script>`,
};

export default config;
