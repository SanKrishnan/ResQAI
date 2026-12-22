/**
 * Toast notification provider.
 * Trigger via: import { toast } from '../../utils/toast'
 */

import { useState, useEffect, useCallback } from 'react'
import { CheckCircle, XCircle, Info, X } from 'lucide-react'
import { TOAST_EVENT } from '../../utils/toast'

const ICONS = {
  success: CheckCircle,
  error:   XCircle,
  info:    Info,
}

const STYLES = {
  success: {
    border: 'border-[#A7F3D0]',
    icon:   'text-[#10B981]',
    badge:  'bg-[#ECFDF5]',
  },
  error: {
    border: 'border-[#FECACA]',
    icon:   'text-[#EF4444]',
    badge:  'bg-[#FEF2F2]',
  },
  info: {
    border: 'border-[#A5F3FC]',
    icon:   'text-[#06B6D4]',
    badge:  'bg-[#ECFEFF]',
  },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const add = useCallback(({ type = 'info', msg }) => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, type, msg }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  useEffect(() => {
    const handler = (event) => {
      if (event.detail) add(event.detail)
    }
    window.addEventListener(TOAST_EVENT, handler)
    return () => window.removeEventListener(TOAST_EVENT, handler)
  }, [add])

  return (
    <>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]">
        {toasts.map((t) => {
          const Icon = ICONS[t.type] ?? Info
          const s = STYLES[t.type] ?? STYLES.info
          return (
            <div
              key={t.id}
              className={`animate-fade-in flex items-start gap-3 p-3.5 rounded-xl bg-white border ${s.border} shadow-lg`}
            >
              <div className={`p-1.5 rounded-lg ${s.badge} flex-shrink-0`}>
                <Icon size={16} className={s.icon} />
              </div>
              <p className="text-sm font-medium text-[#0F172A] flex-1 pt-0.5">{t.msg}</p>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setToasts((p) => p.filter((x) => x.id !== t.id))}
                className="text-[#94A3B8] hover:text-[#475569] p-0.5 transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          )
        })}
      </div>
    </>
  )
}
