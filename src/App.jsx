import { LayoutGrid, List, PackageSearch, Plus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FilterBar } from './components/FilterBar';
import { ItemCard } from './components/ItemCard';
import { ItemDetailModal } from './components/ItemDetailModal';
import { ItemsTable } from './components/ItemsTable';
import { MagicBentoOverview } from './components/MagicBentoOverview';
import { MagicTopNav } from './components/MagicTopNav';
import { MatchRadar } from './components/MatchRadar';
import { RecoverModal } from './components/RecoverModal';
import { RecoveryBoard } from './components/RecoveryBoard';
import { ReportModal } from './components/ReportModal';
import { ToastContainer } from './components/Toast';
import { createSeedItems } from './data/seedData';
import { findAllMatches, matchesSearchQuery } from './engine/matcher';
import { generateId, getTodayIso } from './utils/format';
import {
  exportItemsJson,
  getStorageUsageBytes,
  loadItems,
  loadTheme,
  parseImportedJson,
  saveItems,
  saveTheme,
} from './utils/storage';

export default function App() {
  const [items, setItems] = useState(() => loadItems(createSeedItems()));
  const [theme, setTheme] = useState(() => loadTheme());
  const [activeTab, setActiveTab] = useState('overview');
  const [browseMode, setBrowseMode] = useState('cards');

  // Filter & sort state
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [colorFilter, setColorFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [minMatchScore, setMinMatchScore] = useState(35);

  // Modal state
  const [reportOpen, setReportOpen] = useState(false);
  const [reportInitialType, setReportInitialType] = useState('lost');
  const [editingItem, setEditingItem] = useState(undefined);
  const [detailItemId, setDetailItemId] = useState(null);
  const [recoverTargets, setRecoverTargets] = useState([]);

  // Toasts
  const [toasts, setToasts] = useState([]);

  const pushToast = useCallback((text, opts) => {
    const id = generateId();
    setToasts((prev) => [...prev.slice(-3), { id, text, ...opts }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync theme to document root (monochrome white glow locked in tokens.css)
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  // Persist items to localStorage
  useEffect(() => {
    const res = saveItems(items);
    if (!res.ok && res.error) {
      pushToast(res.error, { variant: 'error' });
    }
  }, [items, pushToast]);

  const storageBytes = useMemo(() => getStorageUsageBytes(), [items]);

  // Compute all matches across open lost & found items
  const allMatches = useMemo(() => findAllMatches(items, minMatchScore), [items, minMatchScore]);

  // Highest match score per item ID for card badges, sorting, charts & Kanban
  const topScoreByItem = useMemo(() => {
    const map = new Map();
    for (const m of findAllMatches(items, 35)) {
      const prevLost = map.get(m.lostItem.id) ?? 0;
      if (m.score > prevLost) map.set(m.lostItem.id, m.score);

      const prevFound = map.get(m.foundItem.id) ?? 0;
      if (m.score > prevFound) map.set(m.foundItem.id, m.score);
    }
    return map;
  }, [items]);

  // Summary counts
  const counts = useMemo(() => {
    let lost = 0;
    let found = 0;
    let recovered = 0;
    for (const it of items) {
      if (it.status === 'recovered') recovered++;
      else if (it.type === 'lost') lost++;
      else found++;
    }
    return { lost, found, recovered };
  }, [items]);

  const detailItem = useMemo(
    () => (detailItemId ? items.find((i) => i.id === detailItemId) ?? null : null),
    [detailItemId, items],
  );

  // Filtered and sorted items for Browse view
  const filteredItems = useMemo(() => {
    const list = items.filter((item) => {
      if (statusFilter === 'recovered' && item.status !== 'recovered') return false;
      if (statusFilter === 'lost' && (item.status === 'recovered' || item.type !== 'lost')) {
        return false;
      }
      if (statusFilter === 'found' && (item.status === 'recovered' || item.type !== 'found')) {
        return false;
      }
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (colorFilter !== 'all' && item.color !== colorFilter) return false;
      if (query.trim() && !matchesSearchQuery(item, query)) return false;
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'oldest') {
        return a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt);
      }
      if (sortBy === 'highest-match') {
        const sa = topScoreByItem.get(a.id) ?? -1;
        const sb = topScoreByItem.get(b.id) ?? -1;
        if (sb !== sa) return sb - sa;
      }
      return b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);
    });
  }, [items, statusFilter, categoryFilter, colorFilter, query, sortBy, topScoreByItem]);

  const hasActiveFilters =
    Boolean(query.trim()) ||
    statusFilter !== 'all' ||
    categoryFilter !== 'all' ||
    colorFilter !== 'all';

  const resetFilters = () => {
    setQuery('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setColorFilter('all');
    setSortBy('newest');
  };

  // Handlers
  const openReport = (type = 'lost') => {
    setEditingItem(undefined);
    setReportInitialType(type);
    setReportOpen(true);
  };

  const handleSaveItem = (saved, isEdit) => {
    if (isEdit) {
      setItems((prev) => prev.map((it) => (it.id === saved.id ? saved : it)));
      pushToast(`Updated "${saved.title}".`);
    } else {
      setItems((prev) => [saved, ...prev]);
      const matchCheck = findAllMatches([saved, ...items], 45).find(
        (m) => m.lostItem.id === saved.id || m.foundItem.id === saved.id,
      );
      if (matchCheck) {
        pushToast(`Reported! Spotted a ${matchCheck.score}% potential match.`, {
          actionLabel: 'View Matches',
          onAction: () => setActiveTab('matches'),
        });
      } else {
        pushToast(`Posted ${saved.type} report: "${saved.title}".`);
      }
    }
  };

  const handleEditItem = (item) => {
    setDetailItemId(null);
    setEditingItem(item);
    setReportInitialType(item.type);
    setReportOpen(true);
  };

  const handleDeleteItem = (target) => {
    setDetailItemId(null);
    setItems((prev) => prev.filter((it) => it.id !== target.id));
    pushToast(`Deleted "${target.title}".`, {
      actionLabel: 'Undo',
      onAction: () => setItems((prev) => [target, ...prev]),
    });
  };

  const handleConfirmRecover = (itemIds, note) => {
    const today = getTodayIso();
    const idSet = new Set(itemIds);
    setItems((prev) =>
      prev.map((it) => {
        if (!idSet.has(it.id)) return it;
        const counterpartId = itemIds.length === 2 ? itemIds.find((id) => id !== it.id) : undefined;
        return {
          ...it,
          status: 'recovered',
          recoveredAt: today,
          recoveryNote: note || undefined,
          matchedItemId: counterpartId ?? it.matchedItemId,
        };
      }),
    );
    setRecoverTargets([]);
    setDetailItemId(null);
    pushToast(
      itemIds.length === 2
        ? 'Reunion confirmed! Both items marked as recovered.'
        : 'Item marked as recovered.',
    );
  };

  const handleReopenItem = (target) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === target.id
          ? {
              ...it,
              status: 'open',
              recoveredAt: undefined,
              recoveryNote: undefined,
              matchedItemId: undefined,
            }
          : it,
      ),
    );
    pushToast(`Reopened "${target.title}".`);
  };

  const handleMarkPairRecovered = (match) => {
    setRecoverTargets([match.lostItem, match.foundItem]);
  };

  const handleExportJson = () => {
    const json = exportItemsJson(items);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reclaim-lost-found-backup-${getTodayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Exported JSON backup.');
  };

  const handleImportJson = (raw) => {
    const parsed = parseImportedJson(raw);
    if (!parsed.ok || !parsed.data) {
      pushToast(parsed.error || 'Import failed.', { variant: 'error' });
      return;
    }
    setItems(parsed.data);
    pushToast(`Imported ${parsed.data.length} items from backup.`);
  };

  const handleResetDemo = () => {
    setItems(createSeedItems());
    resetFilters();
    setActiveTab('overview');
    pushToast('Demo dataset restored.');
  };

  const handleClearAll = () => {
    const snapshot = items;
    setItems([]);
    pushToast('Cleared all items from local storage.', {
      actionLabel: 'Undo',
      onAction: () => setItems(snapshot),
    });
  };

  return (
    <div className="mb-shell">
      <MagicTopNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        matchCount={allMatches.length}
        itemCount={items.length}
        storageBytes={storageBytes}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onResetDemo={handleResetDemo}
        onClearAll={handleClearAll}
      />

      <main className="mb-main">
        {activeTab === 'overview' && (
          <MagicBentoOverview
            items={items}
            matches={allMatches}
            topScoreByItem={topScoreByItem}
            lostCount={counts.lost}
            foundCount={counts.found}
            recoveredCount={counts.recovered}
            storageBytes={storageBytes}
            onReportType={openReport}
            onDrillStatus={(status) => {
              setStatusFilter(status);
              setActiveTab('browse');
            }}
            onOpenMatches={() => setActiveTab('matches')}
            onOpenBoard={() => setActiveTab('board')}
            onViewItem={(it) => setDetailItemId(it.id)}
            onConfirmPair={handleMarkPairRecovered}
          />
        )}

        {activeTab === 'browse' && (
          <section aria-label="Browse lost and found items">
            <div className="section-header">
              <div>
                <h2>Browse Items</h2>
                <p>
                  Search with smart synonym matching, filter by status, category, or color,
                  and toggle between Cards and Table views.
                </p>
              </div>

              <div className="view-switcher" role="group" aria-label="Browse view mode">
                <button
                  type="button"
                  className={`view-switch-btn ${browseMode === 'cards' ? 'active' : ''}`}
                  onClick={() => setBrowseMode('cards')}
                >
                  <LayoutGrid size={14} aria-hidden="true" />
                  Cards
                </button>
                <button
                  type="button"
                  className={`view-switch-btn ${browseMode === 'table' ? 'active' : ''}`}
                  onClick={() => setBrowseMode('table')}
                >
                  <List size={14} aria-hidden="true" />
                  Table
                </button>
              </div>
            </div>

            <FilterBar
              query={query}
              onQueryChange={setQuery}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
              categoryFilter={categoryFilter}
              onCategoryChange={setCategoryFilter}
              colorFilter={colorFilter}
              onColorChange={setColorFilter}
              sortBy={sortBy}
              onSortChange={setSortBy}
              resultCount={filteredItems.length}
              totalCount={items.length}
              onResetFilters={resetFilters}
              hasActiveFilters={hasActiveFilters}
            />

            {filteredItems.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <PackageSearch size={24} />
                </div>
                <h3>No matching items found</h3>
                <p>
                  {items.length === 0
                    ? 'Your lost & found board is empty. Report an item or restore the sample dataset to explore smart matching.'
                    : 'Try adjusting your search keywords or clearing the active filters.'}
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  {hasActiveFilters && (
                    <button type="button" className="btn" onClick={resetFilters}>
                      Clear Filters
                    </button>
                  )}
                  {items.length === 0 && (
                    <button type="button" className="btn" onClick={handleResetDemo}>
                      Restore Demo Data
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => openReport('lost')}
                  >
                    <Plus size={15} />
                    Report Item
                  </button>
                </div>
              </div>
            ) : browseMode === 'table' ? (
              <ItemsTable
                items={filteredItems}
                topScoreByItem={topScoreByItem}
                onView={(it) => setDetailItemId(it.id)}
                onRecover={(it) => setRecoverTargets([it])}
                onReopen={handleReopenItem}
              />
            ) : (
              <div className="items-grid">
                {filteredItems.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    topMatchScore={topScoreByItem.get(item.id)}
                    onView={(it) => setDetailItemId(it.id)}
                    onRecover={(it) => setRecoverTargets([it])}
                    onReopen={handleReopenItem}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'matches' && (
          <MatchRadar
            matches={allMatches}
            minScore={minMatchScore}
            onMinScoreChange={setMinMatchScore}
            onViewItem={(it) => setDetailItemId(it.id)}
            onMarkPairRecovered={handleMarkPairRecovered}
          />
        )}

        {activeTab === 'board' && (
          <RecoveryBoard
            items={items}
            topScoreByItem={topScoreByItem}
            onView={(it) => setDetailItemId(it.id)}
            onRecover={(it) => setRecoverTargets([it])}
            onReopen={handleReopenItem}
          />
        )}
      </main>

      <footer className="mb-footer">
        <div className="mb-footer-inner" style={{ justifyContent: 'center' }}>
          <div className="footer-links">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setActiveTab('matches')}
            >
              Matches
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setActiveTab('board')}
            >
              Board
            </button>
          </div>
        </div>
      </footer>

      <ReportModal
        isOpen={reportOpen}
        initialType={reportInitialType}
        editingItem={editingItem}
        existingItems={items}
        onClose={() => setReportOpen(false)}
        onSave={handleSaveItem}
        onViewMatchCandidate={(candidate) => {
          setReportOpen(false);
          setDetailItemId(candidate.id);
        }}
      />

      <ItemDetailModal
        item={detailItem}
        allItems={items}
        onClose={() => setDetailItemId(null)}
        onEdit={handleEditItem}
        onDelete={handleDeleteItem}
        onRecover={(it) => setRecoverTargets([it])}
        onReopen={handleReopenItem}
        onSelectItem={(it) => setDetailItemId(it.id)}
      />

      <RecoverModal
        items={recoverTargets}
        onClose={() => setRecoverTargets([])}
        onConfirm={handleConfirmRecover}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
