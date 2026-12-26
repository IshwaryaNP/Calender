import { useCallback, useEffect, useState } from 'react';
import { fetchEvents } from '../services/api';
import {
  addDays,
  getEventLocalDateTime,
  toDateStr,
} from '../utils/dateUtils';

const FIRED_STORAGE_KEY = 'chrono-fired-reminders';

function getFiredSet() {
  try {
    const raw = localStorage.getItem(FIRED_STORAGE_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw));
  } catch {
    return new Set();
  }
}

function saveFiredSet(set) {
  try {
    localStorage.setItem(FIRED_STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // ignore storage quota issues
  }
}

function buildReminderKey(event) {
  return `${event.id}|${event.date}|${event.start_time}|${event.reminder_minutes}`;
}

export function useReminders(version) {
  const [toasts, setToasts] = useState([]);
  const [notificationPermission, setNotificationPermission] = useState(() => {
    if (typeof Notification === 'undefined') return 'unsupported';
    return Notification.permission;
  });

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    if (typeof Notification === 'undefined') return;
    try {
      const result = await Notification.requestPermission();
      setNotificationPermission(result);
    } catch {
      // ignore
    }
  }, []);

  const checkReminders = useCallback(async () => {
    const now = new Date();
    const todayStr = toDateStr(now);
    const tomorrowStr = toDateStr(addDays(now, 1));

    let candidates = [];
    try {
      // Independent of visible date range and active filters
      candidates = await fetchEvents({ start: todayStr, end: tomorrowStr });
    } catch {
      return;
    }

    const fired = getFiredSet();
    let changed = false;
    const newToasts = [];

    for (const ev of candidates) {
      if (ev.reminder_minutes === null || ev.reminder_minutes === undefined) {
        continue;
      }

      const startDt = getEventLocalDateTime(ev.date, ev.start_time);
      const triggerMs = startDt.getTime() - ev.reminder_minutes * 60 * 1000;
      const expiryMs = startDt.getTime() + 5 * 60 * 1000;
      const nowMs = now.getTime();

      if (triggerMs <= nowMs && nowMs < expiryMs) {
        const key = buildReminderKey(ev);
        if (!fired.has(key)) {
          fired.add(key);
          changed = true;
          const label =
            ev.reminder_minutes === 0
              ? 'Starting now'
              : ev.reminder_minutes === 1440
              ? 'Tomorrow'
              : `In ${ev.reminder_minutes} min`;

          newToasts.push({
            id: key,
            title: ev.title,
            subtitle: `${label} · ${ev.date} at ${ev.start_time}`,
            category: ev.category,
          });

          if (
            typeof Notification !== 'undefined' &&
            Notification.permission === 'granted'
          ) {
            try {
              new Notification(`Reminder: ${ev.title}`, {
                body: `${label} — ${ev.date} at ${ev.start_time}`,
              });
            } catch {
              // ignore notification constructor error
            }
          }
        }
      }
    }

    if (changed) {
      saveFiredSet(fired);
    }
    if (newToasts.length > 0) {
      setToasts((prev) => [...prev, ...newToasts]);
    }
  }, []);

  useEffect(() => {
    checkReminders();
    const interval = setInterval(checkReminders, 30000);
    return () => clearInterval(interval);
  }, [checkReminders, version]);

  return {
    toasts,
    dismissToast,
    notificationPermission,
    requestNotificationPermission,
  };
}
