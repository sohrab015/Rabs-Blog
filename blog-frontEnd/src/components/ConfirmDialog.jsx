import { AlertTriangle, LoaderCircle } from 'lucide-react'

export default function ConfirmDialog({ title, message, confirmLabel = 'Delete story', busy = false, onConfirm, onCancel }) {
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && !busy && onCancel()}>
      <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <span className="dialog-icon"><AlertTriangle size={21} /></span>
        <h2 id="confirm-title">{title}</h2><p>{message}</p>
        <div className="dialog-actions">
          <button type="button" className="button button-quiet" onClick={onCancel} disabled={busy}>Keep it</button>
          <button type="button" className="button button-danger" onClick={onConfirm} disabled={busy}>{busy && <LoaderCircle className="spin" size={16} />}{confirmLabel}</button>
        </div>
      </section>
    </div>
  )
}
