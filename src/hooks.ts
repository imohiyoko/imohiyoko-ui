import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { errorText, type Page } from "./api/client";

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
  return { page, id: rawID ? decodeURIComponent(rawID) : undefined, params: new URLSearchParams(search), key };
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
  /** 利用者に見せる失敗の理由。なければ ""。 */
  error: string;
  loadMore: () => void;
  reload: () => void;
}

/**
 * カーソルで続きを読む一覧。load(after) は 1 ページを返す。deps が変われば（絞り込みを変えたなど）初めから読み直す。
 * 遅れて届いた前の条件の結果で、今の一覧を上書きしない。DataTable の onLoadMore と組む。
 */
export function useCursorList<T>(load: (after: string) => Promise<Page<T>>, deps: readonly unknown[]): CursorList<T> {
  const [reloads, setReloads] = useState(0);
  const key = JSON.stringify([deps, reloads]);
  const [state, setState] = useState<{ key: string; items: T[]; after: string; error: string }>({
    key: "",
    items: [],
    after: "",
    error: "",
  });
  const [moreFor, setMoreFor] = useState(""); // 続きを読んでいる一覧の key
  const loadRef = useRef(load);
  useLayoutEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    let live = true;
    loadRef.current("").then(
      (p) => live && setState({ key, items: p.items, after: p.next_cursor ?? "", error: "" }),
      (e: unknown) => live && setState({ key, items: [], after: "", error: errorText(e) }),
    );
    return () => {
      live = false;
    };
  }, [key]);

  const current = state.key === key;
  const isLoadingMore = current && moreFor === key;
  const loadMore = useCallback(() => {
    if (!current || !state.after || isLoadingMore) return;
    setMoreFor(key);
    loadRef.current(state.after).then(
      (p) => {
        setState((old) =>
          old.key === key ? { key, items: [...old.items, ...p.items], after: p.next_cursor ?? "", error: "" } : old,
        );
        setMoreFor("");
      },
      (e: unknown) => {
        setState((old) => (old.key === key ? { ...old, error: errorText(e) } : old));
        setMoreFor("");
      },
    );
  }, [current, state.after, isLoadingMore, key]);

  return {
    items: state.items, // 読み直しの間は前の一覧を出したままにする（ちらつかせない）
    isLoading: !current,
    isLoadingMore,
    hasMore: current && Boolean(state.after),
    error: current ? state.error : "",
    loadMore,
    reload: () => setReloads((n) => n + 1),
  };
}
