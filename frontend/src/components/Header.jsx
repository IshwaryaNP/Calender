import { useEffect, useRef, useState } from 'react';
import { Menu, Moon, PanelRightOpen, Search, Sun, X } from 'lucide-react';
import { formatDateHeader, getTodayStr } from '../utils/dateUtils';
import { useDebounce } from '../hooks/useDebounce';
import { searchEvents } from '../services/api';
import { SearchResults } from './SearchResults';

export function Header({
  theme,
  onToggleTheme,
  onOpenSidebar,
  onOpenRightPanel,
  onJumpToEvent,
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 250);
  const wrapperRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    if (!debouncedQuery.trim()) {
      setResults([]);
      setSearching(false);
      return;
    }

    async function runSearch() {
      setSearching(true);
      try {
        const data = await searchEvents(debouncedQuery.trim());
        if (!cancelled) setResults(data);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }

    runSearch();
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="app-header">
      <div className="header-left">
        <button
          type="button"
          className="icon-btn mobile-only-btn"
          onClick={onOpenSidebar}
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>
        <span className="header-date">{formatDateHeader(getTodayStr())}</span>
      </div>

      <div className="header-right">
        <div className="search-wrapper" ref={wrapperRef}>
          <div className="search-input-box">
            <Search size={14} style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="search-input"
              placeholder="Search events…"
              aria-label="Search events by title"
              value={query}
              onFocus={() => setDropdownOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setDropdownOpen(true);
              }}
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery('');
                  setResults([]);
                }}
              >
                <X size={13} style={{ color: 'var(--text-muted)' }} />
              </button>
            )}
          </div>

          {dropdownOpen && query.trim() && (
            <SearchResults
              loading={searching}
              results={results}
              query={query}
              onSelect={(ev) => {
                setDropdownOpen(false);
                setQuery('');
                onJumpToEvent(ev);
              }}
            />
          )}
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
        </button>

        <button
          type="button"
          className="icon-btn tablet-only-btn"
          onClick={onOpenRightPanel}
          aria-label="Open schedule panel"
        >
          <PanelRightOpen size={18} />
        </button>

        <div className="avatar-static" title="Local Workspace" aria-hidden="true">
          CW
        </div>
      </div>
    </header>
  );
}
