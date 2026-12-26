import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format, navigateDate } from '../utils/dateUtils';
import { MonthView } from '../components/MonthView';
import { WeekView } from '../components/WeekView';
import { DayView } from '../components/DayView';
import { ErrorState, LoadingState } from '../components/StateFeedback';

export function CalendarPage({
  view,
  onChangeView,
  anchorDate,
  onChangeAnchorDate,
  events,
  loading,
  error,
  onRetry,
  onSelectSlot,
  onSelectEvent,
}) {
  const titleLabel =
    view === 'month'
      ? format(anchorDate, 'MMMM yyyy')
      : view === 'week'
      ? `Week of ${format(anchorDate, 'MMM d, yyyy')}`
      : format(anchorDate, 'EEEE, MMM d, yyyy');

  return (
    <>
      <div className="calendar-toolbar">
        <div className="toolbar-left">
          <h1 className="calendar-title">{titleLabel}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              className="icon-btn"
              aria-label="Previous"
              onClick={() => onChangeAnchorDate(navigateDate(view, anchorDate, -1))}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onChangeAnchorDate(new Date())}
            >
              Today
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Next"
              onClick={() => onChangeAnchorDate(navigateDate(view, anchorDate, 1))}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="view-switcher" role="group" aria-label="Calendar view">
          {['month', 'week', 'day'].map((v) => (
            <button
              key={v}
              type="button"
              className={`view-btn ${view === v ? 'active' : ''}`}
              onClick={() => onChangeView(v)}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="page-card">
          <ErrorState message={error} onRetry={onRetry} />
        </div>
      ) : loading ? (
        <div className="page-card">
          <LoadingState />
        </div>
      ) : view === 'month' ? (
        <MonthView
          anchorDate={anchorDate}
          events={events}
          onSelectSlot={onSelectSlot}
          onSelectEvent={onSelectEvent}
          onOpenDayView={(date) => {
            onChangeAnchorDate(date);
            onChangeView('day');
          }}
        />
      ) : view === 'week' ? (
        <WeekView
          anchorDate={anchorDate}
          events={events}
          onSelectSlot={onSelectSlot}
          onSelectEvent={onSelectEvent}
        />
      ) : (
        <DayView
          anchorDate={anchorDate}
          events={events}
          onSelectSlot={onSelectSlot}
          onSelectEvent={onSelectEvent}
        />
      )}
    </>
  );
}
