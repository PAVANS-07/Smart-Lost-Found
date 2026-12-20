import { CheckCircle2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
export function RecoverModal({ items, onClose, onConfirm }) {
    const [note, setNote] = useState('');
    useEffect(() => {
        setNote('');
    }, [items]);
    useEffect(() => {
        if (items.length === 0)
            return;
        const onEsc = (e) => {
            if (e.key === 'Escape')
                onClose();
        };
        window.addEventListener('keydown', onEsc);
        return () => window.removeEventListener('keydown', onEsc);
    }, [items.length, onClose]);
    if (items.length === 0)
        return null;
    const isPair = items.length === 2;
    return (<div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="recover-modal-title" onMouseDown={(e) => {
            if (e.target === e.currentTarget)
                onClose();
        }}>
      <div className="modal" style={{ maxWidth: 480 }}>
        <div className="modal-header">
          <h2 id="recover-modal-title">
            {isPair ? 'Confirm Reunion' : 'Mark Item as Recovered'}
          </h2>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={18}/>
          </button>
        </div>

        <form onSubmit={(e) => {
            e.preventDefault();
            onConfirm(items.map((i) => i.id), note.trim());
        }}>
          <div className="modal-body">
            <p style={{ margin: '0 0 12px', color: 'var(--ink-secondary)', fontSize: '0.9rem' }}>
              {isPair
            ? 'Both matched reports will be marked as recovered and linked together:'
            : 'This report will be moved to Recovered and removed from active match suggestions:'}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
              {items.map((it) => (<div key={it.id} style={{
                padding: '9px 12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
            }}>
                  <span className={`status-badge ${it.type}`}>{it.type}</span>
                  <strong style={{ fontSize: '0.88rem' }}>{it.title}</strong>
                </div>))}
            </div>

            <div className="field">
              <label htmlFor="recovery-note">Recovery note (optional)</label>
              <input id="recovery-note" type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g., Claimed at cafeteria desk after verifying serial number" autoFocus/>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-recovered">
              <CheckCircle2 size={15} aria-hidden="true"/>
              {isPair ? 'Mark Both Recovered' : 'Confirm Recovered'}
            </button>
          </div>
        </form>
      </div>
    </div>);
}
