import type { Meta, StoryObj } from "@storybook/react-vite";
import { Select } from "./Select";
import { TextArea } from "./TextArea";

const meta = { title: "部品/Select と TextArea", component: Select } satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;

const DEPTS = [
  { value: "sales", label: "営業部" },
  { value: "dev", label: "開発部" },
  { value: "hr", label: "人事部" },
];

export const Normal: Story = { args: { label: "部署", options: DEPTS, description: "いま所属している部署" } };
export const Selected: Story = { args: { label: "部署", options: DEPTS, defaultValue: "dev" } };
export const Error: Story = { args: { label: "部署（必須）", options: DEPTS, errorMessage: "部署を選んでください" } };
export const Disabled: Story = { args: { label: "部署", options: DEPTS, defaultValue: "hr", isDisabled: true } };
export const Area: Story = {
  args: { label: "", options: [] },
  render: () => <TextArea label="メモ" description="10000 文字まで" defaultValue={"1 行目\n2 行目"} />,
};
