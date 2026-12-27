import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type Show = (text: string) => void;
const ToastContext = createContext<Show | null>(null);

/**
 * 知らせ（保存した・消したなど、操作の結果）。読み上げには role="status" で静かに伝える。
 * 数秒で消えるので、利用者が読み直す必要があること（失敗の理由など）はここに出さず、その場に出す。
 */
export function ToastProvider({ children, duration = 4000 }: { children: ReactNode; duration?: number }) {
  const [text, setText] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const frame = useRef(0);
  const show = useCallback<Show>(
    (t) => {
      clearTimeout(timer.current);
      cancelAnimationFrame(frame.current);
      // 同じ言葉が続いても読み上げられるよう、いったん空にしてから入れる。消す時間は、出した時から数える
      setText("");
      frame.current = requestAnimationFrame(() => {
        setText(t);
        timer.current = setTimeout(() => setText(""), duration);
      });
    },
    [duration],
  );
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      cancelAnimationFrame(frame.current);
    },
    [],
  );
  return (
    <ToastContext value={show}>
      {children}
      <div className="im-toast" role="status" aria-live="polite" data-empty={text === "" || undefined}>
        {text}
      </div>
    </ToastContext>
  );
}

/** 知らせを出す関数。ToastProvider の中で使う。 */
export function useToast(): Show {
  const show = useContext(ToastContext);
  if (!show) throw new Error("useToast は ToastProvider の中で使ってください");
  return show;
}
