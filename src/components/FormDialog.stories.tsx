import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ApiError } from "../api/client";
import { Button } from "./Button";
import { FormDialog } from "./FormDialog";

const meta = { title: "部品/FormDialog", component: FormDialog } satisfies Meta<typeof FormDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

const STAGES = [
  { value: "lead", label: "見込み" },
  { value: "proposal", label: "提案" },
  { value: "won", label: "受注" },
];

/** すべての種類の入力欄。 */
export const AllFields: Story = {
  args: {
    title: "商談を足す",
    saveLabel: "足す",
    trigger: <Button>商談を足す</Button>,
    onSave: () => {},
    fields: [
      { key: "name", label: "商談の名前", required: true, wide: true },
      { key: "stage", label: "段階", type: "select", options: STAGES, value: "lead", required: true },
      { key: "amount", label: "金額（円）", type: "decimal" },
      { key: "seats", label: "席数", type: "number", max: 100000 },
      { key: "close_on", label: "受注の見込み日", type: "date" },
      { key: "email", label: "担当者のメール", type: "email" },
      { key: "token", label: "連携の鍵", type: "password" },
      { key: "note", label: "メモ", type: "textarea" },
    ],
  },
};

/** 保存に失敗すると、閉じずに理由を出す。 */
export const SaveError: Story = {
  args: {
    title: "取引先の名前を変える",
    trigger: <Button>名前を変える</Button>,
    fields: [{ key: "name", label: "会社名", value: "株式会社サンプル", required: true }],
    onSave: async () => {
      await new Promise((r) => setTimeout(r, 100));
      throw new ApiError(409, {});
    },
  },
};

/** きっかけのボタンなしで、呼ぶ側が開け閉めする（一覧の行から開くとき）。 */
export const Controlled: Story = {
  args: { title: "", fields: [], onSave: () => {} },
  render: function Render() {
    const [open, setOpen] = useState(false);
    const [saved, setSaved] = useState("");
    return (
      <>
        <Button variant="quiet" onPress={() => setOpen(true)}>
          部署を足す
        </Button>
        <p>{saved && `「${saved}」を足しました`}</p>
        <FormDialog
          isOpen={open}
          onOpenChange={setOpen}
          title="部署を足す"
          saveLabel="足す"
          fields={[{ key: "name", label: "部署の名前", required: true }]}
          onSave={(v) => setSaved(String(v.name))}
        />
      </>
    );
  },
};
