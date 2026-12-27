// 表示の設定（明るさ・見え方）を React から読み書きする。設定そのものは display-init.js が持つ。
// display-init.js は色のちらつきを防ぐため、各サービスの index.html の <head> で同期に読む。

export type Scheme = "auto" | "light" | "dark";
export type Vision = "standard" | "p" | "d" | "t" | "a";
export interface DisplayChoice {
  scheme: Scheme;
  vision: Vision;
}

interface DisplayStore {
  get(): DisplayChoice;
  set<K extends keyof DisplayChoice>(key: K, value: DisplayChoice[K]): void;
}

export const SCHEMES: readonly { value: Scheme; label: string; note?: string }[] = [
  { value: "auto", label: "自動", note: "端末の設定に合わせます" },
  { value: "light", label: "ライト" },
  { value: "dark", label: "ダーク" },
];

export const VISIONS: readonly { value: Vision; label: string; note: string }[] = [
  { value: "standard", label: "標準", note: "多くの人に見分けやすい配色です" },
  { value: "p", label: "赤が暗く見える", note: "P型（1型）向け。赤を使わず、青・黄・朱で分けます" },
  { value: "d", label: "赤と緑が近く見える", note: "D型（2型）向け。青・黄・朱で分けます" },
  { value: "t", label: "青と黄が近く見える", note: "T型（3型）向け。青緑と赤で分けます" },
  { value: "a", label: "色を使わない", note: "A型（1色覚）やまぶしさが苦手な人向け。明るさの差で分けます" },
];

function store(): DisplayStore | undefined {
  return (globalThis as { display?: DisplayStore }).display;
}

/** 今の設定。display-init.js を読んでいなければ既定（自動・標準）。 */
export function getDisplay(): DisplayChoice {
  return store()?.get() ?? { scheme: "auto", vision: "standard" };
}

/** 設定を変え、すぐに画面へ反映する。display-init.js を読んでいなければ何もしない。 */
export function setDisplay<K extends keyof DisplayChoice>(key: K, value: DisplayChoice[K]): void {
  store()?.set(key, value);
}
