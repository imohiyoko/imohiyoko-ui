// 部品の言葉と、日付の書式の言語。既定は日本語。
// API の失敗の言葉や日付の書式は React の外でも使うので、React の Context ではなくモジュールで 1 つ持つ。

import { useSyncExternalStore } from "react";
import { en, ja, type Messages } from "./messages";

export interface Language {
  /** BCP 47 の言語（ja-JP・en-GB など）。日付の書式にも使う。 */
  locale: string;
  messages: Messages;
}

let current: Language = { locale: "ja-JP", messages: ja };
const listeners = new Set<() => void>();

const primary = (locale: string) => locale.split("-")[0]?.toLowerCase() ?? "";

/**
 * 部品の言葉を変える。最初の描画の前に 1 回呼ぶ。後から呼べば、出ている部品も描き直す。
 * 日本語なら ja、ほかは en の言葉に、messages で渡した言葉を重ねる（1 つだけの差し替えにも、別の言語を足すのにも使える）。
 * 読み上げの言語が合うよう、<html lang> も変える。
 */
export function setLanguage(locale: string, messages: Partial<Messages> = {}): void {
  // undefined の項目は、渡していないものとして扱う
  const given = Object.fromEntries(Object.entries(messages).filter(([, v]) => v !== undefined));
  current = { locale, messages: { ...(primary(locale) === "ja" ? ja : en), ...given } };
  if (typeof document !== "undefined") document.documentElement.lang = locale;
  for (const f of listeners) f();
}

/** 今の言語。React の外で使う。 */
export const getLanguage = (): Language => current;

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => listeners.delete(f);
};

/** 今の言語。変われば描き直す。 */
export const useLanguage = (): Language => useSyncExternalStore(subscribe, getLanguage, getLanguage);

/** 今の部品の言葉。 */
export const useMessages = (): Messages => useLanguage().messages;

/**
 * ブラウザの言語のうち、対応するもの（supported。ja・en など）に最初に当たったものを、地域を付けたまま返す（en-GB など）。
 * 無ければ fallback。
 */
export function pickLocale(
  supported: readonly string[],
  fallback: string,
  languages: readonly string[] = navigator.languages,
): string {
  return languages.find((l) => supported.includes(primary(l))) ?? fallback;
}
