import type { Preview } from "@storybook/react-vite";
import { useLayoutEffect, type ReactNode } from "react";
import "../src/tokens/palette.css";
import "../src/tokens/base.css";
import "../src/components/components.css";

// 見本の切り替え（globals）が変わったときだけ、表示設定に渡す。表示設定のダイアログで選んだ値を上書きしない。
function Frame({ scheme, vision, children }: { scheme: string; vision: string; children: ReactNode }) {
  useLayoutEffect(() => {
    document.documentElement.lang = "ja";
    document.documentElement.dataset.scheme = scheme;
    document.documentElement.dataset.vision = vision;
  }, [scheme, vision]);
  return <main style={{ padding: "1.5rem" }}>{children}</main>;
}

// 見本は明るさと見え方を切り替えて見られる。e2e のテストは URL の globals でこれを選ぶ。
const preview: Preview = {
  globalTypes: {
    scheme: {
      description: "明るさ",
      toolbar: { title: "明るさ", items: ["light", "dark"], dynamicTitle: true },
    },
    vision: {
      description: "色の見え方",
      toolbar: { title: "見え方", items: ["standard", "p", "d", "t", "a", "multi"], dynamicTitle: true },
    },
  },
  initialGlobals: { scheme: "light", vision: "standard" },
  decorators: [
    (Story, context) => (
      <Frame scheme={String(context.globals.scheme ?? "light")} vision={String(context.globals.vision ?? "standard")}>
        <Story />
      </Frame>
    ),
  ],
  parameters: { layout: "fullscreen" },
};

export default preview;
