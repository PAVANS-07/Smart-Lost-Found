import { Calendar, CheckCircle2, MapPin, RotateCcw, Sparkles } from 'lucide-react';
import { formatRelativeDate } from '../utils/format';
import { getCategoryPlaceholder } from '../utils/image';
export function ItemCard({ item, topMatchScore, onView, onRecover, onReopen }) {
    const isRecovered = item.status === 'recovered';
    const imgSrc = item.imageDataUrl || getCategoryPlaceholder(item.category, item.title);
    const badgeType = isRecovered ? 'recovered' : item.type;
    const matchTier = topMatchScore !== undefined
        ? topMatchScore >= 70
            ? 'high'
            : topMatchScore >= 45
                ? 'medium'
                : 'low'
        : 'low';
    return (<article className={`item-card ${isRecovered ? 'is-recovered' : ''}`}>
      <div className="card-media" onClick={() => onView(item)}>
        <img src={imgSrc} alt={`${item.type} item: ${item.title}`} loading="lazy"/>
        <div className="card-badges-top">
          <span className={`status-badge ${badgeType}`}>
            {isRecovered ? 'Recovered' : item.type}
          </span>

          {!isRecovered && topMatchScore !== undefined && topMatchScore >= 35 && (<span className={`match-pill ${matchTier}`}>
              <Sparkles size={11} aria-hidden="true"/>
              {topMatchScore}% match
            </span>)}
        </div>
      </div>

      <div className="card-body">
        <div className="card-meta-top">
          <span>{item.category}</span>
          {item.color && <span className="color-chip">{item.color}</span>}
        </div>

        <h3 className="card-title" onClick={() => onView(item)}>
          {item.title}
        </h3>

        <p className="card-desc">{item.description || 'No additional description provided.'}</p>

        <div className="card-details">
          <div className="card-detail-row">
            <MapPin size={13} aria-hidden="true"/>
            <span>{item.location || 'Location not specified'}</span>
          </div>
          <div className="card-detail-row">
            <Calendar size={13} aria-hidden="true"/>
            <span>
              {item.type === 'lost' ? 'Lost' : 'Found'} {formatRelativeDate(item.date)}
            </span>
          </div>
        </div>
      </div>

      <div className="card-footer">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onView(item)}>
          View details
        </button>

        {isRecovered ? (<button type="button" className="btn btn-sm" onClick={() => onReopen(item)}>
            <RotateCcw size={13} aria-hidden="true"/>
            Reopen
          </button>) : (<button type="button" className="btn btn-sm" onClick={() => onRecover(item)} title="Mark this item as recovered">
            <CheckCircle2 size={14} aria-hidden="true"/>
            Mark Recovered
          </button>)}
      </div>
    </article>);
}
