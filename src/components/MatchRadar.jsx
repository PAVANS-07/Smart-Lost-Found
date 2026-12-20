import { AlertTriangle, Calendar, CheckCircle2, ChevronDown, ChevronUp, MapPin, Radar, } from 'lucide-react';
import { useState } from 'react';
import { formatRelativeDate } from '../utils/format';
import { getCategoryPlaceholder } from '../utils/image';
import { ConfidenceRing } from './ConfidenceRing';
export function MatchRadar({ matches, minScore, onMinScoreChange, onViewItem, onMarkPairRecovered, }) {
    const [expandedKeys, setExpandedKeys] = useState(() => {
        // Auto-expand the top match so judges immediately see the explainable breakdown!
        const first = matches[0];
        return first ? new Set([`${first.lostItem.id}::${first.foundItem.id}`]) : new Set();
    });
    const toggleExpand = (key) => {
        setExpandedKeys((prev) => {
            const next = new Set(prev);
            if (next.has(key))
                next.delete(key);
            else
                next.add(key);
            return next;
        });
    };
    return (<section aria-label="Suggested matches">
      <div className="section-header">
        <div>
          <h2>Suggested Matches</h2>
        </div>

        <label className="threshold-control">
          <span>Min confidence</span>
          <input type="range" min={20} max={85} step={5} value={minScore} onChange={(e) => onMinScoreChange(Number(e.target.value))}/>
          <strong className="mono">{minScore}%</strong>
        </label>
      </div>

      {matches.length === 0 ? (<div className="empty-state">
          <div className="empty-icon">
            <Radar size={24}/>
          </div>
          <h3>No matches at {minScore}% or higher</h3>
          <p>
            Try lowering the minimum confidence slider or reporting a new item.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            {minScore > 25 && (<button type="button" className="btn" onClick={() => onMinScoreChange(25)}>
                Lower threshold to 25%
              </button>)}
          </div>
        </div>) : (<div className="matches-list">
          {matches.map((match) => {
                const pairKey = `${match.lostItem.id}::${match.foundItem.id}`;
                const isExpanded = expandedKeys.has(pairKey);
                const lostImg = match.lostItem.imageDataUrl ||
                    getCategoryPlaceholder(match.lostItem.category, match.lostItem.title);
                const foundImg = match.foundItem.imageDataUrl ||
                    getCategoryPlaceholder(match.foundItem.category, match.foundItem.title);
                return (<article key={pairKey} className="match-pair-card">
                <div className="match-pair-grid">
                  <div className="pair-item-box" onClick={() => onViewItem(match.lostItem)} role="button" tabIndex={0} onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onViewItem(match.lostItem);
                        }
                    }}>
                    <img src={lostImg} alt={`Lost: ${match.lostItem.title}`} className="pair-thumb"/>
                    <div className="pair-copy">
                      <span className="status-badge lost" style={{ alignSelf: 'flex-start' }}>
                        Lost
                      </span>
                      <h3>{match.lostItem.title}</h3>
                      <p>
                        <MapPin size={12} aria-hidden="true"/>
                        {match.lostItem.location || 'Unspecified'}
                      </p>
                      <p>
                        <Calendar size={12} aria-hidden="true"/>
                        {formatRelativeDate(match.lostItem.date)}
                      </p>
                    </div>
                  </div>

                  <div className="match-center">
                    <ConfidenceRing score={match.score} size={78} strokeWidth={7}/>
                    <span className={`match-confidence-label ${match.confidence}`}>
                      {match.confidence} match
                    </span>
                  </div>

                  <div className="pair-item-box" onClick={() => onViewItem(match.foundItem)} role="button" tabIndex={0} onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onViewItem(match.foundItem);
                        }
                    }}>
                    <img src={foundImg} alt={`Found: ${match.foundItem.title}`} className="pair-thumb"/>
                    <div className="pair-copy">
                      <span className="status-badge found" style={{ alignSelf: 'flex-start' }}>
                        Found
                      </span>
                      <h3>{match.foundItem.title}</h3>
                      <p>
                        <MapPin size={12} aria-hidden="true"/>
                        {match.foundItem.location || 'Unspecified'}
                      </p>
                      <p>
                        <Calendar size={12} aria-hidden="true"/>
                        {formatRelativeDate(match.foundItem.date)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="match-tags-row">
                  <div className="keyword-chips">
                    {match.matchedKeywords.map((kw) => (<span key={kw} className="keyword-chip">
                        #{kw}
                      </span>))}
                    {match.hasColorConflict && (<span className="keyword-chip conflict-chip">
                        <AlertTriangle size={11} style={{ marginRight: 4, verticalAlign: -1 }}/>
                        Color conflict
                      </span>)}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => toggleExpand(pairKey)} aria-expanded={isExpanded}>
                      {isExpanded ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
                      {isExpanded ? 'Hide score breakdown' : 'Why it matched'}
                    </button>

                    <button type="button" className="btn btn-recovered btn-sm" onClick={() => onMarkPairRecovered(match)}>
                      <CheckCircle2 size={14} aria-hidden="true"/>
                      Confirm Reunion
                    </button>
                  </div>
                </div>

                {isExpanded && (<div className="factor-breakdown">
                    {match.factors.map((factor) => {
                            const pct = factor.earned <= 0
                                ? Math.min(100, Math.abs(factor.earned) * 10)
                                : Math.min(100, Math.round((factor.earned / factor.max) * 100));
                            return (<div key={factor.key} className="factor-item">
                          <div className="factor-head">
                            <span>{factor.label}</span>
                            <span className="mono" style={{
                                    color: factor.earned < 0
                                        ? 'var(--danger)'
                                        : factor.earned >= factor.max * 0.7
                                            ? 'var(--match-high)'
                                            : 'var(--ink-secondary)',
                                }}>
                              {factor.earned > 0 ? `+${factor.earned}` : factor.earned} /{' '}
                              {factor.max}
                            </span>
                          </div>
                          <div className="factor-bar-track">
                            <div className={`factor-bar-fill ${factor.earned < 0 ? 'negative' : ''}`} style={{ width: `${pct}%` }}/>
                          </div>
                          <p className="factor-detail">{factor.detail}</p>
                          {factor.matchedTerms.length > 0 && (<div className="factor-terms">
                              {factor.matchedTerms.map((term) => (<span key={term} className="factor-term">
                                  {term}
                                </span>))}
                            </div>)}
                        </div>);
                        })}
                  </div>)}
              </article>);
            })}
        </div>)}
    </section>);
}
