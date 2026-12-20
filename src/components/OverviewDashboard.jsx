import { ArrowRight, ArrowUpRight, Plus, Search, Sparkles, } from 'lucide-react';
import { useMemo } from 'react';
import { formatRelativeDate, getDaysAgoIso } from '../utils/format';
import { getCategoryPlaceholder } from '../utils/image';
import { ConfidenceRing } from './ConfidenceRing';
export function OverviewDashboard({ items, matches, topScoreByItem, lostCount, foundCount, recoveredCount, onReportType, onDrillStatus, onOpenMatches, onOpenBoard, onViewItem, }) {
    // 7-day Lost vs Found report distribution (live from localStorage items!)
    const weeklyBars = useMemo(() => {
        const days = Array.from({ length: 7 }, (_, idx) => {
            const daysAgo = 6 - idx;
            const iso = getDaysAgoIso(daysAgo);
            const d = new Date(`${iso}T00:00:00`);
            const label = d.toLocaleDateString('en-US', { weekday: 'short' });
            const lost = items.filter((i) => i.date === iso && i.type === 'lost').length;
            const found = items.filter((i) => i.date === iso && i.type === 'found').length;
            return { iso, label, lost, found };
        });
        const maxVal = Math.max(2, ...days.flatMap((d) => [d.lost, d.found]));
        return { days, maxVal };
    }, [items]);
    // Recovery & Match breakdown donut chart
    const donut = useMemo(() => {
        const total = Math.max(1, items.length);
        const matchedOpen = items.filter((i) => i.status === 'open' && (topScoreByItem.get(i.id) ?? 0) >= 35).length;
        const unmatchedOpen = Math.max(0, items.length - recoveredCount - matchedOpen);
        const resolvedPct = Math.round(((recoveredCount + matchedOpen) / total) * 100);
        const recoveredFrac = recoveredCount / total;
        const matchedFrac = matchedOpen / total;
        const unmatchedFrac = unmatchedOpen / total;
        const r = 62;
        const circ = 2 * Math.PI * r;
        return {
            total: items.length,
            recovered: recoveredCount,
            matchedOpen,
            unmatchedOpen,
            resolvedPct,
            r,
            circ,
            segments: [
                { label: 'Recovered', value: recoveredCount, color: '#15803D', frac: recoveredFrac, offset: 0 },
                {
                    label: 'Auto-Matched',
                    value: matchedOpen,
                    color: '#10B981',
                    frac: matchedFrac,
                    offset: recoveredFrac * circ,
                },
                {
                    label: 'Awaiting Match',
                    value: unmatchedOpen,
                    color: 'var(--bg-subtle)',
                    frac: unmatchedFrac,
                    offset: (recoveredFrac + matchedFrac) * circ,
                },
            ],
        };
    }, [items, recoveredCount, topScoreByItem]);
    const recentItems = useMemo(() => [...items]
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
        .slice(0, 4), [items]);
    return (<section aria-label="Lost and found overview dashboard">
      <div className="overview-header">
        <div>
          <h1>Lost &amp; Found Overview</h1>
          <p>
            Track reported items, inspect zero-API smart matches, and move belongings to
            recovered.
          </p>
        </div>

        <div className="hero-cta-row">
          <button type="button" className="btn btn-lost" onClick={() => onReportType('lost')}>
            <Search size={15} aria-hidden="true"/>
            Report Lost
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onReportType('found')}>
            <Plus size={16} aria-hidden="true"/>
            Report Found
          </button>
        </div>
      </div>

      {/* 4 Clickable Fernly-style KPI Cards */}
      <div className="kpi-grid">
        <button type="button" className="kpi-card featured" onClick={onOpenMatches}>
          <div className="kpi-head">
            <span className="kpi-label">Suggested Matches</span>
            <span className="kpi-arrow" aria-hidden="true">
              <ArrowUpRight size={15}/>
            </span>
          </div>
          <div className="kpi-num">{matches.length}</div>
          <div className="kpi-foot">
            <span className="kpi-pill">Auto</span>
            Click to review match pairs
          </div>
        </button>

        <button type="button" className="kpi-card" onClick={() => onDrillStatus('lost')}>
          <div className="kpi-head">
            <span className="kpi-label">Open Lost</span>
            <span className="kpi-arrow" aria-hidden="true">
              <ArrowUpRight size={15}/>
            </span>
          </div>
          <div className="kpi-num" style={{ color: 'var(--lost)' }}>
            {lostCount}
          </div>
          <div className="kpi-foot">Waiting to be reunited</div>
        </button>

        <button type="button" className="kpi-card" onClick={() => onDrillStatus('found')}>
          <div className="kpi-head">
            <span className="kpi-label">Open Found</span>
            <span className="kpi-arrow" aria-hidden="true">
              <ArrowUpRight size={15}/>
            </span>
          </div>
          <div className="kpi-num" style={{ color: 'var(--found)' }}>
            {foundCount}
          </div>
          <div className="kpi-foot">Ready for owner claim</div>
        </button>

        <button type="button" className="kpi-card" onClick={() => onDrillStatus('recovered')}>
          <div className="kpi-head">
            <span className="kpi-label">Recovered Items</span>
            <span className="kpi-arrow" aria-hidden="true">
              <ArrowUpRight size={15}/>
            </span>
          </div>
          <div className="kpi-num" style={{ color: 'var(--recovered)' }}>
            {recoveredCount}
          </div>
          <div className="kpi-foot">
            <span className="kpi-pill">{donut.resolvedPct}%</span>
            Matched or recovered rate
          </div>
        </button>
      </div>

      {/* Analytics Bento Row */}
      <div className="bento-analytics">
        <div className="bento-card">
          <div className="bento-card-head">
            <div>
              <h2>Weekly Reports Activity</h2>
              <p>Lost vs found reports logged over the last 7 days</p>
            </div>
            <div className="chart-legend">
              <span>
                <span className="legend-dot" style={{ background: 'var(--lost)' }}/>
                Lost
              </span>
              <span>
                <span className="legend-dot" style={{ background: 'var(--brand)' }}/>
                Found
              </span>
            </div>
          </div>

          <div className="bar-chart" role="img" aria-label="7-day lost and found reports bar chart">
            {weeklyBars.days.map((day) => {
            const lostH = Math.round((day.lost / weeklyBars.maxVal) * 100);
            const foundH = Math.round((day.found / weeklyBars.maxVal) * 100);
            return (<div key={day.iso} className="bar-col" title={`${day.label}: ${day.lost} lost, ${day.found} found`}>
                  <span className="bar-count-tip">
                    {day.lost + day.found > 0 ? day.lost + day.found : ''}
                  </span>
                  <div className="bar-pair">
                    <div className="bar-track">
                      <div className="bar-fill lost" style={{ height: `${lostH}%`, minHeight: day.lost > 0 ? 10 : 0 }}/>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill found" style={{ height: `${foundH}%`, minHeight: day.found > 0 ? 10 : 0 }}/>
                    </div>
                  </div>
                  <span className="bar-day">{day.label}</span>
                </div>);
        })}
          </div>
        </div>

        <div className="bento-card">
          <div className="bento-card-head">
            <div>
              <h2>Recovery Pipeline</h2>
              <p>Share of items recovered or auto-matched</p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenBoard}>
              Board
              <ArrowRight size={13}/>
            </button>
          </div>

          <div className="donut-wrap">
            <div className="donut-svg-box">
              <svg width="158" height="158" style={{ transform: 'rotate(-90deg)' }}>
                {donut.segments.map((seg) => (<circle key={seg.label} cx="79" cy="79" r={donut.r} fill="none" stroke={seg.color} strokeWidth="18" strokeDasharray={`${Math.max(0, seg.frac * donut.circ - 2)} ${donut.circ}`} strokeDashoffset={-seg.offset} strokeLinecap="butt" style={{ transition: 'stroke-dasharray 0.45s ease' }}/>))}
              </svg>
              <div className="donut-center">
                <strong>{donut.resolvedPct}%</strong>
                <span>Actionable</span>
              </div>
            </div>

            <div className="donut-legend-list">
              {donut.segments.map((seg) => (<div key={seg.label} className="donut-legend-row">
                  <span className="donut-legend-label">
                    <span className="legend-dot" style={{ background: seg.color }}/>
                    {seg.label}
                  </span>
                  <strong className="mono">{seg.value}</strong>
                </div>))}
              <div className="donut-legend-row" style={{
            paddingTop: 8,
            borderTop: '1px solid var(--border)',
            fontSize: '0.78rem',
            color: 'var(--ink-muted)',
        }}>
                <span>Total records</span>
                <strong className="mono">{donut.total}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bento Row: Top Matches + Recent Activity */}
      <div className="bento-bottom">
        <div className="bento-card">
          <div className="bento-card-head">
            <div>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={16} style={{ color: 'var(--brand)' }} aria-hidden="true"/>
                Top Auto-Detected Matches
              </h2>
              <p>Scored locally with synonym, brand, fuzzy, color &amp; date rules</p>
            </div>
            <button type="button" className="btn btn-sm" onClick={onOpenMatches}>
              View all ({matches.length})
            </button>
          </div>

          {matches.length === 0 ? (<div className="kanban-empty">
              No suggested matches yet. Report a lost and found item to see live pairing.
            </div>) : (<div className="mini-list">
              {matches.slice(0, 4).map((m) => (<button key={`${m.lostItem.id}::${m.foundItem.id}`} type="button" className="mini-match-row" onClick={onOpenMatches}>
                  <ConfidenceRing score={m.score} size={46} strokeWidth={5}/>
                  <div className="mini-copy">
                    <strong>
                      {m.lostItem.title} &harr; {m.foundItem.title}
                    </strong>
                    <span>{m.summary}</span>
                  </div>
                  <span className={`match-confidence-label ${m.confidence}`}>
                    {m.confidence}
                  </span>
                </button>))}
            </div>)}
        </div>

        <div className="bento-card">
          <div className="bento-card-head">
            <div>
              <h2>Recent Reports</h2>
              <p>Latest items logged in browser localStorage</p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onDrillStatus('lost')}>
              Browse all
              <ArrowRight size={13}/>
            </button>
          </div>

          {recentItems.length === 0 ? (<div className="kanban-empty">No items stored yet.</div>) : (<div className="mini-list">
              {recentItems.map((it) => {
                const img = it.imageDataUrl || getCategoryPlaceholder(it.category, it.title);
                const badge = it.status === 'recovered' ? 'recovered' : it.type;
                return (<button key={it.id} type="button" className="mini-item-row" onClick={() => onViewItem(it)}>
                    <img src={img} alt={it.title} className="mini-item-thumb"/>
                    <div className="mini-copy">
                      <strong>{it.title}</strong>
                      <span>
                        {it.location} &middot; {formatRelativeDate(it.date)}
                      </span>
                    </div>
                    <span className={`status-badge ${badge}`}>
                      {it.status === 'recovered' ? 'Recovered' : it.type}
                    </span>
                  </button>);
            })}
            </div>)}
        </div>
      </div>
    </section>);
}
