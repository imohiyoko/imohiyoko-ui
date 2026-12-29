import { describe, expect, it, vi } from "vitest";
import { ApiError, at, createClient, errorText, fetchAll, query } from "../src/api/client";
import { slashDate, todayISO } from "../src/format";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("API の呼び出し", () => {
  it("JSON を送り、JSON を受ける", async () => {
    const f = vi.fn(async () => json(200, { id: "1" }));
    const api = createClient("/api/crm", { fetch: f });
    await expect(api("POST", "/companies", { name: "A" })).resolves.toEqual({ id: "1" });
    expect(f).toHaveBeenCalledWith(
      "/api/crm/companies",
      expect.objectContaining({ method: "POST", body: '{"name":"A"}' }),
    );
  });

  it("呼び出しごとにヘッダーを読み直して付ける（いまの会社など）", async () => {
    const f = vi.fn<typeof fetch>(async () => json(200, {}));
    let org = "o1";
    const api = createClient("", { fetch: f, headers: () => ({ "Suite-Org": org }) });
    await api("GET", "/a");
    org = "o2";
    await api("POST", "/a", {});
    expect(f.mock.calls.map((c) => new Headers(c[1]?.headers).get("Suite-Org"))).toEqual(["o1", "o2"]);
    expect(new Headers(f.mock.calls[1]?.[1]?.headers).get("Content-Type")).toBe("application/json");
  });

  it("小文字で渡したヘッダーも、本文の形で上書きする", async () => {
    const f = vi.fn<typeof fetch>(async () => json(200, {}));
    const api = createClient("", { fetch: f, headers: { "content-type": "text/plain" } });
    await api("POST", "/a", {});
    expect(new Headers(f.mock.calls[0]?.[1]?.headers).get("Content-Type")).toBe("application/json");
  });

  it("400 は項目の名前で伝える", async () => {
    const api = createClient("", {
      fetch: async () => json(400, { message: "name is required" }),
      fields: { name: "会社名" },
    });
    await expect(api("POST", "/x")).rejects.toThrow("「会社名」の内容を確かめてください。");
  });

  it("理由ごとの言葉を、状態ごとの言葉より先に使う", async () => {
    const api = createClient("", {
      fetch: async () => json(409, { reasons: ["has_deals"] }),
      reasons: { has_deals: "商談が残っているため削除できません。" },
    });
    const e = await api("DELETE", "/x").catch((x: unknown) => x);
    expect(e).toBeInstanceOf(ApiError);
    expect((e as ApiError).code).toBe("has_deals");
    expect(errorText(e)).toBe("商談が残っているため削除できません。");
  });

  it("401 ならログインへ送る（先に進まない）", async () => {
    const onUnauthorized = vi.fn(() => {
      throw new Error("login");
    });
    const api = createClient("", { fetch: async () => json(401, {}), onUnauthorized });
    await expect(api("GET", "/x")).rejects.toThrow("login");
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it("ApiError でない失敗は通信の失敗として伝える", () => {
    expect(errorText(new TypeError("Failed to fetch"))).toBe("通信に失敗しました。時間をおいてお試しください。");
  });

  it("問い合わせの文字列は空の値を除き、ID は符号化する", () => {
    expect(query({ q: "株式会社", after: "", limit: 20, x: undefined })).toBe(
      "?q=%E6%A0%AA%E5%BC%8F%E4%BC%9A%E7%A4%BE&limit=20",
    );
    expect(query({})).toBe("");
    expect(at("/companies", "a/b?c", "/contacts")).toBe("/companies/a%2Fb%3Fc/contacts");
    expect(at("/companies", "a..b")).toBe("/companies/a..b");
    for (const id of [".", ".."]) {
      // 通信の失敗ではなく、入力の誤りとして伝える
      expect(() => at("/companies", id, "/contacts")).toThrow(ApiError);
      expect(() => at("/companies", id)).toThrow("入力の内容を確かめてください。");
    }
  });

  it("続きをすべて読み、上限で止めたことを返す", async () => {
    let n = 0;
    const api = createClient("", {
      fetch: async () => {
        n++;
        return json(200, { items: Array.from({ length: 200 }, (_, i) => i), next_cursor: "c" + n });
      },
    });
    const r = await fetchAll(api, "/x", {}, 400);
    expect(r.items).toHaveLength(400);
    expect(r.truncated).toBe(true);
  });
});

describe("日付", () => {
  it("API の日付は Date を通さずに / でつなぐ", () => {
    expect(slashDate("2026-12-27")).toBe("2026/12/27");
    expect(slashDate(null)).toBe("");
  });
  it("今日の日付は端末の日付", () => {
    expect(todayISO(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});

describe("API の呼び出し（失敗の扱い）", () => {
  it("成功の本文が読めなければ、成功として扱わない", async () => {
    const api = createClient("", { fetch: async () => new Response('{"id":', { status: 200 }) });
    await expect(api("GET", "/x")).rejects.toThrow();
  });
  it("204 は本文なしで成功", async () => {
    const api = createClient("", { fetch: async () => new Response(null, { status: 204 }) });
    await expect(api("DELETE", "/x")).resolves.toEqual({});
  });
  it("上限の件数を超えて足さず、切ったことを返す", async () => {
    const limits: string[] = [];
    const api = createClient("", {
      fetch: async (input) => {
        limits.push(new URL(String(input), "http://x").searchParams.get("limit") ?? "");
        return json(200, { items: Array.from({ length: 200 }, (_, i) => i) });
      },
    });
    const r = await fetchAll(api, "/x", {}, 250);
    expect(r.items).toHaveLength(200);
    expect(limits).toEqual(["200"]);
    const r2 = await fetchAll(api, "/x", {}, 150);
    expect(r2.items).toHaveLength(150);
    expect(r2.truncated).toBe(true);
  });
});
