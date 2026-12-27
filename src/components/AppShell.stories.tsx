import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import type { Page } from "../api/client";
import { hashHref, useCursorList, useHashRoute } from "../hooks";
import { AppShell } from "./AppShell";
import { CompanySwitcher } from "./CompanySwitcher";
import { Button } from "./Button";
import { DataTable } from "./DataTable";
import { ConfirmDialog } from "./Dialog";
import { FormDialog } from "./FormDialog";
import { ErrorNotice, Panel } from "./Panel";
import { Tag } from "./Status";
import { useToast } from "./Toast";

const meta = { title: "画面/AppShell", component: AppShell } satisfies Meta<typeof AppShell>;
export default meta;
type Story = StoryObj<typeof meta>;

interface Employee {
  id: string;
  name: string;
  dept: string;
  status: "ok" | "warn";
}

const PEOPLE: Employee[] = Array.from({ length: 45 }, (_, i) => ({
  id: String(i + 1),
  name: `社員 ${i + 1}`,
  dept: ["営業部", "開発部", "人事部"][i % 3] ?? "",
  status: i % 7 === 0 ? "warn" : "ok",
}));

/** 20 件ずつ返す、見本の API。 */
async function listPeople(after: string): Promise<Page<Employee>> {
  await new Promise((r) => setTimeout(r, 50));
  const from = after ? Number(after) : 0;
  const items = PEOPLE.slice(from, from + 20);
  return from + 20 < PEOPLE.length ? { items, next_cursor: String(from + 20) } : { items };
}

function People() {
  const toast = useToast();
  const list = useCursorList(listPeople, []);
  const [removing, setRemoving] = useState<Employee | null>(null);
  if (list.error != null && list.items.length === 0) return <ErrorNotice error={list.error} onRetry={list.reload} />;
  return (
    <>
      <h1>社員</h1>
      <Panel
        title="社員の一覧"
        action={
          <FormDialog
            title="社員を足す"
            saveLabel="足す"
            trigger={<Button>社員を足す</Button>}
            fields={[
              { key: "name", label: "名前", required: true },
              {
                key: "dept",
                label: "部署",
                type: "select",
                required: true,
                options: [
                  { value: "sales", label: "営業部" },
                  { value: "dev", label: "開発部" },
                ],
              },
              { key: "joined_on", label: "入社日", type: "date", required: true },
            ]}
            onSave={(v) => toast(`${String(v.name)}さんを足しました`)}
          />
        }
      >
        <DataTable
          label="社員の一覧"
          rows={list.items}
          columns={[
            {
              id: "name",
              name: "名前",
              isRowHeader: true,
              render: (r) => <a href={hashHref("people", r.id)}>{r.name}</a>,
            },
            { id: "dept", name: "部署", render: (r) => r.dept },
            {
              id: "status",
              name: "状態",
              render: (r) => <Tag kind={r.status}>{r.status === "ok" ? "在籍" : "休職"}</Tag>,
            },
            {
              id: "actions",
              name: "操作",
              render: (r) => (
                <Button variant="quiet" aria-label={`${r.name}を削除する`} onPress={() => setRemoving(r)}>
                  削除する
                </Button>
              ),
            },
          ]}
          {...(list.hasMore ? { onLoadMore: list.loadMore } : {})}
          isLoadingMore={list.isLoadingMore}
        />
        <p className="im-form-error" role="alert">
          {list.errorMessage}
        </p>
      </Panel>
      <ConfirmDialog
        isOpen={removing !== null}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={`${removing?.name ?? ""}を削除しますか`}
        confirmLabel="削除する"
        tone="danger"
        onConfirm={() => toast(`${removing?.name ?? ""}を削除しました`)}
      >
        社員の記録と、勤怠の記録が消えます。元に戻せません。
      </ConfirmDialog>
    </>
  );
}

function Screen() {
  const route = useHashRoute();
  const page = route.page || "people";
  return (
    <AppShell
      services={[
        { href: "/", label: "営業" },
        { href: "/hr", label: "人事" },
        { href: "/attendance", label: "勤怠" },
      ]}
      currentService="/hr"
      nav={[
        { href: "#/people", label: "社員" },
        { href: "#/departments", label: "組織" },
      ]}
      currentHref={`#/${page}`}
      account={
        <CompanySwitcher
          companies={[
            { id: "a", label: "株式会社いもひよこ" },
            { id: "b", label: "ひよこ商事株式会社" },
          ]}
          current="a"
          onSwitch={() => Promise.reject(new Error("見本"))}
        />
      }
      user="taro@example.com"
      onLogout={() => {}}
      routeKey={route.key}
    >
      {page === "people" ? (
        <People />
      ) : (
        <>
          <h1>組織</h1>
          <Panel title="部署">
            <p>まだありません</p>
          </Panel>
        </>
      )}
    </AppShell>
  );
}

/** 人事の画面の見本：枠・メニュー・一覧（続きを読む）・入力のダイアログ・確認・知らせ。 */
export const HrScreen: Story = {
  args: { nav: [], children: null },
  parameters: { shell: true },
  render: () => <Screen />,
};
