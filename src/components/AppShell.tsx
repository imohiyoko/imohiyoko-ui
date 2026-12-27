import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "./Button";
import { Dialog } from "./Dialog";
import { DisplaySettings } from "./DisplaySettings";
import { ToastProvider } from "./Toast";

export interface ShellLink {
  href: string;
  label: string;
}

export interface AppShellProps {
  /** 上の帯に並べるサービス（営業・人事・勤怠など）。 */
  services?: readonly ShellLink[];
  /** いまのサービスの href。 */
  currentService?: string;
  /** サービスの中のメニュー。 */
  nav: readonly ShellLink[];
  /** いまの画面の href（aria-current="page" を付ける）。 */
  currentHref?: string;
  /** ログインしている人の前に出すもの（CompanySwitcher など）。 */
  account?: ReactNode;
  /** ログインしている人（メールアドレスなど）。 */
  user?: string;
  /** あればログアウトのボタンを出す。 */
  onLogout?: () => void;
  /** 画面が変わったことを示す値（URL の # など）。変わったら本文にフォーカスを移し、上に戻す。 */
  routeKey?: string;
  children: ReactNode;
}

/**
 * 画面の枠：本文へ移るリンク・サービスの切り替え・メニュー・表示設定・ログアウト・本文・知らせ。
 * 画面が変わったら本文にフォーカスを移す（読み上げで、どこにいるかを見失わないため）。
 */
export function AppShell({
  services = [],
  currentService,
  nav,
  currentHref,
  account,
  user,
  onLogout,
  routeKey,
  children,
}: AppShellProps) {
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    main.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [routeKey]);

  return (
    <ToastProvider>
      <a
        className="im-skip"
        href="#im-main"
        onClick={(e) => {
          e.preventDefault();
          main.current?.focus();
        }}
      >
        本文へ移る
      </a>
      <header className="im-top">
        {services.length > 0 && (
          <nav className="im-services" aria-label="サービス">
            {services.map((s) => (
              <a key={s.href} href={s.href} aria-current={s.href === currentService ? "page" : undefined}>
                {s.label}
              </a>
            ))}
          </nav>
        )}
        <nav className="im-nav" aria-label="メニュー">
          {nav.map((n) => (
            <a key={n.href} href={n.href} aria-current={n.href === currentHref ? "page" : undefined}>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="im-me">
          {account}
          {user && <span className="im-user">{user}</span>}
          <Dialog title="表示設定" trigger={<Button variant="quiet">表示設定</Button>}>
            {(close) => (
              <>
                <DisplaySettings />
                <div className="im-actions">
                  <Button onPress={close}>閉じる</Button>
                </div>
              </>
            )}
          </Dialog>
          {onLogout && (
            <Button variant="quiet" onPress={onLogout}>
              ログアウト
            </Button>
          )}
        </div>
      </header>
      <main id="im-main" ref={main} tabIndex={-1} className="im-main">
        {children}
      </main>
    </ToastProvider>
  );
}
