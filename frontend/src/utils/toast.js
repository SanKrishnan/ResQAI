/**
 * Lightweight event-driven toast dispatcher so components and non-component
 * helpers can trigger notifications without mutating React render state.
 */
export const TOAST_EVENT = 'resqai:toast'

function emitToast(type, msg) {
  if (!msg) return
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: { type, msg } }))
}

export const toast = {
  success: (msg) => emitToast('success', msg),
  error:   (msg) => emitToast('error', msg),
  info:    (msg) => emitToast('info', msg),
}
