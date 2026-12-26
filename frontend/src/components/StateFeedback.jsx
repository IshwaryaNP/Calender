import { AlertCircle, CalendarX2, Loader2, RefreshCw } from 'lucide-react';

export function LoadingState({ message = 'Loading events…' }) {
  return (
    <div className="state-box" role="status" aria-live="polite">
      <Loader2 size={24} className="spin" />
      <span>{message}</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-box" role="alert">
      <AlertCircle size={26} style={{ color: 'var(--danger)' }} />
      <span>{message || 'Something went wrong.'}</span>
      {onRetry && (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          <RefreshCw size={14} />
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ message = 'No events found.' }) {
  return (
    <div className="state-box">
      <CalendarX2 size={26} />
      <span>{message}</span>
    </div>
  );
}
