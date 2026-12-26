import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORIES, REMINDER_OPTIONS } from '../utils/categories';
import { extractErrorMessage } from '../services/api';
import { getTodayStr, minutesToTime, timeToMinutes } from '../utils/dateUtils';

export function EventModal({
  isOpen,
  initialEvent,
  prefillDate,
  prefillTime,
  onClose,
  onSave,
}) {
  const modalRef = useRef(null);
  const titleRef = useRef(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(getTodayStr());
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [category, setCategory] = useState('Work');
  const [reminderMinutes, setReminderMinutes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialEvent) {
      setTitle(initialEvent.title);
      setDescription(initialEvent.description || '');
      setDate(initialEvent.date);
      setStartTime(initialEvent.start_time);
      setEndTime(initialEvent.end_time);
      setCategory(initialEvent.category);
      setReminderMinutes(
        initialEvent.reminder_minutes !== null &&
          initialEvent.reminder_minutes !== undefined
          ? String(initialEvent.reminder_minutes)
          : ''
      );
    } else {
      const start = prefillTime || '09:00';
      const end = minutesToTime(timeToMinutes(start) + 60);
      setTitle('');
      setDescription('');
      setDate(prefillDate || getTodayStr());
      setStartTime(start);
      setEndTime(end > start ? end : '23:59');
      setCategory('Work');
      setReminderMinutes('15');
    }
    setTimeout(() => titleRef.current?.focus(), 20);
  }, [isOpen, initialEvent, prefillDate, prefillTime]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
          'button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Title is required.');
      return;
    }
    if (trimmedTitle.length > 100) {
      setError('Title must be at most 100 characters.');
      return;
    }
    if (description.trim().length > 1000) {
      setError('Description must be at most 1000 characters.');
      return;
    }
    if (endTime <= startTime) {
      setError('End time must be later than start time.');
      return;
    }

    const payload = {
      title: trimmedTitle,
      description: description.trim() || null,
      date,
      start_time: startTime,
      end_time: endTime,
      category,
      reminder_minutes:
        reminderMinutes === '' ? null : Number(reminderMinutes),
    };

    setSaving(true);
    try {
      await onSave(payload, initialEvent?.id);
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-card"
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="event-modal-title" className="modal-title">
            {initialEvent ? 'Edit Event' : 'Create Event'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="ev-title" className="form-label">
              Title *
            </label>
            <input
              ref={titleRef}
              id="ev-title"
              type="text"
              className="form-control"
              maxLength={100}
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Design Review"
            />
          </div>

          <div className="form-group">
            <label htmlFor="ev-desc" className="form-label">
              Description
            </label>
            <textarea
              id="ev-desc"
              className="form-control"
              rows={3}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional notes or agenda…"
            />
          </div>

          <div className="form-group">
            <label htmlFor="ev-date" className="form-label">
              Date *
            </label>
            <input
              id="ev-date"
              type="date"
              className="form-control"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="ev-start" className="form-label">
                Start Time *
              </label>
              <input
                id="ev-start"
                type="time"
                className="form-control"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="ev-end" className="form-label">
                End Time *
              </label>
              <input
                id="ev-end"
                type="time"
                className="form-control"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="ev-category" className="form-label">
                Category *
              </label>
              <select
                id="ev-category"
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="ev-reminder" className="form-label">
                Reminder
              </label>
              <select
                id="ev-reminder"
                className="form-control"
                value={reminderMinutes}
                onChange={(e) => setReminderMinutes(e.target.value)}
              >
                {REMINDER_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving
                ? 'Saving…'
                : initialEvent
                ? 'Save Changes'
                : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
