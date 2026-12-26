import { useEffect, useRef } from 'react';
import { CATEGORY_COLOR_MAP } from '../utils/categories';
import {
  format,
  formatHourLabel,
  formatTimeDisplay,
  getWeekDays,
  isSameDay,
  toDateStr,
} from '../utils/dateUtils';
import { layoutDayEvents } from '../utils/overlapUtils';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const HOUR_HEIGHT = 60;

export function WeekView({ anchorDate, events, onSelectSlot, onSelectEvent }) {
  const scrollRef = useRef(null);
  const days = getWeekDays(anchorDate);
  const today = new Date();
  const nowMinutes = today.getHours() * 60 + today.getMinutes();

  useEffect(() => {
    if (!scrollRef.current) return;
    const isCurrentWeek = days.some((d) => isSameDay(d, today));
    const targetHour = isCurrentWeek
      ? Math.max(0, today.getHours() - 1)
      : 8;
    scrollRef.current.scrollTop = targetHour * HOUR_HEIGHT;
  }, [anchorDate]);

  const eventsByDate = {};
  for (const ev of events) {
    if (!eventsByDate[ev.date]) eventsByDate[ev.date] = [];
    eventsByDate[ev.date].push(ev);
  }

  return (
    <div className="timegrid-card">
      <div className="timegrid-scroll-x">
        <div className="timegrid-inner week">
          <div className="timegrid-header week">
            <div />
            {days.map((day) => {
              const isToday = isSameDay(day, today);
              return (
                <div
                  key={toDateStr(day)}
                  className={`timegrid-day-head ${isToday ? 'today' : ''}`}
                >
                  <div className="timegrid-day-name">{format(day, 'EEE')}</div>
                  <div className="timegrid-day-num">{format(day, 'd')}</div>
                </div>
              );
            })}
          </div>

          <div className="timegrid-body-scroll" ref={scrollRef}>
            <div className="timegrid-body week">
              <div className="time-gutter">
                {HOURS.map((h) => (
                  <div key={h} className="time-gutter-label">
                    {h === 0 ? '' : formatHourLabel(h)}
                  </div>
                ))}
              </div>

              {days.map((day) => {
                const dateStr = toDateStr(day);
                const isToday = isSameDay(day, today);
                const laidOut = layoutDayEvents(
                  eventsByDate[dateStr] || [],
                  HOUR_HEIGHT
                );

                return (
                  <div key={dateStr} className="day-column">
                    {HOURS.map((h) => (
                      <div
                        key={h}
                        className="hour-slot"
                        onClick={() =>
                          onSelectSlot(
                            dateStr,
                            `${String(h).padStart(2, '0')}:00`
                          )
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
                            left: `calc(${leftPct}% + 2px)`,
                            width: `calc(${widthPct}% - 4px)`,
                            backgroundColor:
                              CATEGORY_COLOR_MAP[event.category] || '#64748B',
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectEvent(event);
                          }}
                          title={`${event.title} (${event.start_time}–${event.end_time})`}
                        >
                          <div className="grid-event-title">{event.title}</div>
                          {height >= 36 && (
                            <div className="grid-event-time">
                              {formatTimeDisplay(event.start_time)}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
