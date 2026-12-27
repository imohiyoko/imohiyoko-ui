import type { Meta, StoryObj } from "@storybook/react-vite";
import { Status, Tag } from "./Status";

const meta = { title: "部品/Status と Tag", component: Status, args: { kind: "ok", children: "受注" } } satisfies Meta<
  typeof Status
>;
export default meta;
type Story = StoryObj<typeof meta>;

export const All: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <p>
        <Status kind="ok">完了</Status> <Status kind="warn">期限が近い</Status> <Status kind="bad">期限切れ</Status>
      </p>
      <p>
        <Tag>見込み</Tag> <Tag kind="ok">受注</Tag> <Tag kind="warn">保留</Tag> <Tag kind="bad">失注</Tag>
      </p>
    </div>
  ),
};
