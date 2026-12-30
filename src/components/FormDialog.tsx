import { useState, type FormEvent, type ReactElement } from "react";
import {
  Dialog as AriaDialog,
  DialogTrigger,
  FieldError,
  Form,
  Heading,
  Input,
  Label,
  Modal,
  ModalOverlay,
  Text,
  TextField as AriaTextField,
} from "react-aria-components";
import { errorText } from "../api/client";
import { useMessages } from "../i18n/language";
import { Button } from "./Button";
import { Select, type SelectOption } from "./Select";
import { TextArea } from "./TextArea";

export type FormFieldType =
  "text" | "email" | "tel" | "url" | "date" | "number" | "decimal" | "select" | "textarea" | "password";

export interface FormField {
  /** 値を返すときの名前。 */
  key: string;
  label: string;
  type?: FormFieldType;
  /** 初めの値。 */
  value?: string | number | null;
  /** select の選択肢。 */
  options?: readonly SelectOption[];
  required?: boolean;
  /** 2 列の並びで、横いっぱいに使う。textarea はいつも横いっぱい。 */
  wide?: boolean;
  /** number の上限。 */
  max?: number;
  /** 文字の上限（textarea の既定は 10000、ほかは 200）。 */
  maxLength?: number;
  description?: string;
}

export type FormValues = Record<string, string | number>;

export interface FormDialogProps {
  /** 見出し。ダイアログの読み上げの名前になる。 */
  title: string;
  fields: readonly FormField[];
  /** 保存する。例外を投げたら、開いたまま理由を出す（ApiError なら、その言葉）。 */
  onSave: (values: FormValues) => Promise<void> | void;
  /** 確定のボタンの言葉。操作をそのまま書く（「保存する」「足す」）。 */
  saveLabel?: string;
  cancelLabel?: string;
  /** 確定のボタンの見た目。取り消せない操作なら danger。 */
  tone?: "primary" | "danger";
  /** 入力欄の上に置く説明。 */
  intro?: string;
  /** 開くきっかけ。なければ isOpen と onOpenChange で開け閉めする（一覧の行から開くときなど）。 */
  trigger?: ReactElement;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
}

const initial = (fields: readonly FormField[]) =>
  Object.fromEntries(fields.map((f) => [f.key, f.value == null ? "" : String(f.value)]));

/**
 * 入力のダイアログ。必須と形式は送る前にブラウザが確かめ、入力欄に結び付けて読み上げる。
 * 保存に失敗したら閉じずに、理由を role="alert" で伝える。外を押しても閉じない（入力が失われるため）。
 */
export function FormDialog({ trigger, isOpen, onOpenChange, ...props }: FormDialogProps) {
  const overlay = (
    <ModalOverlay
      className="im-overlay"
      isDismissable={false}
      {...(isOpen !== undefined ? { isOpen } : {})}
      {...(onOpenChange ? { onOpenChange } : {})}
    >
      <Modal className="im-modal">
        <AriaDialog className="im-dialog">{({ close }) => <FormBody {...props} close={close} />}</AriaDialog>
      </Modal>
    </ModalOverlay>
  );
  if (!trigger) return overlay;
  return (
    <DialogTrigger>
      {trigger}
      {overlay}
    </DialogTrigger>
  );
}

function FormBody({
  title,
  fields,
  onSave,
  saveLabel,
  cancelLabel,
  tone = "primary",
  intro,
  close,
}: Omit<FormDialogProps, "trigger" | "isOpen" | "onOpenChange"> & { close: () => void }) {
  const m = useMessages();
  const [values, setValues] = useState<Record<string, string>>(() => initial(fields));
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);
  const set = (key: string) => (v: string) => setValues((old) => ({ ...old, [key]: v }));

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      const out: FormValues = {};
      for (const f of fields) {
        const v = values[f.key] ?? "";
        // 数の欄は、空なら "" のまま返す（入力した 0 と区別する）
        out[f.key] = f.type === "number" && v !== "" ? Number(v) : v;
      }
      await onSave(out);
      close();
    } catch (err) {
      setError(err ?? new Error()); // 理由なしの失敗も、通信の失敗として伝える
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Heading slot="title" className="im-dialog-title">
        {title}
      </Heading>
      <Form onSubmit={submit} className="im-form">
        {intro && <p className="im-dialog-body">{intro}</p>}
        {fields.length > 0 && (
          <div className="im-fields">
            {fields.map((f, i) => (
              <div key={f.key} className={f.wide || f.type === "textarea" ? "im-wide" : undefined}>
                <Field field={f} value={values[f.key] ?? ""} onChange={set(f.key)} autoFocus={i === 0} />
              </div>
            ))}
          </div>
        )}
        <p className="im-form-error" role="alert">
          {error == null ? "" : errorText(error)}
        </p>
        <div className="im-actions">
          <Button variant="quiet" onPress={close} autoFocus={fields.length === 0} isDisabled={pending}>
            {cancelLabel ?? m.cancel}
          </Button>
          <Button type="submit" variant={tone} isPending={pending}>
            {saveLabel ?? m.save}
          </Button>
        </div>
      </Form>
    </>
  );
}

function Field({
  field: f,
  value,
  onChange,
  autoFocus,
}: {
  field: FormField;
  value: string;
  onChange: (v: string) => void;
  autoFocus: boolean;
}) {
  const m = useMessages();
  const label = f.required ? m.requiredLabel(f.label) : f.label;
  const common = { name: f.key, isRequired: Boolean(f.required), autoFocus };
  if (f.type === "select") {
    return (
      <Select
        {...common}
        label={label}
        options={f.options ?? []}
        value={value || null}
        onChange={onChange}
        {...(f.description ? { description: f.description } : {})}
      />
    );
  }
  if (f.type === "textarea") {
    return (
      <TextArea
        {...common}
        label={label}
        value={value}
        onChange={onChange}
        maxLength={f.maxLength ?? 10000}
        {...(f.description ? { description: f.description } : {})}
      />
    );
  }
  const type = f.type ?? "text";
  const isNumber = type === "number";
  const isDecimal = type === "decimal";
  return (
    <AriaTextField
      {...common}
      className="im-field"
      value={value}
      onChange={onChange}
      type={isDecimal ? "text" : type}
      {...(isDecimal ? { inputMode: "decimal" as const, pattern: "-?[0-9]{1,15}(\\.[0-9]{1,6})?" } : {})}
      {...(isNumber ? {} : { maxLength: f.maxLength ?? 200 })}
      // 鍵などは、ブラウザに覚えさせない
      {...(type === "password" ? { autoComplete: "off" } : {})}
    >
      <Label className="im-label">{label}</Label>
      <Input
        className="im-input"
        {...(isNumber ? { min: 0, step: 1, ...(f.max !== undefined ? { max: f.max } : {}) } : {})}
      />
      {(f.description || isDecimal) && (
        <Text slot="description" className="im-description">
          {f.description ?? m.decimalHint}
        </Text>
      )}
      <FieldError className="im-error" />
    </AriaTextField>
  );
}
