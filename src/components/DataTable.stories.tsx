import type { Meta, StoryObj } from "@storybook/react-vite";
import { useMemo, useState } from "react";
import type { SortDescriptor } from "react-aria-components";
import { DataTable, type DataColumn } from "./DataTable";
import { Tag } from "./Status";

interface Deal {
  id: string;
  name: string;
  account: string;
  amount: number;
  stage: "見込み" | "受注" | "失注";
}

const deals: Deal[] = [
  { id: "d1", name: "基幹システムの更新", account: "株式会社サンプル", amount: 4800000, stage: "見込み" },
  { id: "d2", name: "保守契約", account: "見本商事", amount: 1200000, stage: "受注" },
  { id: "d3", name: "追加ライセンス", account: "例示工業", amount: 300000, stage: "失注" },
];

const yen = new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" });
const columns: DataColumn<Deal>[] = [
  { id: "name", name: "商談", isRowHeader: true, allowsSorting: true, render: (d) => d.name },
  { id: "account", name: "取引先", allowsSorting: true, render: (d) => d.account },
  { id: "amount", name: "金額", allowsSorting: true, align: "end", render: (d) => yen.format(d.amount) },
  {
    id: "stage",
    name: "段階",
    render: (d) => <Tag kind={d.stage === "受注" ? "ok" : d.stage === "失注" ? "bad" : undefined}>{d.stage}</Tag>,
  },
];

function Sortable(props: { rows: Deal[]; loadMore?: boolean }) {
  const [sort, setSort] = useState<SortDescriptor>({ column: "amount", direction: "descending" });
  const rows = useMemo(() => {
    const key = sort.column as keyof Deal;
    const sorted = [...props.rows].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0));
    return sort.direction === "descending" ? sorted.reverse() : sorted;
  }, [props.rows, sort]);
  return (
    <DataTable
      label="商談"
      columns={columns}
      rows={rows}
      sortDescriptor={sort}
      onSortChange={setSort}
      onLoadMore={props.loadMore ? () => {} : undefined}
    />
  );
}

const meta = { title: "部品/DataTable", component: Sortable, args: { rows: deals } } satisfies Meta<typeof Sortable>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithLoadMore: Story = { args: { loadMore: true } };
export const Empty: Story = { args: { rows: [] } };
