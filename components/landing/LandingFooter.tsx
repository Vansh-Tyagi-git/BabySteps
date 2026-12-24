'use client'

import { Heart } from 'lucide-react'
import { useState } from 'react'
import { Logo } from '@/components/shared/Logo'
import { Modal } from '@/components/shared/ui'

type LegalKey = 'about' | 'privacy' | 'contact' | 'terms'

const LEGAL: Record<LegalKey, { title: string; paragraphs: string[] }> = {
  about: {
    title: 'About babysteps',
    paragraphs: [
      'babysteps is a private little universe built for two people who want to grow — together and on their own.',
      'Each partner keeps their own dreams, tasks and notes. You choose what to share, and your partner only ever sees the goals you mark as shared.',
      'This version is a fully interactive front-end demo. Accounts, invitations and messages are simulated in your browser so you can explore every screen. The architecture is ready for Supabase Auth, Postgres with Row Level Security, Realtime chat and email invitations.',
    ],
  },
  privacy: {
    title: 'Privacy',
    paragraphs: [
      'In this demo, everything you create is saved only in this browser using local storage. Nothing is sent to a server and nothing leaves your device.',
      'Private goals, private notes and private weekly reviews are never shown in your partner’s space. Shared goals are visible to both partners by design.',
      'When the app is connected to a real backend, Row Level Security will enforce the same rules on the server so private information stays private even from direct API calls.',
    ],
  },
  contact: {
    title: 'Contact',
    paragraphs: [
      'This is a demo build, so there is no support inbox just yet. Once the backend is connected, a real contact channel will appear here.',
      'In the meantime, the Settings page lets you reset the demo data, update your profile and preview how partner invitations will work.',
    ],
  },
  terms: {
    title: 'Terms',
    paragraphs: [
      'babysteps is a supportive space for two people. Challenges in the Bet Arena are friendly dares with mutually agreed rewards — never money, punishments or public embarrassment.',
      'Either partner can cancel a challenge or disconnect at any time, respectfully and without penalty.',
      'This demo is provided as-is for exploration and does not yet store data permanently across devices.',
    ],
  },
}

export function LandingFooter() {
  const [open, setOpen] = useState<LegalKey | null>(null)
  const content = open ? LEGAL[open] : null

  return (
    <footer className="border-t border-border/70 bg-white/65">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <Logo href="/" />
          <p className="mt-3 font-hand text-xl leading-tight text-purple">Little steps. Big dreams. Us.</p>
          <p className="mt-2 text-sm text-muted-foreground text-pretty">
            A little digital universe built for two people to achieve their dreams, one small step at a time.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-extrabold text-ink/75">
          {(Object.keys(LEGAL) as LegalKey[]).map((key) => (
            <button key={key} type="button" onClick={() => setOpen(key)} className="transition-colors hover:text-her-deep">
              {key.charAt(0).toUpperCase() + key.slice(1)}
            </button>
          ))}
        </nav>
      </div>
      <div className="border-t border-border/60">
        <p className="mx-auto flex max-w-6xl items-center justify-center gap-1.5 px-5 py-4 text-xs font-bold text-muted-foreground sm:px-8">
          babysteps. © {new Date().getFullYear()} · made with
          <Heart className="size-3.5 text-her" fill="currentColor" aria-hidden />
          for two
        </p>
      </div>

      <Modal open={Boolean(open)} onClose={() => setOpen(null)} title={content?.title ?? ''} size="md">
        <div className="space-y-3 text-sm leading-relaxed text-ink/80">
          {content?.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="text-pretty">
              {paragraph}
            </p>
          ))}
        </div>
      </Modal>
    </footer>
  )
}
