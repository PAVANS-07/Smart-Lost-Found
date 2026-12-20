import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { formatRelativeDate } from '../utils/format';
import { getCategoryPlaceholder } from '../utils/image';
export function ItemsTable({ items, topScoreByItem, onView, onRecover, onReopen, }) {
    return (<div className="table-card">
      <div className="table-scroll">
        <table className="items-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Status</th>
              <th>Category</th>
              <th>Location</th>
              <th>Date</th>
              <th>Match</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
            const isRecovered = item.status === 'recovered';
            const score = !isRecovered ? topScoreByItem.get(item.id) : undefined;
            const img = item.imageDataUrl || getCategoryPlaceholder(item.category, item.title);
            return (<tr key={item.id}>
                  <td>
                    <div className="table-item-cell" onClick={() => onView(item)} style={{ cursor: 'pointer' }}>
                      <img src={img} alt={item.title} className="table-thumb"/>
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ display: 'block', fontSize: '0.88rem' }}>
                          {item.title}
                        </strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                          {item.color || 'Color unspecified'}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${isRecovered ? 'recovered' : item.type}`}>
                      {isRecovered ? 'Recovered' : item.type}
                    </span>
                  </td>
                  <td>{item.category}</td>
                  <td>{item.location || '—'}</td>
                  <td style={{ whiteSpace: 'nowrap', color: 'var(--ink-secondary)' }}>
                    {formatRelativeDate(item.date)}
                  </td>
                  <td>
                    {score !== undefined && score >= 35 ? (<span className={`match-pill ${score >= 70 ? 'high' : score >= 45 ? 'medium' : 'low'}`} style={{ background: 'var(--brand-soft)' }}>
                        <Sparkles size={11} aria-hidden="true"/>
                        {score}%
                      </span>) : (<span style={{ color: 'var(--ink-muted)', fontSize: '0.8rem' }}>—</span>)}
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onView(item)}>
                        View
                      </button>
                      {isRecovered ? (<button type="button" className="btn btn-sm" onClick={() => onReopen(item)}>
                          <RotateCcw size={13}/>
                          Reopen
                        </button>) : (<button type="button" className="btn btn-sm" onClick={() => onRecover(item)}>
                          <CheckCircle2 size={13}/>
                          Recover
                        </button>)}
                    </div>
                  </td>
                </tr>);
        })}
          </tbody>
        </table>
      </div>
    </div>);
}
