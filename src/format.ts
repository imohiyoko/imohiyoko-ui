// 日付の書式。画面の日付と数は Intl で整える（AGENTS.md）。

const dayFormat = new Intl.DateTimeFormat("ja-JP", { dateStyle: "medium" });
const dayTimeFormat = new Intl.DateTimeFormat("ja-JP", { dateStyle: "medium", timeStyle: "short" });

/** 2026/12/27 のような日付。ISO 8601 の文字列か Date を受ける。 */
export const formatDay = (v: string | Date): string => dayFormat.format(typeof v === "string" ? new Date(v) : v);

/** 2026/12/27 9:05 のような日時。 */
export const formatDayTime = (v: string | Date): string =>
  dayTimeFormat.format(typeof v === "string" ? new Date(v) : v);

/** 2026-12-27（API の日付）を 2026/12/27 にする。時差で日がずれないよう、Date を通さない。 */
export const slashDate = (d: string | null | undefined): string => (d ? d.replaceAll("-", "/") : "");

/** 端末の今日の日付（2026-12-27）。入力欄の初期値に使う。 */
export function todayISO(now = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}
