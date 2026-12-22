/** Format an ISO datetime string to "Nov 24, 2026 14:35" */
export function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

/** Format an ISO datetime string to date only "Nov 24, 2026" */
export function formatDateOnly(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  })
}

/** Format a float to fixed decimal places */
export function formatNumber(n, decimals = 2) {
  if (n == null) return '—'
  return Number(n).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

/** Capitalize first letter */
export function capitalize(str) {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/** Convert snake_case to Title Case */
export function snakeToTitle(str) {
  if (!str) return ''
  return str.split('_').map(capitalize).join(' ')
}

/** Map severity string → badge CSS class */
export function severityClass(severity) {
  const map = {
    critical: 'badge-critical',
    high:     'badge-high',
    medium:   'badge-medium',
    moderate: 'badge-medium',
    low:      'badge-low',
  }
  return map[(severity ?? '').toLowerCase()] ?? 'badge-default'
}

/** Map status string → badge CSS class */
export function statusClass(status) {
  const map = {
    pending:        'badge-pending',
    acknowledged:   'badge-info',
    in_progress:    'badge-info',
    resolved:       'badge-success',
    rejected:       'badge-critical',
    available:      'badge-success',
    unavailable:    'badge-default',
    busy:           'badge-warning',
    missing:        'badge-critical',
    found:          'badge-success',
    confirmed:      'badge-success',
    active:         'badge-success',
    inactive:       'badge-default',
    allocated:      'badge-success',
    cancelled:      'badge-critical',
    completed:      'badge-success',
    accepted:       'badge-info',
  }
  return map[(status ?? '').toLowerCase()] ?? 'badge-default'
}
