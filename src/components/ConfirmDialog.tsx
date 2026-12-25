import { useEffect, useRef } from 'react';
import { useText } from '../i18n/ui';

interface Props {
  readonly message: string;
  readonly action: string;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

export function ConfirmDialog({ message, action, onConfirm, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { ui } = useText();

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog ref={dialog} onClose={onClose} aria-label={action}>
      <p>{message}</p>
      <div className="actions">
        <button type="button" onClick={() => dialog.current?.close()}>
          {ui('cancel')}
        </button>
        <button
          type="button"
          className="primary"
          onClick={() => {
            onConfirm();
            dialog.current?.close();
          }}
        >
          {action}
        </button>
      </div>
    </dialog>
  );
}
