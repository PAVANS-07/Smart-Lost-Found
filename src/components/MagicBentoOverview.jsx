import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  MapPin,
  Palette,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatBytes, formatRelativeDate, getDaysAgoIso } from '../utils/format';
import { getCategoryPlaceholder } from '../utils/image';
import { ConfidenceRing } from './ConfidenceRing';
import { MagicBentoCard, MagicBentoGrid } from './MagicBentoGrid';

export function MagicBentoOverview({
  items,
  matches,
  topScoreByItem,
  lostCount,
  foundCount,
  recoveredCount,
  storageBytes,
  onReportType,
  onDrillStatus,
  onOpenMatches,
  onOpenBoard,
  onViewItem,
  onConfirmPair,
}) {
  const [matchIdx, setMatchIdx] = useState(0);
  const safeIdx = matches.length > 0 ? matchIdx % matches.length : 0;
  const activeMatch = matches[safeIdx];

  // Actionable recovery/match rate for top-left Analytics card
  const actionablePct = useMemo(() => {
    if (items.length === 0) return 0;
    const matchedOpen = items.filter(
      (i) => i.status === 'open' && (topScoreByItem.get(i.id) ?? 0) >= 35,
    ).length;
    return Math.round(((recoveredCount + matchedOpen) / items.length) * 100);
  }, [items, recoveredCount, topScoreByItem]);

  // 7-day report bars for top-center-left Dashboard card
  const bars = useMemo(() => {
    const list = Array.from({ length: 7 }, (_, i) => {
      const iso = getDaysAgoIso(6 - i);
      const count = items.filter((it) => it.date === iso).length;
      return { iso, count };
    });
    const max = Math.max(1, ...list.map((d) => d.count));
    const peakIndex = list.reduce(
      (best, cur, idx, arr) => (cur.count >= arr[best].count ? idx : best),
      0,
    );
    return list.map((d, idx) => ({
      ...d,
      pct: d.count === 0 ? 14 : Math.max(22, Math.round((d.count / max) * 100)),
      isPeak: d.count > 0 && idx === peakIndex,
    }));
  }, [items]);

  const recentItems = useMemo(
    () =>
      [...items]
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
        .slice(0, 4),
    [items],
  );

  // Build crisp SVG area curve for Recovery Rate card
  const areaPoints = '0,44 26,38 52,41 78,28 104,31 130,19 156,22 182,7';
  const areaFill = `${areaPoints} 182,56 0,56`;

  return (
    <section aria-label="Magic Bento Lost and Found Overview">
      <div className="mb-hero-row">
        <div>
          <h1>Reclaim what matters.</h1>
        </div>

        <div className="hero-cta-row">
          <button type="button" className="btn btn-lost" onClick={() => onReportType('lost')}>
            <Search size={15} aria-hidden="true" />
            Report Lost
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onReportType('found')}>
            <Plus size={15} aria-hidden="true" />
            Report Found
          </button>
        </div>
      </div>

      {/* Exact React Bits Magic Bento 4-Column Asymmetric Grid */}
      <MagicBentoGrid>
        {/* 1. Top-Left 1×1: Recovery Rate (Analytics Card) */}
        <MagicBentoCard
          delayMs={40}
          enableTilt
          onClick={onOpenBoard}
          ariaLabel="View recovery rate and board"
        >
          <div className="mb-metric-row">
            <span className="mb-metric-val">{actionablePct}%</span>
            <span className="mb-metric-tag up">+{recoveredCount} saved</span>
          </div>

          <svg
            viewBox="0 0 182 56"
            width="100%"
            height="58"
            style={{ overflow: 'visible', margin: '4px 0' }}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="mbAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgb(var(--mb-glow-rgb))" stopOpacity="0.28" />
                <stop offset="100%" stopColor="rgb(var(--mb-glow-rgb))" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon points={areaFill} fill="url(#mbAreaGrad)" />
            <polyline
              points={areaPoints}
              fill="none"
              stroke="rgb(var(--mb-glow-rgb))"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div className="mb-card-footer">
            <h3>Recovery Rate</h3>
            <p>Matched or reunited items</p>
          </div>
        </MagicBentoCard>

        {/* 2. Top-Center-Left 1×1: Weekly Reports (Dashboard Card) */}
        <MagicBentoCard
          delayMs={100}
          enableTilt
          onClick={() => onDrillStatus('all')}
          ariaLabel="Browse all reported items"
        >
          <div className="mb-metric-row">
            <span className="mb-metric-val">{lostCount + foundCount}</span>
            <span className="mb-metric-tag">Weekly</span>
          </div>

          <div className="mb-mini-bars" aria-hidden="true">
            {bars.map((b) => (
              <div
                key={b.iso}
                className={`mb-mini-bar ${b.isPeak ? 'peak' : ''}`}
                style={{ height: `${b.pct}%` }}
                title={`${b.count} reports`}
              />
            ))}
          </div>

          <div className="mb-card-footer">
            <h3>Open Reports</h3>
            <p>
              {lostCount} lost &middot; {foundCount} found
            </p>
          </div>
        </MagicBentoCard>

        {/* 3. Right Half 2×2: Live Smart Match Spotlight */}
        <MagicBentoCard className="mb-span-2x2" delayMs={160}>
          <div className="mb-metric-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={16} aria-hidden="true" />
              <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>Live Match Spotlight</span>
            </div>
            <span className="mb-metric-tag">
              {matches.length > 0 ? `${safeIdx + 1} of ${matches.length} pairs` : '0 pairs'}
            </span>
          </div>

          <div className="mb-well">
            {activeMatch ? (
              <>
                <div className="mb-match-pair-mini">
                  <div
                    className="mb-pair-tile"
                    onClick={() => onViewItem(activeMatch.lostItem)}
                    style={{ cursor: 'pointer' }}
                  >
                    <img
                      src={
                        activeMatch.lostItem.imageDataUrl ||
                        getCategoryPlaceholder(
                          activeMatch.lostItem.category,
                          activeMatch.lostItem.title,
                        )
                      }
                      alt={activeMatch.lostItem.title}
                    />
                    <span
                      className="status-badge lost"
                      style={{ marginBottom: 6, padding: '2px 8px', fontSize: '0.64rem' }}
                    >
                      Lost
                    </span>
                    <strong>{activeMatch.lostItem.title}</strong>
                    <span>{activeMatch.lostItem.location || 'Unspecified'}</span>
                  </div>

                  <div style={{ textAlign: 'center' }}>
                    <ConfidenceRing score={activeMatch.score} size={74} strokeWidth={6} />
                    <div
                      className={`match-confidence-label ${activeMatch.confidence}`}
                      style={{ marginTop: 6 }}
                    >
                      {activeMatch.confidence}
                    </div>
                  </div>

                  <div
                    className="mb-pair-tile"
                    onClick={() => onViewItem(activeMatch.foundItem)}
                    style={{ cursor: 'pointer' }}
                  >
                    <img
                      src={
                        activeMatch.foundItem.imageDataUrl ||
                        getCategoryPlaceholder(
                          activeMatch.foundItem.category,
                          activeMatch.foundItem.title,
                        )
                      }
                      alt={activeMatch.foundItem.title}
                    />
                    <span
                      className="status-badge found"
                      style={{ marginBottom: 6, padding: '2px 8px', fontSize: '0.64rem' }}
                    >
                      Found
                    </span>
                    <strong>{activeMatch.foundItem.title}</strong>
                    <span>{activeMatch.foundItem.location || 'Unspecified'}</span>
                  </div>
                </div>

                <div className="keyword-chips">
                  {activeMatch.matchedKeywords.map((kw) => (
                    <span key={kw} className="keyword-chip">
                      #{kw}
                    </span>
                  ))}
                </div>

                <div className="mb-match-switcher">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-icon btn-sm"
                      style={{ width: 30, height: 30 }}
                      onClick={() =>
                        setMatchIdx((i) => (i - 1 + matches.length) % matches.length)
                      }
                      aria-label="Previous match pair"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-icon btn-sm"
                      style={{ width: 30, height: 30 }}
                      onClick={() => setMatchIdx((i) => (i + 1) % matches.length)}
                      aria-label="Next match pair"
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-sm" onClick={onOpenMatches}>
                      Breakdown
                    </button>
                    <button
                      type="button"
                      className="btn btn-recovered btn-sm"
                      onClick={() => onConfirmPair(activeMatch)}
                    >
                      <CheckCircle2 size={13} />
                      Confirm Reunion
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--ink-muted)' }}>
                Report a lost and found item to see live match suggestions here.
              </div>
            )}
          </div>

          <div className="mb-card-footer">
            <h3>Smart Matches</h3>
            <p>
              Automatically pairs lost &amp; found items — including &ldquo;Apple earbuds&rdquo;
              &harr; &ldquo;AirPods&rdquo; with zero AI APIs.
            </p>
          </div>
        </MagicBentoCard>

        {/* 4. Bottom-Left 1×1: Matching Hub */}
        <MagicBentoCard
          delayMs={220}
          enableTilt
          onClick={onOpenMatches}
          ariaLabel="Explore matching signals"
        >
          <div className="mb-hub-grid" aria-hidden="true">
            <span className="mb-hub-node" title="Color families">
              <Palette size={15} />
            </span>
            <span className="mb-hub-center">
              <Sparkles size={18} />
            </span>
            <span className="mb-hub-node" title="Location zones">
              <MapPin size={15} />
            </span>
            <span className="mb-hub-node" title="Date proximity">
              <Calendar size={15} />
            </span>
            <span className="mb-hub-node" title="Verified recovery">
              <CheckCircle2 size={15} />
            </span>
          </div>

          <div className="mb-card-footer">
            <h3>Matching Hub</h3>
            <p>Color, zone, date &amp; brand cues</p>
          </div>
        </MagicBentoCard>

        {/* 5. Bottom-Center-Left 1×1: Private Storage */}
        <MagicBentoCard
          delayMs={280}
          enableTilt
          onClick={() => onDrillStatus('recovered')}
          ariaLabel="View recovered items and local storage status"
        >
          <div className="mb-sec-stack">
            <div className="mb-sec-tile">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Database size={13} aria-hidden="true" />
                {formatBytes(storageBytes)}
              </span>
              <span className="mb-switch" aria-hidden="true">
                <span />
              </span>
            </div>
          </div>

          <div className="mb-card-footer">
            <h3>Private Storage</h3>
            <p>Browser localStorage only</p>
          </div>
        </MagicBentoCard>
      </MagicBentoGrid>

      {/* Compact Recent Reports Bento Strip */}
      <div className="mb-recent-strip">
        <div className="mb-metric-row">
          <div>
            <h2 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 800 }}>Recent Reports</h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
              Latest lost &amp; found entries stored locally
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onDrillStatus('all')}
          >
            View all ({items.length})
            <ArrowRight size={13} />
          </button>
        </div>

        <div className="mb-recent-grid">
          {recentItems.map((it) => {
            const img = it.imageDataUrl || getCategoryPlaceholder(it.category, it.title);
            return (
              <button
                key={it.id}
                type="button"
                className="mb-recent-item"
                onClick={() => onViewItem(it)}
              >
                <img src={img} alt={it.title} />
                <div className="mini-copy">
                  <strong>{it.title}</strong>
                  <span>
                    {it.status === 'recovered' ? 'Recovered' : it.type} &middot;{' '}
                    {formatRelativeDate(it.date)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
