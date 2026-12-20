import { X } from 'lucide-react';
export function ToastContainer({ toasts, onDismiss }) {
    if (toasts.length === 0)
        return null;
    return (<div className="toast-container" role="status" aria-live="polite">
      {toasts.map((t) => (<div key={t.id} className={`toast ${t.variant === 'error' ? 'error' : ''}`}>
          <span>{t.text}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {t.actionLabel && t.onAction && (<button type="button" className="toast-action" onClick={() => {
                    t.onAction?.();
                    onDismiss(t.id);
                }}>
                {t.actionLabel}
              </button>)}
            <button type="button" onClick={() => onDismiss(t.id)} aria-label="Dismiss notification" style={{
                background: 'none',
                border: 'none',
                color: 'inherit',
                opacity: 0.7,
                padding: 2,
                display: 'grid',
            }}>
              <X size={14}/>
            </button>
          </div>
        </div>))}
    </div>);
}
