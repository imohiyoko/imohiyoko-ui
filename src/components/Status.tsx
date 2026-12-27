import type { ReactNode } from "react";
import { StatusIcon, type StatusKind } from "./Icon";

export interface StatusProps {
  /** ok 完了、warn 注意、bad 期限切れ・エラー。 */
  kind: StatusKind;
  /** 色と印がなくても意味が伝わる言葉。 */
  children: ReactNode;
}

/** 文中の状態。色だけで伝えないよう、印と言葉を必ず添える。 */
export function Status({ kind, children }: StatusProps) {
  return (
    <span className={`im-status im-${kind}`}>
      <StatusIcon kind={kind} />
      {children}
    </span>
  );
}

export interface TagProps {
  /** 渡すと状態の札になり、印が付く。 */
  kind?: StatusKind;
  children: ReactNode;
}

/** 札。分類や状態を短く示す。 */
export function Tag({ kind, children }: TagProps) {
  return (
    <span className={kind ? `im-tag im-${kind}` : "im-tag"}>
      {kind && <StatusIcon kind={kind} />}
      {children}
    </span>
  );
}
