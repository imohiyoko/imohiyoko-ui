// 表示の設定（明るさ・色の見え方）を React から読み書きする。設定そのものは display-init.js が持つ。
// display-init.js は色のちらつきを防ぐため、各サービスの index.html の <head> で同期に読む。

export type Scheme = "auto" | "light" | "dark";
/** 当てはまる色覚の型。いくつでも選べる。 */
export type VisionType = "p" | "d" | "t" | "a";
/** 実際に使う配色。型の選び方から決まる。 */
export type Vision = "standard" | "p" | "d" | "t" | "a" | "multi";

export interface DisplayChoice {
  scheme: Scheme;
  types: VisionType[];
  vision: Vision;
}

interface DisplayStore {
  get(): DisplayChoice;
  setScheme(value: Scheme): void;
  setTypes(values: VisionType[]): void;
}

export const SCHEMES: readonly { value: Scheme; label: string; note?: string }[] = [
  { value: "auto", label: "自動", note: "端末の設定に合わせます" },
  { value: "light", label: "ライト" },
  { value: "dark", label: "ダーク" },
];

export const VISION_TYPES: readonly { value: VisionType; label: string; note: string }[] = [
  { value: "p", label: "赤が暗く見える", note: "P型（1型）" },
  { value: "d", label: "赤と緑が近く見える", note: "D型（2型）" },
  { value: "t", label: "青と黄が近く見える", note: "T型（3型）" },
  { value: "a", label: "色を使わない", note: "A型（1色覚）やまぶしさが苦手な人向け。明るさの差で分けます" },
];

/** 型の選び方から決まる配色の説明。 */
export const VISION_LABELS: Record<Vision, string> = {
  standard: "標準の配色（多くの人に見分けやすい）",
  p: "P型向けの配色（赤を使わず、青・黄・朱で分けます）",
  d: "D型向けの配色（青・黄・朱で分けます）",
  t: "T型向けの配色（青緑と赤で分けます）",
  a: "色を使わない配色（明るさの差で分けます）",
  multi: "複数の型向けの配色（どの組み合わせでも、明るさの差で分けます）",
};

/** 型の選び方から配色を決める。display-init.js と同じ決まり。 */
export function visionOf(types: readonly VisionType[]): Vision {
  if (types.includes("a")) return "a";
  const colors = types.filter((t) => t !== "a");
  if (colors.length >= 2) return "multi";
  return colors[0] ?? "standard";
}

function store(): DisplayStore | undefined {
  return (globalThis as { display?: DisplayStore }).display;
}

/** 今の設定。display-init.js を読んでいなければ既定（自動・標準）。 */
export function getDisplay(): DisplayChoice {
  return store()?.get() ?? { scheme: "auto", types: [], vision: "standard" };
}

/** 明るさを変え、すぐに画面へ反映する。display-init.js を読んでいなければ何もしない。 */
export function setScheme(scheme: Scheme): void {
  store()?.setScheme(scheme);
}

/** 当てはまる型を変え、すぐに画面へ反映する。 */
export function setVisionTypes(types: VisionType[]): void {
  store()?.setTypes(types);
}
