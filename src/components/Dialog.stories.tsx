import type { Meta, StoryObj } from "@storybook/react-vite";
import { ApiError } from "../api/client";
import { Button } from "./Button";
import { ConfirmDialog, Dialog } from "./Dialog";
import { DisplaySettings } from "./DisplaySettings";
import { TextField } from "./TextField";

const meta = { title: "部品/Dialog", component: Dialog } satisfies Meta<typeof Dialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Form: Story = {
  args: { title: "取引先を足す", trigger: <Button>取引先を足す</Button>, children: null },
  render: (args) => (
    <Dialog {...args}>
      {(close) => (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            close();
          }}
        >
          <TextField label="会社名" isRequired autoFocus />
          <div className="im-actions" style={{ marginTop: "1rem" }}>
            <Button variant="quiet" onPress={close}>
              やめる
            </Button>
            <Button type="submit">足す</Button>
          </div>
        </form>
      )}
    </Dialog>
  ),
};

export const Confirm: Story = {
  args: { title: "", trigger: <span />, children: null },
  render: () => (
    <ConfirmDialog
      trigger={<Button variant="danger">取引先を削除する</Button>}
      title="取引先を削除しますか"
      confirmLabel="削除する"
      tone="danger"
      onConfirm={() => {}}
    >
      株式会社サンプルと、その担当者・商談の記録が消えます。元に戻せません。
    </ConfirmDialog>
  ),
};

/** 確定に失敗すると、閉じずに理由を出す。 */
export const ConfirmError: Story = {
  args: { title: "", trigger: <span />, children: null },
  render: () => (
    <ConfirmDialog
      trigger={<Button variant="danger">部署を削除する</Button>}
      title="開発部を削除しますか"
      confirmLabel="削除する"
      tone="danger"
      onConfirm={async () => {
        await new Promise((r) => setTimeout(r, 100));
        throw new ApiError(
          409,
          { reasons: ["has_members"] },
          { reasons: { has_members: "所属している社員がいるため削除できません。" } },
        );
      }}
    >
      元に戻せません。
    </ConfirmDialog>
  ),
};

export const Display: Story = {
  args: { title: "表示設定", trigger: <Button variant="quiet">表示設定</Button>, children: null },
  render: (args) => (
    <Dialog {...args}>
      {(close) => (
        <>
          <DisplaySettings />
          <div className="im-actions">
            <Button onPress={close}>閉じる</Button>
          </div>
        </>
      )}
    </Dialog>
  ),
};
