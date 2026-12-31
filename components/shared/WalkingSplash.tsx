'use client'

import { Heart } from 'lucide-react'
import Image from 'next/image'
import { Logo } from '@/components/shared/Logo'

export function WalkingSplash({ statusText = 'Taking little steps together…' }: { statusText?: string }) {
  return (
    <div className="dream-canvas grid min-h-dvh place-items-center px-6">
      <div className="flex flex-col items-center text-center">
        <Logo href="/" size="lg" />

        <div className="relative mt-9 flex h-[260px] w-[280px] items-end justify-center overflow-visible">
          {/* Floating pastel hearts above the walking couple */}
          <Heart
            className="animate-walk-heart absolute top-8 left-[66px] size-4 text-her"
            fill="currentColor"
            aria-hidden
          />
          <Heart
            className="animate-walk-heart absolute top-4 left-[138px] size-3.5 text-purple [animation-delay:0.49s]"
            fill="currentColor"
            aria-hidden
          />
          <Heart
            className="animate-walk-heart absolute top-7 right-[64px] size-4 text-her-deep [animation-delay:0.95s]"
            fill="currentColor"
            aria-hidden
          />

          {/* Scrolling stepping-dot path */}
          <div
            aria-hidden
            className="animate-walk-path absolute inset-x-3 bottom-[18px] h-4 rounded-full"
          />

          {/* Walking couple illustration */}
          <div className="animate-walk-bounce relative mb-[24px] w-[215px]">
            <Image
              src="/images/splash-walking.webp"
              alt="Couple walking together"
              width={427}
              height={411}
              priority
              className="h-auto w-full object-contain select-none"
            />
          </div>
        </div>

        <p className="mt-3 font-hand text-[2rem] leading-none font-bold text-purple-deep">
          {statusText}
        </p>

        <div className="mt-4 h-[5px] w-[140px] overflow-hidden rounded-full bg-her-soft">
          <div className="animate-walk-progress h-full w-1/2 rounded-full bg-her" />
        </div>
        <span className="sr-only">Loading</span>
      </div>
    </div>
  )
}
