export function ConfidenceRing({ score, size = 76, strokeWidth = 7 }) {
    const clamped = Math.max(0, Math.min(100, Math.round(score)));
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (clamped / 100) * circumference;
    const strokeColor = clamped >= 70
        ? 'var(--match-high)'
        : clamped >= 45
            ? 'var(--match-med)'
            : 'var(--match-low)';
    return (<div style={{
            position: 'relative',
            width: size,
            height: size,
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
        }} role="img" aria-label={`Match confidence ${clamped} percent`}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--bg-subtle)" strokeWidth={strokeWidth}/>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={strokeColor} strokeWidth={strokeWidth} strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.45s cubic-bezier(0.22, 1, 0.36, 1)' }}/>
      </svg>
      <span className="mono" style={{
            position: 'absolute',
            fontSize: size >= 70 ? '1.1rem' : '0.82rem',
            fontWeight: 800,
            color: strokeColor,
        }}>
        {clamped}%
      </span>
    </div>);
}
