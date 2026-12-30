import type { ReactNode } from "react";
import {
  Cell,
  type Key,
  Column,
  Row,
  Table,
  TableBody,
  TableHeader,
  type Selection,
  type SortDescriptor,
} from "react-aria-components";
import { useMessages } from "../i18n/language";
import { Button } from "./Button";

export interface DataColumn<T> {
  id: string;
  /** 列の見出し。 */
  name: string;
  /** 行の名前になる列（1 つだけ）。読み上げで行を示すのに使う。 */
  isRowHeader?: boolean;
  allowsSorting?: boolean;
  /** 数や金額は end（右寄せ・桁をそろえる）。 */
  align?: "start" | "end";
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T extends { id: Key }> {
  /** 表の読み上げの名前。見出しがあるなら、その言葉と同じにする。 */
  label: string;
  columns: readonly DataColumn<T>[];
  rows: readonly T[];
  sortDescriptor?: SortDescriptor;
  onSortChange?: (sort: SortDescriptor) => void;
  /** 行を選べるようにする。 */
  selectionMode?: "none" | "single" | "multiple";
  selectedKeys?: Selection;
  onSelectionChange?: (keys: Selection) => void;
  /** 行を開く（詳細へ移るなど）。Enter キーでも呼ばれる。 */
  onRowAction?: (key: Key) => void;
  /** 0 件のときの言葉。 */
  emptyText?: string;
  /** 続きがあるとき。押すと次の分を読む（カーソルで続きを読む API 向け）。 */
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
  loadMoreLabel?: string;
}

/** 一覧の表。矢印キーでセルを移り、見出しで並べ替え、続きを読める。並べ替えと絞り込みの中身は呼ぶ側が持つ。 */
export function DataTable<T extends { id: Key }>({
  label,
  columns,
  rows,
  sortDescriptor,
  onSortChange,
  selectionMode = "none",
  selectedKeys,
  onSelectionChange,
  onRowAction,
  emptyText,
  onLoadMore,
  isLoadingMore = false,
  loadMoreLabel,
}: DataTableProps<T>) {
  const m = useMessages();
  return (
    <div className="im-table-wrap">
      <Table
        aria-label={label}
        className="im-table"
        sortDescriptor={sortDescriptor}
        onSortChange={onSortChange}
        selectionMode={selectionMode}
        selectedKeys={selectedKeys}
        onSelectionChange={onSelectionChange}
        onRowAction={onRowAction}
      >
        <TableHeader columns={columns}>
          {(column) => (
            <Column
              id={column.id}
              isRowHeader={column.isRowHeader}
              allowsSorting={column.allowsSorting}
              className={column.align === "end" ? "im-col im-num" : "im-col"}
            >
              {({ allowsSorting, sortDirection }) => (
                <span className="im-col-head">
                  {column.name}
                  {allowsSorting && (
                    <span aria-hidden="true" className="im-sort">
                      {sortDirection === "ascending" ? "▲" : sortDirection === "descending" ? "▼" : "◇"}
                    </span>
                  )}
                </span>
              )}
            </Column>
          )}
        </TableHeader>
        <TableBody items={rows} renderEmptyState={() => <p className="im-empty">{emptyText ?? m.empty}</p>}>
          {(row) => (
            <Row id={row.id} columns={columns} className="im-row">
              {(column) => (
                <Cell className={column.align === "end" ? "im-cell im-num" : "im-cell"}>{column.render(row)}</Cell>
              )}
            </Row>
          )}
        </TableBody>
      </Table>
      {onLoadMore && (
        <div className="im-more">
          <Button variant="quiet" onPress={onLoadMore} isPending={isLoadingMore}>
            {loadMoreLabel ?? m.loadMore}
          </Button>
        </div>
      )}
    </div>
  );
}
