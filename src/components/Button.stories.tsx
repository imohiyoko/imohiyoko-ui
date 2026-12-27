import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button";

const meta = { title: "部品/Button", component: Button, args: { children: "保存する" } } satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Quiet: Story = { args: { variant: "quiet", children: "やめる" } };
export const Danger: Story = { args: { variant: "danger", children: "削除する" } };
export const Disabled: Story = { args: { isDisabled: true } };
export const Pending: Story = { args: { isPending: true, children: "保存しています" } };
export const LongText: Story = { args: { children: "とても長い言葉の入ったボタンでも折り返さずに読めること" } };
