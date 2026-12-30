// API の呼び出し。画面は Go のサーバー（BFF）の API を呼ぶだけにする（判定は API がする。AGENTS.md）。
// ここで持つのは、呼び方・続きの読み方・失敗を利用者の言葉に直すことだけ。

import { getLanguage } from "../i18n/language";
import { ja } from "../i18n/messages";

/** API が返す失敗の形（{ message, reasons }）。 */
export interface ApiErrorBody {
  message?: string;
  reasons?: string[];
}

export interface ClientOptions {
  /** 入力の誤り（400）を伝えるときの項目の名前。API の message の先頭の語（項目の名前）から引く。 */
  fields?: Record<string, string>;
  /** API が返す理由（reasons の先頭）ごとの言葉。あれば、状態ごとの言葉より先に使う。 */
  reasons?: Record<string, string>;
  /** 呼び出しごとに付けるヘッダー（いまの会社など）。関数なら呼ぶたびに読み直す。 */
  headers?: Record<string, string> | (() => Record<string, string>);
  /** 401 のとき。ふつうはログインの画面へ送る（既定）。 */
  onUnauthorized?: () => never | Promise<never>;
  /** テストで差し替える。 */
  fetch?: typeof fetch;
}

/** 通信そのものに失敗したときの言葉（日本語）。今の言語の言葉は errorText で出す。 */
export const NETWORK_ERROR_TEXT = ja.networkError;

/** API が失敗を返した。message は利用者にそのまま見せてよい言葉（作った時の言語）。後から言語を変えるなら errorText で読む。 */
export class ApiError extends Error {
  readonly status: number;
  /** API が返した理由（reasons の先頭）。 */
  readonly code: string | undefined;
  /** 今の言語の言葉。errorText が使う。 */
  readonly text: () => string;

  constructor(status: number, body: ApiErrorBody, options: Pick<ClientOptions, "fields" | "reasons"> = {}) {
    const code = body.reasons?.[0];
    const text = () => (code && options.reasons?.[code]) || statusText(status, body, options.fields ?? {});
    super(text());
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.text = text;
  }
}

function statusText(status: number, body: ApiErrorBody, fields: Record<string, string>): string {
  const m = getLanguage().messages;
  switch (status) {
    case 400: {
      const word = /^(\w+)/.exec(body.message ?? "")?.[1];
      const field = word ? fields[word] : undefined;
      return field ? m.badField(field) : m.badRequest;
    }
    case 403:
      return m.forbidden;
    case 404:
      return m.notFound;
    case 409:
      return m.conflict;
    case 429:
      return m.tooManyRequests;
    default:
      return m.networkError;
  }
}

/** 利用者に見せる失敗の理由。ApiError でなければ通信の失敗として扱う。 */
export function errorText(e: unknown): string {
  return e instanceof ApiError ? e.text() : getLanguage().messages.networkError;
}

/** ログインの画面へ送る。戻り先は今の画面。画面が移るまで先に進めない。 */
export function redirectToLogin(): Promise<never> {
  location.assign("/auth/login?return_to=" + encodeURIComponent(location.pathname + location.search + location.hash));
  return new Promise<never>(() => {});
}

export type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export type Api = <T = unknown>(method: Method, path: string, body?: unknown) => Promise<T>;

/** base（/api/crm など）を呼ぶ関数を作る。JSON を送り、JSON を受ける。 */
export function createClient(base: string, options: ClientOptions = {}): Api {
  const doFetch = options.fetch ?? ((input, init) => fetch(input, init));
  const unauthorized = options.onUnauthorized ?? redirectToLogin;
  return async <T>(method: Method, path: string, body?: unknown): Promise<T> => {
    // 名前の大小を問わず上書きできるよう Headers に入れる（content-type と Content-Type が両方送られないため）
    const headers = new Headers(typeof options.headers === "function" ? options.headers() : options.headers);
    headers.set("Accept", "application/json");
    const init: RequestInit = { method, headers };
    if (body !== undefined) {
      headers.set("Content-Type", "application/json");
      init.body = JSON.stringify(body);
    }
    const r = await doFetch(base + path, init);
    if (r.status === 401) return unauthorized();
    if (!r.ok) throw new ApiError(r.status, (await r.json().catch(() => ({}))) as ApiErrorBody, options);
    if (r.status === 204) return {} as T;
    // 成功の本文が読めない（途中で切れたなど）なら、成功として扱わない（通信の失敗として伝わる）
    return (await r.json()) as T;
  };
}

/** 空の値を除いて、問い合わせの文字列（?a=1&b=2）を作る。何もなければ空文字。 */
export function query(params: Record<string, string | number | boolean | null | undefined>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== "" && v !== undefined && v !== null) q.append(k, String(v));
  const s = q.toString();
  return s ? "?" + s : "";
}

/**
 * path/ID/rest。ID は必ず符号化する（ID に / や ? が入っても、別の所を指さない）。
 * "." と ".." は符号化してもブラウザが上の道に読み替えるので、API の 400 と同じ失敗にする（通信の失敗と伝えない）。
 */
export function at(path: string, id: string, rest = ""): string {
  if (id === "." || id === "..") throw new ApiError(400, {});
  return `${path}/${encodeURIComponent(id)}${rest}`;
}

/** カーソルで続きを読む一覧の 1 ページ。 */
export interface Page<T> {
  items: T[];
  next_cursor?: string;
}

/** 一覧の続きをすべて読む（選択肢やかんばんに使う）。max 件で止め、止めたかどうかを返す。 */
export async function fetchAll<T>(
  api: Api,
  path: string,
  params: Record<string, string | number | undefined> = {},
  max = 1000,
): Promise<{ items: T[]; truncated: boolean }> {
  const items: T[] = [];
  let after = "";
  let truncated = false;
  do {
    const rest = max - items.length;
    const p = await api<Page<T>>("GET", path + query({ ...params, limit: Math.min(200, rest), after }));
    if (p.items.length > rest) truncated = true;
    items.push(...p.items.slice(0, rest));
    after = p.next_cursor ?? "";
  } while (after && items.length < max);
  return { items, truncated: truncated || Boolean(after) };
}
