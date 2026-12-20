import { Compass, Database, Download, FlaskConical, Kanban, LayoutDashboard, Package, PanelLeftClose, PanelLeftOpen, Plus, Radar, Search, } from 'lucide-react';
import { formatBytes } from '../utils/format';
export function Sidebar({ activeTab, onTabChange, collapsed, onToggleCollapse, mobileOpen, onCloseMobile, matchCount, itemCount, storageBytes, onOpenReport, onExportJson, }) {
    const storagePct = Math.min(100, Math.max(4, Math.round((storageBytes / (5 * 1024 * 1024)) * 100)));
    const handleNav = (tab) => {
        onTabChange(tab);
        onCloseMobile();
    };
    return (<>
      {mobileOpen && (<div className="sidebar-backdrop" onClick={onCloseMobile} aria-hidden="true"/>)}

      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`} aria-label="Sidebar navigation">
        <div className="sidebar-top">
          <button type="button" className="sidebar-brand" onClick={() => handleNav('overview')} aria-label="Reclaim dashboard home">
            <span className="sidebar-brand-mark" aria-hidden="true">
              <Compass size={20} strokeWidth={2.4}/>
            </span>
            <span className="sidebar-brand-copy">
              <span className="sidebar-brand-name">Reclaim</span>
              <span className="sidebar-brand-tag">Smart Lost &amp; Found</span>
            </span>
          </button>

          <button type="button" className="sidebar-collapse-btn" onClick={onToggleCollapse} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            {collapsed ? <PanelLeftOpen size={15}/> : <PanelLeftClose size={15}/>}
          </button>
        </div>

        <div className="sidebar-nav-scroll">
          <div>
            <div className="sidebar-section-label">Workspace</div>
            <nav className="sidebar-nav-list" aria-label="Main workspace views">
              <button type="button" className={`sidebar-link ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => handleNav('overview')} title="Overview">
                <LayoutDashboard size={18} aria-hidden="true"/>
                <span className="sidebar-label">Overview</span>
              </button>

              <button type="button" className={`sidebar-link ${activeTab === 'browse' ? 'active' : ''}`} onClick={() => handleNav('browse')} title="Browse Items">
                <Package size={18} aria-hidden="true"/>
                <span className="sidebar-label">Browse Items</span>
              </button>

              <button type="button" className={`sidebar-link ${activeTab === 'matches' ? 'active' : ''}`} onClick={() => handleNav('matches')} title="Suggested Matches">
                <Radar size={18} aria-hidden="true"/>
                <span className="sidebar-label">Matches</span>
                {matchCount > 0 && <span className="sidebar-badge">{matchCount}</span>}
              </button>

              <button type="button" className={`sidebar-link ${activeTab === 'board' ? 'active' : ''}`} onClick={() => handleNav('board')} title="Recovery Board">
                <Kanban size={18} aria-hidden="true"/>
                <span className="sidebar-label">Recovery Board</span>
              </button>

              <button type="button" className={`sidebar-link ${activeTab === 'lab' ? 'active' : ''}`} onClick={() => handleNav('lab')} title="Match Lab">
                <FlaskConical size={18} aria-hidden="true"/>
                <span className="sidebar-label">Match Lab</span>
              </button>
            </nav>
          </div>

          <div>
            <div className="sidebar-section-label">Quick Actions</div>
            <div className="sidebar-nav-list">
              <button type="button" className="sidebar-link" onClick={() => {
            onOpenReport('lost');
            onCloseMobile();
        }} title="Report Lost Item">
                <Search size={17} aria-hidden="true"/>
                <span className="sidebar-label">Report Lost</span>
              </button>

              <button type="button" className="sidebar-link" onClick={() => {
            onOpenReport('found');
            onCloseMobile();
        }} title="Report Found Item">
                <Plus size={18} aria-hidden="true"/>
                <span className="sidebar-label">Report Found</span>
              </button>

              <button type="button" className="sidebar-link" onClick={() => {
            onExportJson();
            onCloseMobile();
        }} title="Export JSON backup">
                <Download size={17} aria-hidden="true"/>
                <span className="sidebar-label">Export Backup</span>
              </button>
            </div>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="storage-widget" title={`${itemCount} items stored (${formatBytes(storageBytes)})`}>
            <Database size={17} style={{ color: '#6EE7B7', flexShrink: 0 }} aria-hidden="true"/>
            <div className="storage-widget-copy">
              <strong>Local Storage</strong>
              <span>
                {itemCount} items &middot; {formatBytes(storageBytes)}
              </span>
              <div className="storage-bar">
                <span style={{ width: `${storagePct}%` }}/>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>);
}
