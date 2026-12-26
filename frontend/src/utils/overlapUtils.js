import { timeToMinutes } from './dateUtils';

/**
 * Computes side-by-side column positioning for overlapping events in a single day.
 * Returns array of { event, top, height, column, totalColumns }
 * where top and height are in pixels (hourHeight px per hour).
 */
export function layoutDayEvents(events, hourHeight = 60) {
  if (!events || events.length === 0) return [];

  const items = events
    .map((event) => ({
      event,
      start: timeToMinutes(event.start_time),
      end: timeToMinutes(event.end_time),
    }))
    .sort((a, b) => a.start - b.start || b.end - a.end);

  // Build clusters of overlapping events
  const clusters = [];
  let currentCluster = [];
  let clusterEnd = -1;

  for (const item of items) {
    if (currentCluster.length === 0 || item.start < clusterEnd) {
      currentCluster.push(item);
      clusterEnd = Math.max(clusterEnd, item.end);
    } else {
      clusters.push(currentCluster);
      currentCluster = [item];
      clusterEnd = item.end;
    }
  }
  if (currentCluster.length > 0) {
    clusters.push(currentCluster);
  }

  const laidOut = [];

  for (const cluster of clusters) {
    const columns = []; // tracks end time of last event in each column
    const placed = [];

    for (const item of cluster) {
      let colIndex = columns.findIndex((endTime) => endTime <= item.start);
      if (colIndex === -1) {
        colIndex = columns.length;
        columns.push(item.end);
      } else {
        columns[colIndex] = item.end;
      }
      placed.push({ ...item, column: colIndex });
    }

    const totalColumns = columns.length;
    for (const p of placed) {
      const top = (p.start / 60) * hourHeight;
      const height = Math.max(((p.end - p.start) / 60) * hourHeight, 24);
      laidOut.push({
        event: p.event,
        top,
        height,
        column: p.column,
        totalColumns,
      });
    }
  }

  return laidOut;
}
