// 状態の印。色が見えなくても輪郭だけで分かるように、丸・三角・八角と形をすべて変える。
export type StatusKind = "ok" | "warn" | "bad";

const PATHS: Record<StatusKind, string> = {
  ok: "M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm3.9 5.2-4.6 5.1a.9.9 0 0 1-1.3 0L4 9.2l1.3-1.2 1.4 1.4 3.9-4.4Z",
  warn: "M8 .9c.4 0 .7.2.9.5l6.6 11.9c.4.7-.1 1.5-.9 1.5H1.4c-.8 0-1.3-.8-.9-1.5L7.1 1.4c.2-.3.5-.5.9-.5ZM7.1 5.5v4.4h1.8V5.5Zm0 5.6v1.8h1.8v-1.8Z",
  bad: "M5.1 1h5.8L15 5.1v5.8L10.9 15H5.1L1 10.9V5.1ZM5.9 4.7 4.7 5.9 6.8 8l-2.1 2.1 1.2 1.2L8 9.2l2.1 2.1 1.2-1.2L9.2 8l2.1-2.1-1.2-1.2L8 6.8Z",
};

/** 飾りの印。意味は隣の言葉で伝えるので、読み上げには出さない。 */
export function StatusIcon({ kind }: { kind: StatusKind }) {
  return (
    <svg viewBox="0 0 16 16" className="im-icon" aria-hidden="true" focusable="false">
      <path d={PATHS[kind]} fillRule="evenodd" />
    </svg>
  );
}
