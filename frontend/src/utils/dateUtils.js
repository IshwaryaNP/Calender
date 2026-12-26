import {
  format,
  parse,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addWeeks,
  addMonths,
  subDays,
  subWeeks,
  subMonths,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
} from 'date-fns';

// All dates are strictly local wall-clock strings (YYYY-MM-DD).
// Never use toISOString() or new Date("YYYY-MM-DD").

export function toDateStr(date) {
  return format(date, 'yyyy-MM-dd');
}

export function fromDateStr(dateStr) {
  return parse(dateStr, 'yyyy-MM-dd', new Date());
}

export function toTimeStr(date) {
  return format(date, 'HH:mm');
}

export function getTodayStr() {
  return toDateStr(new Date());
}

export function getNowTimeStr() {
  return toTimeStr(new Date());
}

export function timeToMinutes(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes) {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, totalMinutes));
  const h = String(Math.floor(clamped / 60)).padStart(2, '0');
  const m = String(clamped % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function formatTimeDisplay(timeStr) {
  const parsed = parse(timeStr, 'HH:mm', new Date());
  return format(parsed, 'h:mm a');
}

export function formatHourLabel(hour) {
  if (hour === 0) return '12 AM';
  if (hour === 12) return '12 PM';
  return hour < 12 ? `${hour} AM` : `${hour - 12} PM`;
}

export function formatDateHeader(dateStr) {
  return format(fromDateStr(dateStr), 'EEE, MMM d, yyyy');
}

export function formatShortDate(dateStr) {
  return format(fromDateStr(dateStr), 'MMM d');
}

export function getMonthGridDays(anchorDate) {
  const start = startOfWeek(startOfMonth(anchorDate), { weekStartsOn: 0 });
  const end = endOfWeek(endOfMonth(anchorDate), { weekStartsOn: 0 });
  return eachDayOfInterval({ start, end });
}

export function getWeekDays(anchorDate) {
  const start = startOfWeek(anchorDate, { weekStartsOn: 0 });
  return eachDayOfInterval({ start, end: addDays(start, 6) });
}

export function getVisibleRange(view, anchorDate) {
  if (view === 'month') {
    const days = getMonthGridDays(anchorDate);
    return { start: toDateStr(days[0]), end: toDateStr(days[days.length - 1]) };
  }
  if (view === 'week') {
    const days = getWeekDays(anchorDate);
    return { start: toDateStr(days[0]), end: toDateStr(days[days.length - 1]) };
  }
  const dayStr = toDateStr(anchorDate);
  return { start: dayStr, end: dayStr };
}

export function navigateDate(view, anchorDate, direction) {
  const step = direction >= 0 ? 1 : -1;
  if (view === 'month') {
    return step > 0 ? addMonths(anchorDate, 1) : subMonths(anchorDate, 1);
  }
  if (view === 'week') {
    return step > 0 ? addWeeks(anchorDate, 1) : subWeeks(anchorDate, 1);
  }
  return step > 0 ? addDays(anchorDate, 1) : subDays(anchorDate, 1);
}

export function getEventLocalDateTime(dateStr, timeStr) {
  return parse(`${dateStr} ${timeStr}`, 'yyyy-MM-dd HH:mm', new Date());
}

export { format, addDays, isSameMonth, isSameDay };
