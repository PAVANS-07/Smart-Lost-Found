import { useRef } from 'react';

/**
 * Reusable React Bits–inspired Magic Bento container.
 * Tracks pointer position across all child `.mb-card` elements so the
 * border glow spans seamlessly across adjacent cards while each hovered
 * card gets its own radial surface spotlight and click ripple wave.
 */
export function MagicBentoGrid({ children, className = '' }) {
  const gridRef = useRef(null);

  const handlePointerMove = (e) => {
    const grid = gridRef.current;
    if (!grid) return;
    grid.style.setProperty('--mb-grid-active', '1');

    const cards = grid.querySelectorAll('.mb-card');
    for (const card of cards) {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
      card.style.setProperty('--spot-x', `${x}px`);
      card.style.setProperty('--spot-y', `${y}px`);
    }
  };

  const handlePointerLeave = () => {
    const grid = gridRef.current;
    if (!grid) return;
    grid.style.setProperty('--mb-grid-active', '0');
  };

  return (
    <div
      ref={gridRef}
      className={`mb-grid ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </div>
  );
}

/**
 * Individual Magic Bento card with optional 3D tilt, click ripple light wave,
 * and staggered entrance delay.
 */
export function MagicBentoCard({
  children,
  className = '',
  delayMs = 0,
  onClick,
  enableTilt = false,
  role,
  tabIndex,
  ariaLabel,
}) {
  const cardRef = useRef(null);

  const spawnRipple = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'mb-ripple';
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top = `${e.clientY - rect.top}px`;
    card.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 680);
  };

  const handlePointerMove = (e) => {
    if (!enableTilt) return;
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg)`;
  };

  const handlePointerLeave = () => {
    if (!enableTilt) return;
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = '';
  };

  return (
    <div
      ref={cardRef}
      className={`mb-card ${onClick ? 'mb-clickable' : ''} ${className}`}
      style={{ '--mb-delay': `${delayMs}ms` }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={(e) => {
        spawnRipple(e);
        if (onClick) onClick(e);
      }}
      role={role || (onClick ? 'button' : undefined)}
      tabIndex={tabIndex !== undefined ? tabIndex : onClick ? 0 : undefined}
      aria-label={ariaLabel}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined
      }
    >
      {children}
    </div>
  );
}
