import { CATEGORY_COLOR_MAP } from '../utils/categories';
import { formatShortDate, formatTimeDisplay } from '../utils/dateUtils';

export function SearchResults({ loading, results, query, onSelect }) {
  if (!query.trim()) return null;

  return (
    <div className="search-dropdown" role="listbox" aria-label="Search results">
      {loading && <div className="search-empty">Searching…</div>}
      {!loading && results.length === 0 && (
        <div className="search-empty">No events match "{query.trim()}"</div>
      )}
      {!loading &&
        results.map((ev) => (
          <button
            key={ev.id}
            type="button"
            className="search-result-item"
            role="option"
            onClick={() => onSelect(ev)}
          >
            <span
              className="category-dot"
              style={{
                backgroundColor: CATEGORY_COLOR_MAP[ev.category] || '#64748B',
              }}
            />
            <div style={{ minWidth: 0 }}>
              <div className="mini-event-title">{ev.title}</div>
              <div className="search-result-meta">
                {formatShortDate(ev.date)} · {formatTimeDisplay(ev.start_time)}
              </div>
            </div>
          </button>
        ))}
    </div>
  );
}
