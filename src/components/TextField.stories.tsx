import type { Meta, StoryObj } from "@storybook/react-vite";
import { TextField } from "./TextField";

const meta = { title: "部品/TextField", component: TextField, args: { label: "会社名" } } satisfies Meta<typeof TextField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const WithDescription: Story = { args: { label: "メール", description: "例：taro@example.com", type: "email" } };
export const Invalid: Story = { args: { label: "メール", defaultValue: "taro@", errorMessage: "メールの形ではありません" } };
export const Required: Story = { args: { isRequired: true } };
export const Disabled: Story = { args: { isDisabled: true, defaultValue: "変えられない値" } };
