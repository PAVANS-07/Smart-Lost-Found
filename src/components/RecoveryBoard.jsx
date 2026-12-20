import { Calendar, CheckCircle2, MapPin, RotateCcw, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { formatRelativeDate } from '../utils/format';
import { getCategoryPlaceholder } from '../utils/image';
export function RecoveryBoard({ items, topScoreByItem, onView, onRecover, onReopen, }) {
    const [dragOverRecovered, setDragOverRecovered] = useState(false);
    const lostUnmatched = items.filter((i) => i.status === 'open' && i.type === 'lost' && (topScoreByItem.get(i.id) ?? 0) < 35);
    const foundUnmatched = items.filter((i) => i.status === 'open' && i.type === 'found' && (topScoreByItem.get(i.id) ?? 0) < 35);
    const matchSuggested = items
        .filter((i) => i.status === 'open' && (topScoreByItem.get(i.id) ?? 0) >= 35)
        .sort((a, b) => (topScoreByItem.get(b.id) ?? 0) - (topScoreByItem.get(a.id) ?? 0));
    const recovered = items.filter((i) => i.status === 'recovered');
    const columns = [
        {
            id: 'lost-col',
            title: 'Lost (Open)',
            dotColor: 'var(--lost)',
            list: lostUnmatched,
            emptyText: 'No unmatched lost items.',
        },
        {
            id: 'found-col',
            title: 'Found (Open)',
            dotColor: 'var(--found)',
            list: foundUnmatched,
            emptyText: 'No unmatched found items.',
        },
        {
            id: 'match-col',
            title: 'Match Suggested',
            dotColor: '#10B981',
            list: matchSuggested,
            emptyText: 'No auto-matched items right now.',
        },
        {
            id: 'recovered-col',
            title: 'Recovered',
            dotColor: 'var(--recovered)',
            list: recovered,
            isDropRecovered: true,
            emptyText: 'Drag an item here or click Recover.',
        },
    ];
    const handleDropToRecovered = (e) => {
        e.preventDefault();
        setDragOverRecovered(false);
        const id = e.dataTransfer.getData('text/plain');
        const found = items.find((i) => i.id === id);
        if (found && found.status !== 'recovered') {
            onRecover(found);
        }
    };
    return (<section aria-label="Recovery Kanban board">
      <div className="section-header">
        <div>
          <h2>Recovery Board</h2>
        </div>
      </div>

      <div className="kanban-grid">
        {columns.map((col) => (<div key={col.id} className={`kanban-col ${col.isDropRecovered && dragOverRecovered ? 'drop-active' : ''}`} onDragOver={col.isDropRecovered
                ? (e) => {
                    e.preventDefault();
                    setDragOverRecovered(true);
                }
                : undefined} onDragLeave={col.isDropRecovered ? () => setDragOverRecovered(false) : undefined} onDrop={col.isDropRecovered ? handleDropToRecovered : undefined}>
            <div className="kanban-col-head">
              <div className="kanban-col-title">
                <span className="legend-dot" style={{ background: col.dotColor, marginRight: 0 }}/>
                {col.title}
              </div>
              <span className="kanban-count">{col.list.length}</span>
            </div>

            {col.list.length === 0 ? (<div className="kanban-empty">{col.emptyText}</div>) : (col.list.map((item) => {
                const isRecovered = item.status === 'recovered';
                const score = !isRecovered ? topScoreByItem.get(item.id) : undefined;
                const img = item.imageDataUrl || getCategoryPlaceholder(item.category, item.title);
                return (<article key={item.id} className="kanban-card" draggable={!isRecovered} onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', item.id);
                        e.dataTransfer.effectAllowed = 'move';
                    }}>
                    <div className="kanban-card-top">
                      <span className={`status-badge ${isRecovered ? 'recovered' : item.type}`}>
                        {isRecovered ? 'Recovered' : item.type}
                      </span>
                      {score !== undefined && score >= 35 && (<span className={`match-pill ${score >= 70 ? 'high' : score >= 45 ? 'medium' : 'low'}`} style={{ background: 'var(--brand-soft)' }}>
                          <Sparkles size={10}/>
                          {score}%
                        </span>)}
                    </div>

                    <div className="kanban-card-body" onClick={() => onView(item)} style={{ cursor: 'pointer' }}>
                      <img src={img} alt={item.title} className="kanban-thumb"/>
                      <div style={{ minWidth: 0 }}>
                        <h3>{item.title}</h3>
                        <span className="kanban-meta">
                          <MapPin size={11}/>
                          {item.location || 'Unspecified'}
                        </span>
                      </div>
                    </div>

                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 6,
                        paddingTop: 6,
                        borderTop: '1px solid var(--border)',
                    }}>
                      <span className="kanban-meta">
                        <Calendar size={11}/>
                        {formatRelativeDate(item.date)}
                      </span>

                      {isRecovered ? (<button type="button" className="btn btn-ghost btn-sm" style={{ padding: '4px 8px' }} onClick={() => onReopen(item)}>
                          <RotateCcw size={12}/>
                          Reopen
                        </button>) : (<button type="button" className="btn btn-sm" style={{ padding: '4px 9px' }} onClick={() => onRecover(item)}>
                          <CheckCircle2 size={12}/>
                          Recover
                        </button>)}
                    </div>
                  </article>);
            }))}
          </div>))}
      </div>
    </section>);
}
