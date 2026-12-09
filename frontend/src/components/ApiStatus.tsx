import { useApiHealth } from '../hooks/useApiHealth'
import './ApiStatus.css'

const STATUS_LABELS = {
  checking: 'Connecting',
  online: 'API Online',
  offline: 'API Offline',
}

export function ApiStatus() {
  const status = useApiHealth()

  return (
    <div
      className={`api-status api-status--${status}`}
      role="status"
      aria-live="polite"
      title="Calculator API connection status"
    >
      <span
        className="api-status-dot"
        aria-hidden="true"
      />

      <span>{STATUS_LABELS[status]}</span>
    </div>
  )
}
