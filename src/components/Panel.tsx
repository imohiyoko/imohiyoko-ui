import { useId, type ReactNode } from "react";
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
export function Notice({ title, children, onRetry, retryLabel = "もう一度読み込む" }: NoticeProps) {
  return (
    <div className="im-notice">
      <h1 className="im-notice-title">{title}</h1>
      {children && <div className="im-notice-body">{children}</div>}
      {onRetry && (
        <Button variant="quiet" onPress={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
