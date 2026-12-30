import { afterEach, describe, expect, it } from "vitest";
import { ApiError, errorText } from "../src/api/client";
import { formatDay } from "../src/format";
import { getLanguage, pickLocale, setLanguage } from "../src/i18n/language";
import { en, ja } from "../src/i18n/messages";

afterEach(() => setLanguage("ja-JP"));

/** 言葉をすべて取り出す（関数は印を渡して呼ぶ）。 */
function texts(v: unknown): string[] {
  if (typeof v === "string") return [v];
  if (typeof v === "function") return [String((v as (x: string) => string)("X"))];
  return Object.values(v as object).flatMap(texts);
}

describe("部品の言葉", () => {
  it("何もしなければ日本語", () => {
    expect(getLanguage()).toEqual({ locale: "ja-JP", messages: ja });
    expect(formatDay(new Date(2026, 11, 27))).toBe("2026/12/27");
  });

  it("英語にすると、API の失敗の言葉と日付の書式も英語になる", () => {
    setLanguage("en-US");
    expect(errorText(new TypeError("x"))).toBe(en.networkError);
    expect(new ApiError(404, {}).message).toBe(en.notFound);
    expect(new ApiError(400, { message: "name is required" }, { fields: { name: "Name" } }).message).toBe(
      "Please check “Name”.",
    );
    expect(formatDay(new Date(2026, 11, 27))).toBe("Dec 27, 2026");
  });

  it("言語を変えると、前に受けた失敗の言葉も変わる（使う側が渡した言葉はそのまま）", () => {
    const e = new ApiError(404, {});
    const own = new ApiError(409, { reasons: ["x"] }, { reasons: { x: "使用中です" } });
    expect(errorText(e)).toBe(ja.notFound);
    setLanguage("en");
    expect(errorText(e)).toBe(en.notFound);
    expect(errorText(own)).toBe("使用中です");
  });

  it("一部だけ差し替えられ、ほかの言語で足りない言葉は英語になる", () => {
    setLanguage("ja", { logout: "サインアウト" });
    expect(getLanguage().messages).toEqual({ ...ja, logout: "サインアウト" });
    setLanguage("en", { requiredLabel: undefined });
    expect(getLanguage().messages).toEqual(en);
    setLanguage("fr", { logout: "Se déconnecter" });
    expect(getLanguage().messages.logout).toBe("Se déconnecter");
    expect(getLanguage().messages.loadMore).toBe(en.loadMore);
  });

  it("英語の言葉に日本語が残っていない", () => {
    expect(texts(en).filter((t) => t === "" || /[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]/.test(t))).toEqual([]);
    expect(texts(en)).toHaveLength(texts(ja).length);
  });

  it("ブラウザの言語から、対応する最初のものを選ぶ", () => {
    expect(pickLocale(["ja", "en"], "en", ["fr-FR", "en-GB", "ja"])).toBe("en-GB");
    expect(pickLocale(["ja", "en"], "en", ["JA-jp"])).toBe("JA-jp");
    expect(pickLocale(["ja", "en"], "en", ["fr"])).toBe("en");
  });
});
