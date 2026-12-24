'use client'

import { PARTNER_PRONOUN_OPTIONS } from '@/lib/partner'
import type { PartnerPronouns } from '@/lib/types'
import { cn } from '@/lib/utils'

export function PronounPicker({
  value,
  onChange,
  legend = 'Pronouns for them (optional)',
  helper = 'Optional. If you skip this, we’ll simply use their name instead.',
}: {
  value: PartnerPronouns
  onChange: (value: PartnerPronouns) => void
  legend?: string
  helper?: string
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-extrabold text-ink">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {PARTNER_PRONOUN_OPTIONS.map((option) => {
          const active = value === option.value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(active ? '' : option.value)}
              className={cn(
                'inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-extrabold transition-colors',
                active ? 'border-her bg-her-soft text-her-deep' : 'border-lav bg-white/80 text-purple-deep hover:bg-lav-soft',
              )}
            >
              {option.label}
            </button>
          )
        })}
        <button
          type="button"
          aria-pressed={value === ''}
          onClick={() => onChange('')}
          className={cn(
            'inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-extrabold transition-colors',
            value === '' ? 'border-her bg-her-soft text-her-deep' : 'border-lav bg-white/80 text-purple-deep hover:bg-lav-soft',
          )}
        >
          Use their name
        </button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{helper}</p>
    </fieldset>
  )
}
