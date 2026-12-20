import { RotateCcw, Search, X } from 'lucide-react';
import { COLOR_OPTIONS, ITEM_CATEGORIES } from '../data/knowledgeBase';
export function FilterBar({ query, onQueryChange, statusFilter, onStatusChange, categoryFilter, onCategoryChange, colorFilter, onColorChange, sortBy, onSortChange, resultCount, totalCount, onResetFilters, hasActiveFilters, }) {
    return (<div className="filter-bar" role="search" aria-label="Search and filter lost and found items">
      <div className="filter-top-row">
        <div className="search-wrap">
          <Search size={17} className="search-icon" aria-hidden="true"/>
          <input type="search" className="search-input" value={query} onChange={(e) => onQueryChange(e.target.value)} placeholder='Try "airpods", "apple earbuds", "wallet", or "cafeteria"...' aria-label="Search items with smart synonym matching"/>
          {query && (<button type="button" className="search-clear" onClick={() => onQueryChange('')} aria-label="Clear search">
              <X size={14}/>
            </button>)}
        </div>

        <select className="filter-select" value={categoryFilter} onChange={(e) => onCategoryChange(e.target.value)} aria-label="Filter by category">
          <option value="all">All categories</option>
          {ITEM_CATEGORIES.map((cat) => (<option key={cat} value={cat}>
              {cat}
            </option>))}
        </select>

        <select className="filter-select" value={colorFilter} onChange={(e) => onColorChange(e.target.value)} aria-label="Filter by color">
          <option value="all">All colors</option>
          {COLOR_OPTIONS.map((c) => (<option key={c} value={c}>
              {c}
            </option>))}
        </select>

        <select className="filter-select" value={sortBy} onChange={(e) => onSortChange(e.target.value)} aria-label="Sort items">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="highest-match">Highest match %</option>
        </select>
      </div>

      <div className="filter-bottom-row">
        <div className="status-pills" role="group" aria-label="Filter by item status">
          {['all', 'lost', 'found', 'recovered'].map((status) => (<button key={status} type="button" className={`pill-btn ${statusFilter === status ? `active ${status}` : ''}`} onClick={() => onStatusChange(status)}>
              {status === 'all'
                ? 'All items'
                : status === 'lost'
                    ? 'Lost'
                    : status === 'found'
                        ? 'Found'
                        : 'Recovered'}
            </button>))}
        </div>

        <div className="results-meta">
          <span>
            Showing <strong className="mono">{resultCount}</strong> of{' '}
            <strong className="mono">{totalCount}</strong>
          </span>
          {hasActiveFilters && (<button type="button" className="btn btn-ghost btn-sm" onClick={onResetFilters}>
              <RotateCcw size={13} aria-hidden="true"/>
              Reset
            </button>)}
        </div>
      </div>
    </div>);
}
