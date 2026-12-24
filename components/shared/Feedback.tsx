'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Check, Heart, Info, Star, TriangleAlert, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

export type ToastTone = 'default' | 'success' | 'info' | 'warn'

export interface ToastItem {
  id: string
  message: string
  tone: ToastTone
}

const toneStyles: Record<ToastTone, { wrap: string; icon: string; Icon: typeof Check }> = {
  default: { wrap: 'border-white bg-white text-ink', icon: 'bg-her-soft text-her-deep', Icon: Heart },
  success: { wrap: 'border-us-bar/70 bg-us-soft text-us-deep', icon: 'bg-white/80 text-us-deep', Icon: Check },
  info: { wrap: 'border-lav bg-lav-soft text-purple-deep', icon: 'bg-white/80 text-purple-deep', Icon: Info },
  warn: { wrap: 'border-mine/70 bg-mine-soft text-mine-deep', icon: 'bg-white/80 text-mine-deep', Icon: TriangleAlert },
}

export function ToastViewport({ toasts, onDismiss }: { toasts: ToastItem[]; onDismiss: (id: string) => void }) {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[120] flex flex-col items-center gap-2 px-4 md:bottom-6"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const style = toneStyles[toast.tone]
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              className={cn(
                'pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-sm font-semibold shadow-[0_18px_40px_-20px_rgba(118,81,165,0.55)]',
                style.wrap,
              )}
            >
              <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-full', style.icon)}>
                <style.Icon className="size-4" aria-hidden />
              </span>
              <span className="text-pretty">{toast.message}</span>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="ml-1 rounded-full p-1 opacity-60 transition-opacity hover:opacity-100"
                aria-label="Dismiss notification"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}

const BURST = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2 + (i % 3) * 0.3
  return {
    x: Math.cos(angle) * (120 + (i % 4) * 46),
    y: Math.sin(angle) * (90 + (i % 5) * 26) - 60,
    rotate: (i % 2 === 0 ? 1 : -1) * (30 + i * 12),
    delay: (i % 5) * 0.035,
    size: i % 3 === 0 ? 26 : 18,
    star: i % 3 === 0,
    color: i % 3 === 0 ? '#ffc94d' : i % 3 === 1 ? '#f45b9a' : '#c9a6ee',
  }
})

export function Celebration({ burstKey }: { burstKey: number }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!burstKey) return
    setVisible(true)
    const timer = setTimeout(() => setVisible(false), 1300)
    return () => clearTimeout(timer)
  }, [burstKey])

  return (
    <div className="pointer-events-none fixed inset-0 z-[110] flex items-center justify-center overflow-hidden" aria-hidden>
      <AnimatePresence>
        {visible && (
          <div className="relative" key={burstKey}>
            {BURST.map((p, i) => (
              <motion.span
                key={`${burstKey}-${i}`}
                className="absolute left-0 top-0"
                style={{ color: p.color }}
                initial={{ x: 0, y: 40, opacity: 0, scale: 0.4, rotate: 0 }}
                animate={{ x: p.x, y: p.y, opacity: [0, 1, 1, 0], scale: [0.6, 1.1, 1, 0.8], rotate: p.rotate }}
                transition={{ duration: 1.15, delay: p.delay, ease: 'easeOut' }}
              >
                {p.star ? (
                  <Star style={{ width: p.size, height: p.size }} fill="currentColor" strokeWidth={1.5} />
                ) : (
                  <Heart style={{ width: p.size, height: p.size }} fill="currentColor" strokeWidth={1.5} />
                )}
              </motion.span>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
