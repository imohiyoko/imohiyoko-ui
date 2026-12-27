import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";

export interface ButtonProps extends Omit<AriaButtonProps, "className" | "style"> {
  /** primary 主な操作（1 画面に 1 つまで）、quiet ほかの操作、danger 取り消せない操作。 */
  variant?: "primary" | "quiet" | "danger";
}

/** ボタン。キーボード・タッチ・読み上げの扱いは React Aria に任せる。 */
export function Button({ variant = "primary", ...props }: ButtonProps) {
  return <AriaButton {...props} className={`im-button im-button-${variant}`} />;
}
