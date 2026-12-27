import {
  FieldError,
  Input,
  Label,
  Text,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
} from "react-aria-components";

export interface TextFieldProps extends Omit<AriaTextFieldProps, "className" | "style" | "children"> {
  /** 見える名前。読み上げの名前にもなる。 */
  label: string;
  /** 入力の補足（形式の例など）。 */
  description?: string;
  /** 確かめた結果のエラー。空でなければ入力欄に結び付けて読み上げる。 */
  errorMessage?: string;
  placeholder?: string;
}

/** 1 行の入力欄。名前・補足・エラーを入力欄に結び付ける。 */
export function TextField({ label, description, errorMessage, placeholder, ...props }: TextFieldProps) {
  return (
    <AriaTextField {...props} isInvalid={props.isInvalid || Boolean(errorMessage)} className="im-field">
      <Label className="im-label">{label}</Label>
      <Input className="im-input" placeholder={placeholder} />
      {description && (
        <Text slot="description" className="im-description">
          {description}
        </Text>
      )}
      <FieldError className="im-error">{errorMessage}</FieldError>
    </AriaTextField>
  );
}
