'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { cn, initials } from '@/lib/utils'

/* ─────────────────────────────  Avatar  ───────────────────────────── */

const avatarSizes = {
  xs: 'size-8 text-[11px]',
  sm: 'size-10 text-xs',
  md: 'size-12 text-sm',
  lg: 'size-16 text-base',
  xl: 'size-20 text-lg',
} as const

export function Avatar({
  src,
  name,
  size = 'md',
  className,
  ring = true,
}: {
  src?: string
  name: string
  size?: keyof typeof avatarSizes
  className?: string
  ring?: boolean
}) {
  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-her-soft to-lav font-extrabold text-purple-deep select-none',
        ring && 'ring-2 ring-white',
        avatarSizes[size],
        className,
      )}
    >
      {src ? (
        <Image src={src} alt={name} fill sizes="80px" className="object-cover" />
      ) : (
        <span aria-hidden>{initials(name) || '?'}</span>
      )}
    </span>
  )
}

/* ─────────────────────────────  Progress  ───────────────────────────── */

const barTones = {
  her: 'bg-her',
  us: 'bg-us-bar',
  mine: 'bg-mine',
  purple: 'bg-purple',
} as const

export function ProgressBar({
  value,
  tone = 'her',
  className,
  size = 'md',
  label,
}: {
  value: number
  tone?: keyof typeof barTones
  className?: string
  size?: 'sm' | 'md' | 'lg'
  label?: string
}) {
  const safe = Math.max(0, Math.min(100, value))
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safe}
      aria-label={label ?? `${safe}% complete`}
      className={cn('w-full overflow-hidden rounded-full bg-[#f0e6f2]', size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2.5', className)}
    >
      <motion.div
        className={cn('h-full rounded-full', barTones[tone])}
        initial={{ width: 0 }}
        animate={{ width: `${safe}%` }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  )
}

/* ─────────────────────────────  Pill  ───────────────────────────── */

const pillTones = {
  pink: 'bg-her-soft text-her-deep',
  green: 'bg-us-soft text-us-deep',
  amber: 'bg-mine-soft text-mine-deep',
  purple: 'bg-lav-soft text-purple-deep',
  neutral: 'bg-muted text-muted-foreground',
  outline: 'border border-border bg-white/70 text-muted-foreground',
} as const

export function Pill({
  children,
  tone = 'pink',
  className,
}: {
  children: ReactNode
  tone?: keyof typeof pillTones
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold whitespace-nowrap',
        pillTones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

/* ─────────────────────────────  Modal  ───────────────────────────── */

const modalSizes = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-3xl',
} as const

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  size = 'md',
  footer,
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  size?: keyof typeof modalSizes
  footer?: ReactNode
}) {
  const titleId = useId()
  const descId = useId()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    const focusTimer = setTimeout(() => panelRef.current?.focus(), 30)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
      clearTimeout(focusTimer)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-5">
          <motion.div
            className="absolute inset-0 bg-[#2b1738]/45 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descId : undefined}
            tabIndex={-1}
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className={cn(
              'relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-white bg-white shadow-[0_30px_80px_-30px_rgba(84,52,127,0.55)] outline-none sm:rounded-3xl',
              modalSizes[size],
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border/70 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <h2 id={titleId} className="text-lg font-extrabold text-ink text-balance sm:text-xl">
                  {title}
                </h2>
                {description && (
                  <p id={descId} className="mt-0.5 text-sm text-muted-foreground text-pretty">
                    {description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-her-soft hover:text-her-deep"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">{children}</div>
            {footer && <div className="border-t border-border/70 bg-cream/60 px-5 py-4 sm:px-6">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

/* ─────────────────────────────  ConfirmDialog  ───────────────────────────── */

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Keep it',
  destructive = false,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-full border border-border bg-white px-5 text-sm font-extrabold text-ink transition-colors hover:bg-muted"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm()
              onClose()
            }}
            className={cn(
              'h-11 rounded-full px-5 text-sm font-extrabold text-white shadow-sm transition-transform active:scale-[0.98]',
              destructive ? 'bg-destructive hover:bg-destructive/90' : 'bg-her hover:bg-her/90',
            )}
          >
            {confirmLabel}
          </button>
        </div>
      }
    >
      <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{description}</p>
    </Modal>
  )
}

/* ─────────────────────────────  EmptyState  ───────────────────────────── */

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-white/60 px-6 py-10 text-center',
        className,
      )}
    >
      <span className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-her-soft to-lav-soft text-her-deep">
        {icon}
      </span>
      <div>
        <p className="font-extrabold text-ink">{title}</p>
        <p className="mt-1 max-w-xs text-sm text-muted-foreground text-pretty">{description}</p>
      </div>
      {action}
    </div>
  )
}

/* ─────────────────────────────  PageHeader  ───────────────────────────── */

export function PageHeader({
  title,
  subtitle,
  action,
  eyebrow,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
  eyebrow?: string
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="font-hand text-xl leading-none text-her-deep">{eyebrow}</p>
        )}
        <h1 className="mt-1 text-2xl font-black tracking-tight text-ink text-balance sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground text-pretty sm:text-base">{subtitle}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </header>
  )
}

/* ─────────────────────────────  Buttons  ───────────────────────────── */

export const primaryButton =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full bg-her px-5 text-sm font-extrabold text-white shadow-[0_10px_24px_-12px_rgba(244,91,154,0.9)] transition-transform hover:bg-her/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60'

export const softButton =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border bg-white px-5 text-sm font-extrabold text-ink transition-colors hover:bg-muted active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60'

export const iconButton =
  'grid size-10 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-her-soft hover:text-her-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-her/50'
