import {
  Compass,
  Kanban,
  LayoutGrid,
  Moon,
  Radar,
  Sun,
} from 'lucide-react';
import { DataMenu } from './DataMenu';

export function MagicTopNav({
  activeTab,
  onTabChange,
  matchCount,
  itemCount,
  storageBytes,
  theme,
  onToggleTheme,
  onExportJson,
  onImportJson,
  onResetDemo,
  onClearAll,
}) {
  return (
    <header className="mb-topbar">
      <div className="mb-topbar-inner">
        <button
          type="button"
          className="mb-brand"
          onClick={() => onTabChange('overview')}
          aria-label="Reclaim home"
        >
          <span className="mb-brand-mark" aria-hidden="true">
            <Compass size={18} strokeWidth={2.3} />
          </span>
          <span className="mb-brand-name">Reclaim</span>
        </button>

        <nav className="mb-pill-nav" aria-label="Main navigation">
          <button
            type="button"
            className={`mb-pill-link ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => onTabChange('overview')}
          >
            Overview
          </button>
          <button
            type="button"
            className={`mb-pill-link ${activeTab === 'browse' ? 'active' : ''}`}
            onClick={() => onTabChange('browse')}
          >
            <LayoutGrid size={14} aria-hidden="true" />
            Browse
          </button>
          <button
            type="button"
            className={`mb-pill-link ${activeTab === 'matches' ? 'active' : ''}`}
            onClick={() => onTabChange('matches')}
          >
            <Radar size={14} aria-hidden="true" />
            Matches
            {matchCount > 0 && <span className="mb-nav-count">{matchCount}</span>}
          </button>
          <button
            type="button"
            className={`mb-pill-link ${activeTab === 'board' ? 'active' : ''}`}
            onClick={() => onTabChange('board')}
          >
            <Kanban size={14} aria-hidden="true" />
            Board
          </button>
        </nav>

        <div className="mb-top-actions">
          <button
            type="button"
            className="btn btn-icon"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <DataMenu
            itemCount={itemCount}
            storageBytes={storageBytes}
            onExportJson={onExportJson}
            onImportJson={onImportJson}
            onResetDemo={onResetDemo}
            onClearAll={onClearAll}
          />
        </div>
      </div>
    </header>
  );
}
