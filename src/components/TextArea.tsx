import {
  FieldError,
  Label,
  Text,
  TextArea as AriaTextArea,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
} from "react-aria-components";

export interface TextAreaProps extends Omit<AriaTextFieldProps, "className" | "style" | "children"> {
  label: string;
  description?: string;
  errorMessage?: string;
  /** 見える行の数。 */
  rows?: number;
}

/** 複数行の入力欄。名前・補足・エラーを入力欄に結び付ける。 */
export function TextArea({ label, description, errorMessage, rows = 4, ...props }: TextAreaProps) {
  return (
    <AriaTextField {...props} isInvalid={props.isInvalid || Boolean(errorMessage)} className="im-field">
      <Label className="im-label">{label}</Label>
      <AriaTextArea className="im-input im-textarea" rows={rows} />
      {description && (
        <Text slot="description" className="im-description">
          {description}
        </Text>
      )}
      <FieldError className="im-error">{errorMessage}</FieldError>
    </AriaTextField>
  );
}
