// 表示の設定（明るさ・色の見え方）を React から読み書きする。設定そのものは display-init.js が持つ。
// display-init.js は色のちらつきを防ぐため、各サービスの index.html の <head> で同期に読む。

import { ja } from "../i18n/messages";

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

/** 明るさの選択肢。言葉は日本語。今の言語の言葉は useMessages().schemes にある。 */
export const SCHEMES: readonly { value: Scheme; label: string; note?: string }[] = [
  { value: "auto", ...ja.schemes.auto },
  { value: "light", ...ja.schemes.light },
  { value: "dark", ...ja.schemes.dark },
];

/** 色覚の型の選択肢。言葉は日本語。今の言語の言葉は useMessages().visionTypes にある。 */
export const VISION_TYPES: readonly { value: VisionType; label: string; note: string }[] = [
  { value: "p", ...ja.visionTypes.p },
  { value: "d", ...ja.visionTypes.d },
  { value: "t", ...ja.visionTypes.t },
  { value: "a", ...ja.visionTypes.a },
];

/** 型の選び方から決まる配色の説明（日本語）。今の言語の言葉は useMessages().palettes にある。 */
export const VISION_LABELS: Record<Vision, string> = ja.palettes;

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
