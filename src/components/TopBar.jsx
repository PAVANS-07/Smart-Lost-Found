import { Bell, Menu, Moon, Plus, Search, Sun, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ConfidenceRing } from './ConfidenceRing';
import { DataMenu } from './DataMenu';
const TAB_LABELS = {
    overview: 'Overview',
    browse: 'Browse Items',
    matches: 'Suggested Matches',
    board: 'Recovery Board',
    lab: 'Match Lab',
};
export function TopBar({ activeTab, globalQuery, onGlobalSearchChange, onOpenMobileMenu, topMatches, onViewMatches, theme, onToggleTheme, itemCount, storageBytes, onOpenReport, onExportJson, onImportJson, onResetDemo, onClearAll, }) {
    const [notifOpen, setNotifOpen] = useState(false);
    const notifRef = useRef(null);
    const searchInputRef = useRef(null);
    useEffect(() => {
        const onKey = (e) => {
            const target = e.target;
            const isTyping = target?.tagName === 'INPUT' ||
                target?.tagName === 'TEXTAREA' ||
                target?.tagName === 'SELECT';
            if (e.key === '/' && !isTyping) {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
            if (e.key === 'Escape') {
                setNotifOpen(false);
            }
        };
        const onClickOutside = (e) => {
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setNotifOpen(false);
            }
        };
        document.addEventListener('keydown', onKey);
        document.addEventListener('mousedown', onClickOutside);
        return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('mousedown', onClickOutside);
        };
    }, []);
    return (<header className="topbar">
      <div className="topbar-left">
        <button type="button" className="btn btn-icon mobile-menu-btn" onClick={onOpenMobileMenu} aria-label="Open navigation menu">
          <Menu size={18}/>
        </button>

        <div className="topbar-search">
          <Search size={16} className="topbar-search-icon" aria-hidden="true"/>
          <input ref={searchInputRef} type="search" value={globalQuery} onChange={(e) => onGlobalSearchChange(e.target.value)} placeholder='Search items (try "airpods")...' aria-label="Global synonym-aware item search"/>
          {globalQuery ? (<button type="button" className="search-clear" onClick={() => onGlobalSearchChange('')} aria-label="Clear search">
              <X size={13}/>
            </button>) : (<span className="kbd-hint" aria-hidden="true">
              /
            </span>)}
        </div>

        <span style={{
            fontSize: '0.82rem',
            fontWeight: 700,
            color: 'var(--ink-muted)',
            whiteSpace: 'nowrap',
            display: 'none',
        }}>
          {TAB_LABELS[activeTab]}
        </span>
      </div>

      <div className="topbar-actions">
        <div className="menu-wrap" ref={notifRef}>
          <button type="button" className="btn btn-icon" onClick={() => setNotifOpen((o) => !o)} aria-label={`Suggested match alerts (${topMatches.length})`} aria-expanded={notifOpen} title="Match alerts" style={{ position: 'relative' }}>
            <Bell size={17}/>
            {topMatches.length > 0 && <span className="notif-dot" aria-hidden="true"/>}
          </button>

          {notifOpen && (<div className="dropdown-menu notif-dropdown" role="menu">
              <div className="dropdown-meta">
                <strong>Auto-Detected Matches</strong>
                <div>{topMatches.length} suggested pair{topMatches.length === 1 ? '' : 's'} ready to review</div>
              </div>

              {topMatches.length === 0 ? (<div style={{ padding: '12px 10px', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  No match alerts right now.
                </div>) : (topMatches.slice(0, 4).map((m) => (<button key={`${m.lostItem.id}-${m.foundItem.id}`} type="button" className="notif-row" onClick={() => {
                    setNotifOpen(false);
                    onViewMatches();
                }}>
                    <ConfidenceRing score={m.score} size={40} strokeWidth={4}/>
                    <div className="mini-copy">
                      <strong>{m.lostItem.title}</strong>
                      <span>↔ {m.foundItem.title}</span>
                    </div>
                  </button>)))}

              {topMatches.length > 0 && (<button type="button" className="btn btn-primary btn-sm" style={{ width: '100%', marginTop: 6 }} onClick={() => {
                    setNotifOpen(false);
                    onViewMatches();
                }}>
                  Open Match Radar
                </button>)}
            </div>)}
        </div>

        <button type="button" className="btn btn-icon" onClick={onToggleTheme} aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'} title={theme === 'light' ? 'Dark mode' : 'Light mode'}>
          {theme === 'light' ? <Moon size={17}/> : <Sun size={17}/>}
        </button>

        <DataMenu itemCount={itemCount} storageBytes={storageBytes} onExportJson={onExportJson} onImportJson={onImportJson} onResetDemo={onResetDemo} onClearAll={onClearAll}/>

        <button type="button" className="btn btn-primary" onClick={onOpenReport}>
          <Plus size={16} strokeWidth={2.5} aria-hidden="true"/>
          <span className="btn-report-label">Report Item</span>
        </button>
      </div>
    </header>);
}
