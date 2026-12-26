import { useEffect, useRef } from 'react';
import { CATEGORY_COLOR_MAP } from '../utils/categories';
import {
  format,
  formatHourLabel,
  formatTimeDisplay,
  isSameDay,
  toDateStr,
} from '../utils/dateUtils';
import { layoutDayEvents } from '../utils/overlapUtils';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const HOUR_HEIGHT = 60;

export function DayView({ anchorDate, events, onSelectSlot, onSelectEvent }) {
  const scrollRef = useRef(null);
  const dateStr = toDateStr(anchorDate);
  const today = new Date();
  const isToday = isSameDay(anchorDate, today);
  const nowMinutes = today.getHours() * 60 + today.getMinutes();

  useEffect(() => {
    if (!scrollRef.current) return;
    const targetHour = isToday ? Math.max(0, today.getHours() - 1) : 8;
    scrollRef.current.scrollTop = targetHour * HOUR_HEIGHT;
  }, [anchorDate, isToday]);

  const dayEvents = events.filter((ev) => ev.date === dateStr);
  const laidOut = layoutDayEvents(dayEvents, HOUR_HEIGHT);

  return (
    <div className="timegrid-card">
      <div className="timegrid-inner day">
        <div className="timegrid-header day">
          <div />
          <div className={`timegrid-day-head ${isToday ? 'today' : ''}`}>
            <div className="timegrid-day-name">{format(anchorDate, 'EEEE')}</div>
            <div className="timegrid-day-num">
              {format(anchorDate, 'MMMM d, yyyy')}
            </div>
          </div>
        </div>

        <div className="timegrid-body-scroll" ref={scrollRef}>
          <div className="timegrid-body day">
            <div className="time-gutter">
              {HOURS.map((h) => (
                <div key={h} className="time-gutter-label">
                  {h === 0 ? '' : formatHourLabel(h)}
                </div>
              ))}
            </div>

            <div className="day-column">
              {HOURS.map((h) => (
                <div
                  key={h}
                  className="hour-slot"
                  onClick={() =>
                    onSelectSlot(dateStr, `${String(h).padStart(2, '0')}:00`)
                  }
                />
              ))}

              {isToday && (
                <div
                  className="now-line"
                  style={{ top: (nowMinutes / 60) * HOUR_HEIGHT }}
                />
              )}

              {laidOut.map(({ event, top, height, column, totalColumns }) => {
                const widthPct = 100 / totalColumns;
                const leftPct = column * widthPct;
                return (
                  <button
                    key={event.id}
                    type="button"
                    className="grid-event"
                    style={{
                      top,
                      height,
                      left: `calc(${leftPct}% + 3px)`,
                      width: `calc(${widthPct}% - 6px)`,
                      backgroundColor:
                        CATEGORY_COLOR_MAP[event.category] || '#64748B',
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectEvent(event);
                    }}
                  >
                    <div className="grid-event-title">{event.title}</div>
                    <div className="grid-event-time">
                      {formatTimeDisplay(event.start_time)} –{' '}
                      {formatTimeDisplay(event.end_time)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
