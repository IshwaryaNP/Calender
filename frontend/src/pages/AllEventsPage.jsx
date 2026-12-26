import { CATEGORY_COLOR_MAP } from '../utils/categories';
import { formatDateHeader, formatTimeDisplay } from '../utils/dateUtils';
import { EmptyState, ErrorState, LoadingState } from '../components/StateFeedback';

export function AllEventsPage({
  events,
  loading,
  error,
  selectedCategory,
  onRetry,
  onSelectEvent,
}) {
  return (
    <div className="page-card">
      <div>
        <h1 className="page-title">
          All Events{selectedCategory ? ` · ${selectedCategory}` : ''}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          {events.length} event{events.length === 1 ? '' : 's'} total
        </p>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : loading ? (
        <LoadingState />
      ) : events.length === 0 ? (
        <EmptyState message="No events saved yet. Click Add Event to create one." />
      ) : (
        <div className="event-list-rows">
          {events.map((ev) => (
            <button
              key={ev.id}
              type="button"
              className="event-row"
              onClick={() => onSelectEvent(ev)}
            >
              <div className="event-row-left">
                <span
                  className="category-dot"
                  style={{
                    backgroundColor:
                      CATEGORY_COLOR_MAP[ev.category] || '#64748B',
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div className="mini-event-title">{ev.title}</div>
                  <div className="mini-event-time">
                    {formatDateHeader(ev.date)} ·{' '}
                    {formatTimeDisplay(ev.start_time)} –{' '}
                    {formatTimeDisplay(ev.end_time)}
                  </div>
                </div>
              </div>
              <span
                className="event-badge"
                style={{
                  backgroundColor:
                    CATEGORY_COLOR_MAP[ev.category] || '#64748B',
                }}
              >
                {ev.category}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
