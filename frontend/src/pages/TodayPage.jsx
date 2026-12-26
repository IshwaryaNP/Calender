import { CATEGORY_COLOR_MAP } from '../utils/categories';
import { formatDateHeader, formatTimeDisplay, getTodayStr } from '../utils/dateUtils';
import { EmptyState, ErrorState, LoadingState } from '../components/StateFeedback';

export function TodayPage({ events, loading, error, onRetry, onSelectEvent }) {
  return (
    <div className="page-card">
      <div>
        <h1 className="page-title">Today</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          {formatDateHeader(getTodayStr())}
        </p>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : loading ? (
        <LoadingState />
      ) : events.length === 0 ? (
        <EmptyState message="Nothing scheduled for today." />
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
