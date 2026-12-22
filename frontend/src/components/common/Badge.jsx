import { severityClass, statusClass } from '../../utils/formatters'

export default function Badge({ children, type = 'status' }) {
  const cls = type === 'severity' ? severityClass(children) : statusClass(children)
  return (
    <span className={`badge ${cls}`}>{children}</span>
  )
}
