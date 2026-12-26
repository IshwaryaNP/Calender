import { CATEGORY_COLOR_MAP } from '../utils/categories';
import {
  format,
  fromDateStr,
  getMonthGridDays,
  isSameDay,
  isSameMonth,
  toDateStr,
} from '../utils/dateUtils';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function MonthView({
  anchorDate,
  events,
  onSelectSlot,
  onSelectEvent,
  onOpenDayView,
}) {
  const days = getMonthGridDays(anchorDate);
  const today = new Date();

  const eventsByDate = {};
  for (const ev of events) {
    if (!eventsByDate[ev.date]) eventsByDate[ev.date] = [];
    eventsByDate[ev.date].push(ev);
  }

  return (
    <div className="month-card">
      <div className="month-weekdays">
        {WEEKDAYS.map((day) => (
          <div key={day} className="month-weekday">
            {day}
          </div>
        ))}
      </div>
      <div className="month-grid">
        {days.map((day) => {
          const dateStr = toDateStr(day);
          const dayEvents = eventsByDate[dateStr] || [];
          const visible = dayEvents.slice(0, 3);
          const extraCount = dayEvents.length - visible.length;
          const isToday = isSameDay(day, today);
          const inMonth = isSameMonth(day, anchorDate);

          return (
            <div
              key={dateStr}
              className={`month-cell ${!inMonth ? 'other-month' : ''} ${
                isToday ? 'today' : ''
              }`}
              onClick={() => onSelectSlot(dateStr, '09:00')}
              role="button"
              tabIndex={0}
              aria-label={`Create event on ${format(day, 'MMMM d, yyyy')}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectSlot(dateStr, '09:00');
                }
              }}
            >
              <span className="month-day-num">{format(day, 'd')}</span>

              {/* Desktop / Tablet Chips */}
              {visible.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  className="month-event-chip"
                  style={{
                    backgroundColor:
                      CATEGORY_COLOR_MAP[ev.category] || '#64748B',
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectEvent(ev);
                  }}
                  title={`${ev.title} (${ev.start_time}–${ev.end_time})`}
                >
                  {ev.title}
                </button>
              ))}
              {extraCount > 0 && (
                <button
                  type="button"
                  className="month-more-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenDayView(fromDateStr(dateStr));
                  }}
                >
                  +{extraCount} more
                </button>
              )}

              {/* Mobile Colored Dots */}
              {dayEvents.length > 0 && (
                <div className="month-dots" aria-hidden="true">
                  {dayEvents.slice(0, 5).map((ev) => (
                    <span
                      key={ev.id}
                      className="month-dot"
                      style={{
                        backgroundColor:
                          CATEGORY_COLOR_MAP[ev.category] || '#64748B',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
