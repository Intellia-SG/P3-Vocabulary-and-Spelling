import { Modal } from './ui/Modal';
import { Button } from './ui/Button';

export function ConfirmModal({ open, title, message, confirmLabel = 'Confirm', onConfirm, onCancel }) {
  return (
    <Modal open={open} titleId="confirm-title" title={title} onClose={onCancel} maxWidth={440}>
      <p style={{ color: 'var(--color-muted)', margin: 0, lineHeight: 1.55 }}>{message}</p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 22, flexWrap: 'wrap' }}>
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
