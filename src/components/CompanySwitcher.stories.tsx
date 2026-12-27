import type { Meta, StoryObj } from "@storybook/react-vite";
import { CompanySwitcher } from "./CompanySwitcher";
import { ToastProvider } from "./Toast";

const meta = {
  title: "画面/CompanySwitcher",
  component: CompanySwitcher,
  decorators: [
    (Story) => (
      <ToastProvider>
        <Story />
      </ToastProvider>
    ),
  ],
  args: { current: "a", onSwitch: () => new Promise(() => {}) },
} satisfies Meta<typeof CompanySwitcher>;
export default meta;
type Story = StoryObj<typeof meta>;

/** 会社が 1 つなら、名前だけを出す。 */
export const One: Story = { args: { companies: [{ id: "a", label: "株式会社いもひよこ" }] } };

export const Several: Story = {
  args: {
    companies: [
      { id: "a", label: "株式会社いもひよこ" },
      { id: "b", label: "ひよこ商事株式会社" },
      { id: "c", label: "とても長い名前の会社　北海道から沖縄まで全国の店舗をまとめる株式会社" },
    ],
  },
};
