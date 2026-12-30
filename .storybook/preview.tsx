import type { Preview } from "@storybook/react-vite";
import { useLayoutEffect, type ReactNode } from "react";
import { setLanguage } from "../src/i18n/language";
import "../src/tokens/palette.css";
import "../src/tokens/base.css";
import "../src/components/components.css";

// 見本の切り替え（globals）が変わったときだけ、表示設定に渡す。表示設定のダイアログで選んだ値を上書きしない。
// 画面の枠（AppShell）の見本は、自分で main を持つので、ここでは main で包まない（main が 2 つになるため）。
function Frame({
  scheme,
  vision,
  locale,
  shell,
  children,
}: {
  scheme: string;
  vision: string;
  locale: string;
  shell: boolean;
  children: ReactNode;
}) {
  useLayoutEffect(() => {
    document.documentElement.dataset.scheme = scheme;
    document.documentElement.dataset.vision = vision;
  }, [scheme, vision]);
  useLayoutEffect(() => setLanguage(locale), [locale]);
  if (shell) return <>{children}</>;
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
    locale: {
      description: "部品の言葉",
      toolbar: { title: "言葉", items: ["ja", "en"], dynamicTitle: true },
    },
  },
  initialGlobals: { scheme: "light", vision: "standard", locale: "ja" },
  decorators: [
    (Story, context) => (
      <Frame
        scheme={String(context.globals.scheme ?? "light")}
        vision={String(context.globals.vision ?? "standard")}
        locale={String(context.globals.locale ?? "ja")}
        shell={context.parameters.shell === true}
      >
        <Story />
      </Frame>
    ),
  ],
  parameters: { layout: "fullscreen" },
};

export default preview;
