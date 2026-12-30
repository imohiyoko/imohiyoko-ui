import { useState } from "react";
import type { Key } from "react-aria-components";
import {
  Button as AriaButton,
  ListBox,
  ListBoxItem,
  Popover,
  Select as AriaSelect,
  SelectValue,
} from "react-aria-components";
import { getLanguage, useMessages } from "../i18n/language";
import { useToast } from "./Toast";

export interface Company {
  id: string;
  label: string;
}

export interface CompanySwitcherProps {
  /** 切り替えられる会社。1 つだけなら名前だけを出す。 */
  companies: readonly Company[];
  /** いまの会社の id。companies に無ければ何も出さない。 */
  current: string;
  /**
   * 切り替える。ふつうは BFF に頼み、返ってきた先へ画面を移す（移るまで終わらない Promise を返す）。
   * 失敗したら例外を投げる。いまの会社のまま、知らせで伝える。
   */
  onSwitch: (id: string) => Promise<unknown>;
}

/**
 * 画面の上の帯に置く、会社の名前と切り替え。AppShell の account に渡す。
 * どの会社に切り替えられるかの判定は BFF がする。ここは選んだ id を渡すだけ。
 */
export function CompanySwitcher({ companies, current, onSwitch }: CompanySwitcherProps) {
  const m = useMessages();
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const now = companies.find((c) => c.id === current);
  if (!now) return null;
  if (companies.length === 1) return <span className="im-company">{now.label}</span>;
  return (
    <AriaSelect
      className="im-company"
      aria-label={m.switchCompany}
      // 切り替えが済むまでは、いまの会社のまま見せる
      selectedKey={current as Key}
      isDisabled={pending}
      onSelectionChange={(k) => {
        const to = k == null ? "" : String(k);
        if (!to || to === current) return;
        setPending(true);
        void (async () => {
          try {
            await onSwitch(to);
          } catch {
            toast(getLanguage().messages.switchCompanyFailed);
          } finally {
            setPending(false);
          }
        })();
      }}
    >
      <AriaButton className="im-input im-select">
        <SelectValue className="im-select-value" />
        <span aria-hidden="true" className="im-select-mark">
          ▾
        </span>
      </AriaButton>
      <Popover className="im-popover">
        <ListBox className="im-listbox" items={companies}>
          {(c) => (
            <ListBoxItem id={c.id} className="im-option" textValue={c.label}>
              {c.label}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </AriaSelect>
  );
}
