import { useEffect, useState } from 'react';
import { Bell, Calendar, Clock, Pencil, Trash2, X } from 'lucide-react';
import { CATEGORY_COLOR_MAP, REMINDER_OPTIONS } from '../utils/categories';
import { formatDateHeader, formatTimeDisplay } from '../utils/dateUtils';
import { extractErrorMessage } from '../services/api';

export function EventDetailModal({ event, onClose, onEdit, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setConfirmDelete(false);
    setError('');
  }, [event]);

  useEffect(() => {
    if (!event) return;
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [event, onClose]);

  if (!event) return null;

  const reminderLabel =
    event.reminder_minutes !== null && event.reminder_minutes !== undefined
      ? REMINDER_OPTIONS.find((r) => r.value === String(event.reminder_minutes))
          ?.label || `${event.reminder_minutes} min before`
      : 'None';

  async function handleDelete() {
    setDeleting(true);
    setError('');
    try {
      await onDelete(event.id);
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              className="event-badge"
              style={{
                backgroundColor:
                  CATEGORY_COLOR_MAP[event.category] || '#64748B',
              }}
            >
              {event.category}
            </span>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close details"
          >
            <X size={18} />
          </button>
        </div>

        <h2 id="detail-modal-title" className="modal-title">
          {event.title}
        </h2>

        <div className="detail-meta">
          <div className="detail-row">
            <Calendar size={15} />
            <span>{formatDateHeader(event.date)}</span>
          </div>
          <div className="detail-row">
            <Clock size={15} />
            <span>
              {formatTimeDisplay(event.start_time)} –{' '}
              {formatTimeDisplay(event.end_time)}
            </span>
          </div>
          <div className="detail-row">
            <Bell size={15} />
            <span>Reminder: {reminderLabel}</span>
          </div>
        </div>

        {event.description && (
          <div className="detail-description">{event.description}</div>
        )}

        {error && (
          <div className="form-error" style={{ marginTop: 12 }}>
            {error}
          </div>
        )}

        {!confirmDelete ? (
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onEdit(event)}
            >
              <Pencil size={14} />
              Edit
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        ) : (
          <div className="modal-actions" style={{ justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, color: 'var(--danger)' }}>
              Delete this event?
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting…' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
