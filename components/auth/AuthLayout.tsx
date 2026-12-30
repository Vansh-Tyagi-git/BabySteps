import { Heart } from 'lucide-react'
import Image from 'next/image'
import { Logo } from '@/components/shared/Logo'

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-canvas min-h-dvh lg:grid lg:grid-cols-[1.02fr_1fr]">
      {/* Illustration side */}
      <div className="relative hidden min-h-dvh overflow-hidden lg:block">
        <Image
          src="/images/login-sunset.webp"
          alt="Illustration of a couple sitting on a rooftop at sunset, watching the sun go down over a pastel valley"
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2b1738]/70 via-[#2b1738]/10 to-transparent" />
        <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-[#fdf1f8]/80 to-transparent px-10 pt-8 pb-16">
          <Logo href="/" size="lg" />
        </div>
        <div className="absolute inset-x-0 bottom-0 px-10 pb-10">
          <p className="font-hand text-[2.6rem] leading-tight text-white drop-shadow-[0_2px_12px_rgba(43,23,56,0.5)]">
            Little steps. Big dreams. Us.
          </p>
          <p className="mt-2 max-w-sm text-sm text-white/85 text-pretty">
            A little space to chase dreams, celebrate progress, and grow together.
          </p>
        </div>
      </div>

      {/* Form side */}
      <div className="flex min-h-dvh flex-col px-5 py-6 sm:px-8 lg:justify-center lg:px-12">
        <div className="mb-6 flex items-center justify-between lg:hidden">
          <Logo href="/" />
          <span className="inline-flex items-center gap-1.5 font-hand text-lg text-purple">
            Grow Together <Heart className="size-3.5 text-her" fill="currentColor" aria-hidden />
          </span>
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">{children}</div>
      </div>
    </div>
  )
}

export const authCardClass =
  'rounded-[2rem] border border-white bg-white/88 p-6 shadow-[0_34px_80px_-40px_rgba(118,81,165,0.6)] backdrop-blur-xl sm:p-8'

export const authInputClass =
  'h-12 w-full rounded-xl border border-input bg-white/90 pr-4 pl-11 text-sm font-semibold text-ink outline-none transition-all placeholder:font-medium placeholder:text-muted-foreground/75 focus:border-her focus:ring-3 focus:ring-her/15 aria-[invalid=true]:border-destructive'
