import { Bell, BellOff, X } from 'lucide-react';
import { CATEGORY_COLOR_MAP } from '../utils/categories';

export function ToastContainer({
  toasts,
  onDismiss,
  notificationPermission,
  onRequestPermission,
}) {
  if (toasts.length === 0 && notificationPermission !== 'default') {
    return null;
  }

  return (
    <div className="toast-container" aria-live="assertive">
      {notificationPermission === 'default' && (
        <div className="toast-card" style={{ borderLeftColor: 'var(--accent)' }}>
          <div>
            <div className="toast-title">Browser Reminders</div>
            <div className="toast-sub">
              Allow notifications for desktop alerts.
            </div>
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: 8, padding: '5px 10px', fontSize: 12 }}
              onClick={onRequestPermission}
            >
              <Bell size={13} />
              Enable Alerts
            </button>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Notification status"
            style={{ width: 26, height: 26 }}
            onClick={onRequestPermission}
          >
            <BellOff size={14} />
          </button>
        </div>
      )}

      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="toast-card"
          style={{
            borderLeftColor:
              CATEGORY_COLOR_MAP[toast.category] || 'var(--accent)',
          }}
        >
          <div>
            <div className="toast-title">Reminder: {toast.title}</div>
            <div className="toast-sub">{toast.subtitle}</div>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Dismiss reminder"
            style={{ width: 26, height: 26 }}
            onClick={() => onDismiss(toast.id)}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
