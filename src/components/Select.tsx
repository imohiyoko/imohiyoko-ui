import type { Key } from "react-aria-components";
import {
  Button as AriaButton,
  FieldError,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select as AriaSelect,
  SelectValue,
  Text,
} from "react-aria-components";
import { useMessages } from "../i18n/language";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  /** 見える名前。読み上げの名前にもなる。 */
  label: string;
  options: readonly SelectOption[];
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string) => void;
  /** 何も選んでいないときの言葉。 */
  placeholder?: string;
  description?: string;
  errorMessage?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  /** フォームで送るときの名前。 */
  name?: string;
  autoFocus?: boolean;
}

/** 選択肢から 1 つ選ぶ。矢印キーで選び、文字を打つと先頭が合うものへ移る。 */
export function Select({
  label,
  options,
  value,
  defaultValue,
  onChange,
  placeholder,
  description,
  errorMessage,
  ...props
}: SelectProps) {
  const m = useMessages();
  return (
    <AriaSelect
      {...props}
      className="im-field"
      placeholder={placeholder ?? m.choose}
      {...(value !== undefined ? { value: value as Key | null } : {})}
      {...(defaultValue !== undefined ? { defaultValue: defaultValue as Key | null } : {})}
      onChange={(k) => onChange?.(k == null ? "" : String(k))}
      isInvalid={Boolean(errorMessage)}
    >
      <Label className="im-label">{label}</Label>
      <AriaButton className="im-input im-select">
        <SelectValue className="im-select-value" />
        <span aria-hidden="true" className="im-select-mark">
          ▾
        </span>
      </AriaButton>
      {description && (
        <Text slot="description" className="im-description">
          {description}
        </Text>
      )}
      <FieldError className="im-error">{errorMessage}</FieldError>
      <Popover className="im-popover">
        <ListBox className="im-listbox" items={options.map((o) => ({ id: o.value, ...o }))}>
          {(o) => (
            <ListBoxItem id={o.id} className="im-option" textValue={o.label}>
              {o.label}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </AriaSelect>
  );
}
