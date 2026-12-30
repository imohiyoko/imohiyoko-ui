import { useId, type ReactNode } from "react";
import { ApiError, errorText } from "../api/client";
import { useMessages } from "../i18n/language";
import { Button } from "./Button";

export interface PanelProps {
  /** 見出し。まとまりの読み上げの名前になる。 */
  title: string;
  /** 見出しの右に置く操作（「足す」など）。 */
  action?: ReactNode;
  /** 見出しの段（ページの h1 の下なら 2）。 */
  level?: 2 | 3;
  children: ReactNode;
}

/** 見出しの付いたまとまり。 */
export function Panel({ title, action, level = 2, children }: PanelProps) {
  const id = useId();
  const H = level === 2 ? "h2" : "h3";
  return (
    <section className="im-panel" aria-labelledby={id}>
      <div className="im-panel-head">
        <H id={id} className="im-panel-title">
          {title}
        </H>
        {action}
      </div>
      {children}
    </section>
  );
}

export interface NoticeProps {
  title: string;
  children?: ReactNode;
  /** 読み込み直しなど。あれば、そのボタンを出す。 */
  onRetry?: () => void;
  retryLabel?: string;
}

/** 画面の中身の代わりに出す知らせ（表示できなかった・ログアウトしたなど）。見出しは h1。 */
export function Notice({ title, children, onRetry, retryLabel }: NoticeProps) {
  const m = useMessages();
  return (
    <div className="im-notice">
      <h1 className="im-notice-title">{title}</h1>
      {children && <div className="im-notice-body">{children}</div>}
      {onRetry && (
        <Button variant="quiet" onPress={onRetry}>
          {retryLabel ?? m.retry}
        </Button>
      )}
    </div>
  );
}

export interface ErrorNoticeProps {
  /** 受けた失敗（ApiError ならその状態と言葉を使う。ほかは通信の失敗として扱う）。 */
  error: unknown;
  /** 読み込み直す。権限がない・見つからないときは、読み込み直しても変わらないので出さない。 */
  onRetry?: () => void;
  /** 見つからないときなどに出す、戻り先のリンク。 */
  back?: { href: string; label: string };
}

/** 画面全体のエラー。権限がない・見つからない・通信の失敗を、同じ形で伝える（ログイン切れはログインへ送る）。 */
export function ErrorNotice({ error, onRetry, back }: ErrorNoticeProps) {
  const m = useMessages();
  const status = error instanceof ApiError ? error.status : 0;
  const title = status === 403 ? m.forbiddenTitle : status === 404 ? m.notFoundTitle : m.errorTitle;
  const retry = status === 403 || status === 404 ? undefined : onRetry;
  return (
    <Notice title={title} {...(retry ? { onRetry: retry } : {})}>
      <p>{errorText(error)}</p>
      {back && (
        <p>
          <a href={back.href}>{back.label}</a>
        </p>
      )}
    </Notice>
  );
}
