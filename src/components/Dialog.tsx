import { useState, type ReactElement, type ReactNode } from "react";
import { errorText } from "../api/client";
import { Dialog as AriaDialog, DialogTrigger, Heading, Modal, ModalOverlay } from "react-aria-components";
import { useMessages } from "../i18n/language";
import { Button } from "./Button";

export interface DialogProps {
  /** 開くきっかけ（ふつうは Button）。 */
  trigger: ReactElement;
  /** 見出し。ダイアログの読み上げの名前になる。 */
  title: string;
  /** 中身。close を受け取る関数でもよい。 */
  children: ReactNode | ((close: () => void) => ReactNode);
  /** 外を押して閉じられるか。入力の途中で失われるものがあるなら false。 */
  isDismissable?: boolean;
}

/** モーダルのダイアログ。開いている間はフォーカスを中に閉じ込め、Escape で閉じ、閉じたらきっかけに戻す。 */
export function Dialog({ trigger, title, children, isDismissable = true }: DialogProps) {
  return (
    <DialogTrigger>
      {trigger}
      <ModalOverlay className="im-overlay" isDismissable={isDismissable}>
        <Modal className="im-modal">
          <AriaDialog className="im-dialog">
            {({ close }) => (
              <>
                <Heading slot="title" className="im-dialog-title">
                  {title}
                </Heading>
                {typeof children === "function" ? children(close) : children}
              </>
            )}
          </AriaDialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
}

export interface ConfirmDialogProps {
  /** 開くきっかけ。なければ isOpen と onOpenChange で開け閉めする。 */
  trigger?: ReactElement;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  title: string;
  /** 何が起きるか。取り消せるかどうかも書く。 */
  children: ReactNode;
  /** 確定のボタンの言葉。「削除する」など、操作をそのまま書く（「OK」にしない）。 */
  confirmLabel: string;
  cancelLabel?: string;
  /** 取り消せない操作なら danger。 */
  tone?: "primary" | "danger";
  /** 確定する。Promise を返せば終わるまで待ち、例外を投げたら開いたまま理由を出す。 */
  onConfirm: () => void | Promise<void>;
}

/** 確認の段。最初のフォーカスは取り消しのボタンに置く（誤って確定しないため）。 */
export function ConfirmDialog({ trigger, isOpen, onOpenChange, ...props }: ConfirmDialogProps) {
  const overlay = (
    <ModalOverlay
      className="im-overlay"
      isDismissable={false}
      {...(isOpen !== undefined ? { isOpen } : {})}
      {...(onOpenChange ? { onOpenChange } : {})}
    >
      <Modal className="im-modal">
        <AriaDialog role="alertdialog" className="im-dialog">
          {({ close }) => <ConfirmBody {...props} close={close} />}
        </AriaDialog>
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

function ConfirmBody({
  title,
  children,
  confirmLabel,
  cancelLabel,
  tone = "primary",
  onConfirm,
  close,
}: Omit<ConfirmDialogProps, "trigger" | "isOpen" | "onOpenChange"> & { close: () => void }) {
  const m = useMessages();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>(null);
  async function confirm() {
    setPending(true);
    setError(null);
    try {
      await onConfirm();
      close();
    } catch (e) {
      setError(e ?? new Error()); // 理由なしの失敗も、通信の失敗として伝える
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <Heading slot="title" className="im-dialog-title">
        {title}
      </Heading>
      <div className="im-dialog-body">{children}</div>
      <p className="im-form-error" role="alert">
        {error == null ? "" : errorText(error)}
      </p>
      <div className="im-actions">
        <Button variant="quiet" onPress={close} autoFocus isDisabled={pending}>
          {cancelLabel ?? m.cancel}
        </Button>
        <Button variant={tone} onPress={() => void confirm()} isPending={pending}>
          {confirmLabel}
        </Button>
      </div>
    </>
  );
}
