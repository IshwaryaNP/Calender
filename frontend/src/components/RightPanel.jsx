import { X } from 'lucide-react';
import { CATEGORY_COLOR_MAP } from '../utils/categories';
import { formatShortDate, formatTimeDisplay } from '../utils/dateUtils';

export function RightPanel({
  isOpen,
  onClose,
  todayEvents,
  upcomingEvents,
  onSelectEvent,
}) {
  return (
    <aside className={`app-right-panel ${isOpen ? 'open' : ''}`}>
      <div
        className="tablet-only-btn"
        style={{ justifyContent: 'flex-end', marginBottom: -12 }}
      >
        <button
          type="button"
          className="icon-btn"
          onClick={onClose}
          aria-label="Close schedule panel"
        >
          <X size={18} />
        </button>
      </div>

      <section>
        <div className="panel-section-header">
          <h2 className="panel-section-title">Today's Schedule</h2>
          <span className="panel-count">{todayEvents.length}</span>
        </div>
        {todayEvents.length === 0 ? (
          <p className="panel-empty">No events scheduled for today.</p>
        ) : (
          <div className="mini-event-list">
            {todayEvents.map((ev) => (
              <button
                key={ev.id}
                type="button"
                className="mini-event-card"
                style={{
                  borderLeftColor:
                    CATEGORY_COLOR_MAP[ev.category] || '#64748B',
                }}
                onClick={() => {
                  onSelectEvent(ev);
                  onClose();
                }}
              >
                <span className="mini-event-title">{ev.title}</span>
                <span className="mini-event-time">
                  {formatTimeDisplay(ev.start_time)} –{' '}
                  {formatTimeDisplay(ev.end_time)}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="panel-section-header">
          <h2 className="panel-section-title">Upcoming</h2>
          <span className="panel-count">{upcomingEvents.length}</span>
        </div>
        {upcomingEvents.length === 0 ? (
          <p className="panel-empty">No upcoming events.</p>
        ) : (
          <div className="mini-event-list">
            {upcomingEvents.map((ev) => (
              <button
                key={ev.id}
                type="button"
                className="mini-event-card"
                style={{
                  borderLeftColor:
                    CATEGORY_COLOR_MAP[ev.category] || '#64748B',
                }}
                onClick={() => {
                  onSelectEvent(ev);
                  onClose();
                }}
              >
                <span className="mini-event-title">{ev.title}</span>
                <span className="mini-event-time">
                  {formatShortDate(ev.date)} ·{' '}
                  {formatTimeDisplay(ev.start_time)}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </aside>
  );
}
