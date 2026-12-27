import type { ReactElement, ReactNode } from "react";
import { Dialog as AriaDialog, DialogTrigger, Heading, Modal, ModalOverlay } from "react-aria-components";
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
  trigger: ReactElement;
  title: string;
  /** 何が起きるか。取り消せるかどうかも書く。 */
  children: ReactNode;
  /** 確定のボタンの言葉。「削除する」など、操作をそのまま書く（「OK」にしない）。 */
  confirmLabel: string;
  cancelLabel?: string;
  /** 取り消せない操作なら danger。 */
  tone?: "primary" | "danger";
  onConfirm: () => void;
}

/** 確認の段。最初のフォーカスは取り消しのボタンに置く（誤って確定しないため）。 */
export function ConfirmDialog({
  trigger,
  title,
  children,
  confirmLabel,
  cancelLabel = "やめる",
  tone = "primary",
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <DialogTrigger>
      {trigger}
      <ModalOverlay className="im-overlay" isDismissable={false}>
        <Modal className="im-modal">
          <AriaDialog role="alertdialog" className="im-dialog">
            {({ close }) => (
              <>
                <Heading slot="title" className="im-dialog-title">
                  {title}
                </Heading>
                <div className="im-dialog-body">{children}</div>
                <div className="im-actions">
                  <Button variant="quiet" onPress={close} autoFocus>
                    {cancelLabel}
                  </Button>
                  <Button
                    variant={tone}
                    onPress={() => {
                      onConfirm();
                      close();
                    }}
                  >
                    {confirmLabel}
                  </Button>
                </div>
              </>
            )}
          </AriaDialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
}
