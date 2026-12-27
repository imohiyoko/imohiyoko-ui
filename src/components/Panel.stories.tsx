import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button";
import { ApiError } from "../api/client";
import { ErrorNotice, Notice, Panel } from "./Panel";

const meta = { title: "部品/Panel と Notice", component: Panel } satisfies Meta<typeof Panel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const WithAction: Story = {
  args: { title: "担当者", action: <Button variant="quiet">担当者を足す</Button>, children: <p>まだいません</p> },
};
export const LoadError: Story = {
  args: { title: "", children: null },
  render: () => (
    <Notice title="表示できませんでした" onRetry={() => {}}>
      通信に失敗しました。時間をおいてお試しください。
    </Notice>
  ),
};
export const Forbidden: Story = {
  args: { title: "", children: null },
  render: () => (
    <ErrorNotice error={new ApiError(403, {})} onRetry={() => {}} back={{ href: "#/", label: "社員の一覧へ戻る" }} />
  ),
};
export const NotFound: Story = {
  args: { title: "", children: null },
  render: () => <ErrorNotice error={new ApiError(404, {})} back={{ href: "#/", label: "社員の一覧へ戻る" }} />,
};
export const Offline: Story = {
  args: { title: "", children: null },
  render: () => <ErrorNotice error={new TypeError("Failed to fetch")} onRetry={() => {}} />,
};
