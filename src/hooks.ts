import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { errorText, type Page } from "./api/client";
import { useLanguage } from "./i18n/language";

export interface HashRoute {
  /** #/<page>/<id>?<q> の page。空なら ""（最初の画面）。 */
  page: string;
  /** #/<page>/<id> の id（符号化を戻したもの）。 */
  id: string | undefined;
  params: URLSearchParams;
  /** # の後ろ全体。画面が変わったかを見分けるのに使う。 */
  key: string;
}

const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

/** URL の # の後ろ（#/<画面>/<ID>?<条件>）を読む。# が変われば描き直す。 */
export function useHashRoute(): HashRoute {
  const key = useSyncExternalStore(
    subscribe,
    () => location.hash.slice(1),
    () => "",
  );
  const [path = "/", search = ""] = (key || "/").split("?");
  const [, page = "", rawID] = path.split("/");
  return { page, id: rawID ? decodeID(rawID) : undefined, params: new URLSearchParams(search), key };
}

// 外から開いた URL の符号化が壊れていても（#/people/% など）描画を止めない。そのまま返し、API の 404 で伝える
function decodeID(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

/** #/<page>/<id>?<q> を作る。id は符号化する。 */
export function hashHref(page: string, id?: string, params?: Record<string, string>): string {
  const q = params ? new URLSearchParams(Object.entries(params).filter(([, v]) => v !== "")).toString() : "";
  return `#/${page}${id ? "/" + encodeURIComponent(id) : ""}${q ? "?" + q : ""}`;
}

export interface CursorList<T> {
  items: T[];
  /** 最初の読み込みの途中。 */
  isLoading: boolean;
  /** 続きの読み込みの途中。 */
  isLoadingMore: boolean;
  hasMore: boolean;
  /** 受けた失敗（ErrorNotice に渡す）。なければ null。 */
  error: unknown;
  /** 利用者に見せる失敗の理由。なければ ""。 */
  errorMessage: string;
  loadMore: () => void;
  reload: () => void;
}

/**
 * カーソルで続きを読む一覧。load(after) は 1 ページを返す。deps が変われば（絞り込みを変えたなど）初めから読み直す。
 * 遅れて届いた前の条件の結果で、今の一覧を上書きしない。DataTable の onLoadMore と組む。
 */
export function useCursorList<T>(load: (after: string) => Promise<Page<T>>, deps: readonly unknown[]): CursorList<T> {
  useLanguage(); // 言語が変わったら errorMessage も読み直す
  const [reloads, setReloads] = useState(0);
  const key = JSON.stringify([deps, reloads]);
  // gen は先頭から読んだ回ごとに変わる。条件が A→B→A と戻っても、前の A の続きを今の一覧に混ぜない
  const [state, setState] = useState<{ key: string; gen: number; items: T[]; after: string; error: unknown }>({
    key: "",
    gen: 0,
    items: [],
    after: "",
    error: null,
  });
  // 続きを読んでいる要求。終わった要求が今の要求のときだけ外す
  const [more, setMore] = useState<{ gen: number; req: number } | null>(null);
  const gens = useRef(0);
  const reqs = useRef(0);
  const loadRef = useRef(load);
  useLayoutEffect(() => {
    loadRef.current = load;
  });
  // async で包み、load が Promise を返す前に投げた失敗（使えない ID の at() など）も読み込みの失敗として扱う
  const read = useCallback(async (after: string) => loadRef.current(after), []);

  useEffect(() => {
    let live = true;
    const gen = ++gens.current;
    read("").then(
      (p) => live && setState({ key, gen, items: p.items, after: p.next_cursor ?? "", error: null }),
      (e: unknown) => live && setState({ key, gen, items: [], after: "", error: e }),
    );
    return () => {
      live = false;
    };
  }, [key, read]);

  const current = state.key === key;
  const isLoadingMore = current && more?.gen === state.gen;
  const loadMore = useCallback(() => {
    if (!current || !state.after || isLoadingMore || gens.current !== state.gen) return;
    const gen = state.gen;
    const req = ++reqs.current;
    setMore({ gen, req });
    const done = () => setMore((m) => (m?.req === req ? null : m));
    read(state.after).then(
      (p) => {
        setState((old) =>
          // 先頭からの読み直しが始まっていたら（gens が進んでいたら）捨てる
          old.gen === gen && gens.current === gen
            ? { ...old, items: [...old.items, ...p.items], after: p.next_cursor ?? "", error: null }
            : old,
        );
        done();
      },
      (e: unknown) => {
        setState((old) => (old.gen === gen && gens.current === gen ? { ...old, error: e } : old));
        done();
      },
    );
  }, [current, state.after, state.gen, isLoadingMore, read]);

  return {
    items: state.items, // 読み直しの間は前の一覧を出したままにする（ちらつかせない）
    isLoading: !current,
    isLoadingMore,
    hasMore: current && Boolean(state.after),
    error: current ? state.error : null,
    errorMessage: current && state.error != null ? errorText(state.error) : "",
    loadMore,
    reload: () => setReloads((n) => n + 1),
  };
}
