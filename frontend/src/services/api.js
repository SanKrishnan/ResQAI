/**
 * src/services/api.js
 * ───────────────────
 * Centralized Axios instance for the ResQAI backend.
 *
 * - Base URL is read from VITE_API_BASE_URL in .env
 * - Request interceptor attaches the Bearer JWT stored in localStorage
 * - Response interceptor normalizes HTTP (401, 403, 404, 422, 500+) and network errors
 */

import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

/**
 * Format FastAPI `detail` payloads (string, 422 validation list, or object)
 * into a clean human-readable string.
 */
function formatFastApiDetail(detail) {
  if (!detail) return ''

  if (typeof detail === 'string') {
    return detail.trim()
  }

  if (Array.isArray(detail)) {
    const parts = detail
      .map((item) => {
        if (typeof item === 'string') return item
        if (!item || typeof item !== 'object') return ''

        const rawMsg = (item.msg || item.message || 'Invalid value')
          .replace(/^Value error,\s*/i, '')

        const locParts = Array.isArray(item.loc)
          ? item.loc.filter((seg) => seg !== 'body' && seg !== 'query' && seg !== 'path')
          : []

        if (locParts.length > 0) {
          const field = locParts
            .join('.')
            .replace(/_/g, ' ')
          return `${field}: ${rawMsg}`
        }
        return rawMsg
      })
      .filter(Boolean)

    return parts.join('; ')
  }

  if (typeof detail === 'object') {
    return detail.message || detail.msg || ''
  }

  return ''
}

function getStatusFallbackMessage(status) {
  switch (status) {
    case 400:
      return 'Invalid request. Please review your input and try again.'
    case 401:
      return 'Authentication required or session expired. Please sign in again.'
    case 403:
      return 'You do not have permission to perform this action.'
    case 404:
      return 'The requested resource could not be found.'
    case 409:
      return 'This record conflicts with existing data.'
    case 422:
      return 'Validation failed. Please check the highlighted input fields.'
    default:
      if (status >= 500) {
        return 'A server error occurred. Please try again in a moment.'
      }
      return 'An unexpected error occurred.'
  }
}

export function extractApiErrorMessage(error) {
  if (!error?.response) {
    if (error?.code === 'ECONNABORTED') {
      return 'The request timed out. Please check your connection and try again.'
    }
    return 'Unable to connect to the ResQAI server. Please verify the backend is running.'
  }

  const { status, data } = error.response
  const detailMessage =
    formatFastApiDetail(data?.detail) ||
    formatFastApiDetail(data?.message)

  return detailMessage || getStatusFallbackMessage(status)
}

/* ── Request interceptor: attach token ──────────────────────────────────── */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

/* ── Response interceptor: normalize errors ─────────────────────────────── */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status

    if (status === 401) {
      const hadToken = Boolean(localStorage.getItem('access_token'))
      localStorage.removeItem('access_token')
      localStorage.removeItem('user')

      const onAuthPage =
        window.location.pathname.startsWith('/login') ||
        window.location.pathname.startsWith('/register')

      if (hadToken || !onAuthPage) {
        window.dispatchEvent(new CustomEvent('auth:unauthorized'))
      }
    }

    error.statusCode = status ?? null
    error.validationErrors = Array.isArray(error.response?.data?.detail)
      ? error.response.data.detail
      : []
    error.userMessage = extractApiErrorMessage(error)

    return Promise.reject(error)
  },
)

export default api
