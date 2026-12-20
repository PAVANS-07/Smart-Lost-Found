import { CheckCircle2, Mail, Pencil, RotateCcw, Sparkles, Trash2, User, X, } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { findMatchesForItem } from '../engine/matcher';
import { formatDate } from '../utils/format';
import { getCategoryPlaceholder } from '../utils/image';
import { ConfidenceRing } from './ConfidenceRing';
export function ItemDetailModal({ item, allItems, onClose, onEdit, onDelete, onRecover, onReopen, onSelectItem, }) {
    useEffect(() => {
        if (!item)
            return;
        const onEsc = (e) => {
            if (e.key === 'Escape')
                onClose();
        };
        window.addEventListener('keydown', onEsc);
        return () => window.removeEventListener('keydown', onEsc);
    }, [item, onClose]);
    const matches = useMemo(() => (item ? findMatchesForItem(item, allItems, 35, 4) : []), [item, allItems]);
    if (!item)
        return null;
    const isRecovered = item.status === 'recovered';
    const imgSrc = item.imageDataUrl || getCategoryPlaceholder(item.category, item.title);
    return (<div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="detail-modal-title" onMouseDown={(e) => {
            if (e.target === e.currentTarget)
                onClose();
        }}>
      <div className="modal modal-wide">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <span className={`status-badge ${isRecovered ? 'recovered' : item.type}`}>
              {isRecovered ? 'Recovered' : item.type}
            </span>
            <h2 id="detail-modal-title" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {item.title}
            </h2>
          </div>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close item details">
            <X size={18}/>
          </button>
        </div>

        <div className="modal-body">
          <div className="detail-grid">
            <div>
              <img src={imgSrc} alt={item.title} className="detail-image"/>
            </div>

            <div>
              <p style={{ margin: '0 0 12px', color: 'var(--ink-secondary)', fontSize: '0.94rem' }}>
                {item.description || 'No description was provided for this report.'}
              </p>

              <div className="detail-meta-list">
                <div className="meta-tile">
                  <span>Category</span>
                  <strong>{item.category}</strong>
                </div>
                <div className="meta-tile">
                  <span>Color</span>
                  <strong>{item.color || 'Unspecified'}</strong>
                </div>
                <div className="meta-tile">
                  <span>Location</span>
                  <strong>{item.location || 'Unspecified'}</strong>
                </div>
                <div className="meta-tile">
                  <span>Date {item.type === 'lost' ? 'Lost' : 'Found'}</span>
                  <strong>{formatDate(item.date)}</strong>
                </div>
                {item.brand && (<div className="meta-tile">
                    <span>Brand</span>
                    <strong>{item.brand}</strong>
                  </div>)}
                <div className="meta-tile">
                  <span>Reported By</span>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <User size={13} aria-hidden="true"/>
                    {item.contactName || 'Anonymous'}
                  </strong>
                </div>
              </div>

              {item.contactInfo && (<div style={{
                marginTop: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: '0.86rem',
                padding: '9px 12px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
            }}>
                  <Mail size={14} style={{ color: 'var(--brand)' }} aria-hidden="true"/>
                  <span>Contact:</span>
                  <strong>{item.contactInfo}</strong>
                </div>)}

              {isRecovered && (<div className="recovered-note-box">
                  <strong>
                    <CheckCircle2 size={14} style={{ verticalAlign: -2, marginRight: 5 }}/>
                    Marked Recovered{item.recoveredAt ? ` on ${formatDate(item.recoveredAt)}` : ''}
                  </strong>
                  {item.recoveryNote && <div style={{ marginTop: 3 }}>{item.recoveryNote}</div>}
                </div>)}
            </div>
          </div>

          {!isRecovered && (<div style={{ marginTop: 14 }}>
              <h3 style={{
                margin: '0 0 10px',
                fontSize: '0.96rem',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
            }}>
                <Sparkles size={15} style={{ color: 'var(--brand)' }} aria-hidden="true"/>
                Potential Matches ({matches.length})
              </h3>

              {matches.length === 0 ? (<p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
                  No strong matches found among current {item.type === 'lost' ? 'found' : 'lost'}{' '}
                  items yet. New reports will be matched automatically.
                </p>) : (<div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {matches.map((m) => {
                    const other = item.type === 'lost' ? m.foundItem : m.lostItem;
                    return (<div key={other.id} style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 12,
                            padding: '10px 12px',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid var(--border)',
                            background: 'var(--bg)',
                        }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                          <ConfidenceRing score={m.score} size={50} strokeWidth={5}/>
                          <div style={{ minWidth: 0 }}>
                            <strong style={{ display: 'block', fontSize: '0.9rem' }}>
                              {other.title}
                            </strong>
                            <span style={{ fontSize: '0.77rem', color: 'var(--ink-muted)' }}>
                              {other.location} &middot; {m.summary}
                            </span>
                          </div>
                        </div>
                        <button type="button" className="btn btn-sm" onClick={() => onSelectItem(other)}>
                          Inspect
                        </button>
                      </div>);
                })}
                </div>)}
            </div>)}
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(item)}>
              <Trash2 size={14} aria-hidden="true"/>
              Delete
            </button>
            <button type="button" className="btn btn-sm" onClick={() => onEdit(item)}>
              <Pencil size={14} aria-hidden="true"/>
              Edit
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn" onClick={onClose}>
              Close
            </button>
            {isRecovered ? (<button type="button" className="btn btn-primary" onClick={() => onReopen(item)}>
                <RotateCcw size={15} aria-hidden="true"/>
                Reopen Item
              </button>) : (<button type="button" className="btn btn-recovered" onClick={() => onRecover(item)}>
                <CheckCircle2 size={15} aria-hidden="true"/>
                Mark as Recovered
              </button>)}
          </div>
        </div>
      </div>
    </div>);
}
