import { ArrowRight, Heart } from 'lucide-react'
import Link from 'next/link'
import { Logo } from '@/components/shared/Logo'

export default function NotFound() {
  return (
    <div className="auth-canvas grid min-h-dvh place-items-center px-5 py-12">
      <div className="w-full max-w-md rounded-[2rem] border border-white bg-white/88 p-8 text-center shadow-[0_34px_80px_-40px_rgba(118,81,165,0.6)] backdrop-blur-xl">
        <div className="flex justify-center">
          <Logo href="/" size="md" />
        </div>
        <p className="mt-6 font-hand text-3xl leading-none text-her-deep">A tiny detour</p>
        <h1 className="mt-2 text-2xl font-black tracking-tight text-ink text-balance">This page wandered off our map</h1>
        <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground text-pretty">
          The little corner you were looking for doesn&apos;t exist. Let&apos;s get you back to something familiar.
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-2 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-her px-5 text-sm font-extrabold text-white shadow-[0_14px_28px_-16px_rgba(244,91,154,0.95)] transition-transform hover:bg-her/90 active:scale-[0.98]"
          >
            Back to the beginning <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-white px-5 text-sm font-extrabold text-ink transition-colors hover:bg-muted"
          >
            <Heart className="size-4 text-her" fill="currentColor" aria-hidden /> Go to dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
