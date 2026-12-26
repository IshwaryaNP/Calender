import { useCallback, useEffect, useState } from 'react';
import {
  createEvent as apiCreateEvent,
  deleteEvent as apiDeleteEvent,
  extractErrorMessage,
  fetchEvents,
  fetchUpcomingEvents,
  updateEvent as apiUpdateEvent,
} from '../services/api';
import { getNowTimeStr, getTodayStr, getVisibleRange } from '../utils/dateUtils';

export function useEvents({ view, anchorDate, selectedCategory }) {
  const [events, setEvents] = useState([]);
  const [todayEvents, setTodayEvents] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  const refresh = useCallback(() => {
    setVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadAll() {
      setLoading(true);
      setError(null);
      try {
        const range = getVisibleRange(view, anchorDate);
        const todayStr = getTodayStr();
        const nowTimeStr = getNowTimeStr();
        const cat = selectedCategory || undefined;

        const [visibleData, todayData, upcomingData, allData] = await Promise.all([
          fetchEvents({ start: range.start, end: range.end, category: cat }),
          fetchEvents({ start: todayStr, end: todayStr, category: cat }),
          fetchUpcomingEvents({
            from_date: todayStr,
            from_time: nowTimeStr,
            limit: 5,
            category: cat,
          }),
          fetchEvents({ category: cat }),
        ]);

        if (!cancelled) {
          setEvents(visibleData);
          setTodayEvents(todayData);
          setUpcomingEvents(upcomingData);
          setAllEvents(allData);
        }
      } catch (err) {
        if (!cancelled) {
          setError(extractErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAll();
    return () => {
      cancelled = true;
    };
  }, [view, anchorDate, selectedCategory, version]);

  const createEvent = useCallback(
    async (payload) => {
      const created = await apiCreateEvent(payload);
      refresh();
      return created;
    },
    [refresh]
  );

  const updateEvent = useCallback(
    async (id, payload) => {
      const updated = await apiUpdateEvent(id, payload);
      refresh();
      return updated;
    },
    [refresh]
  );

  const deleteEvent = useCallback(
    async (id) => {
      await apiDeleteEvent(id);
      refresh();
    },
    [refresh]
  );

  return {
    events,
    todayEvents,
    upcomingEvents,
    allEvents,
    loading,
    error,
    refresh,
    createEvent,
    updateEvent,
    deleteEvent,
  };
}
