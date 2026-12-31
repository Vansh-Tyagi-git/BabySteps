'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Heart, HeartHandshake, Lock } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: (delay: number) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const } }),
}

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="relative mx-auto grid max-w-6xl gap-12 px-5 pt-10 pb-16 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14 lg:pt-14 lg:pb-24">
        <motion.div initial="hidden" animate="show" className="relative z-10">
          <motion.p variants={fadeUp} custom={0} className="font-hand text-2xl leading-none text-purple sm:text-[1.7rem]">
            Little steps. Big dreams. Us.
          </motion.p>
          <motion.h1
            variants={fadeUp}
            custom={0.08}
            className="mt-3 text-4xl leading-[1.08] font-black tracking-tight text-ink text-balance sm:text-5xl lg:text-[3.7rem]"
          >
            Your dreams. My dreams. <span className="text-her">One little universe.</span>
          </motion.h1>
          <motion.p variants={fadeUp} custom={0.16} className="mt-5 max-w-lg text-base leading-relaxed text-ink/75 text-pretty sm:text-lg">
            A little space to chase dreams, celebrate progress, and grow together.
          </motion.p>

          <motion.div variants={fadeUp} custom={0.24} className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/signup"
              className="inline-flex h-13 items-center gap-2 rounded-full bg-her px-7 text-base font-extrabold text-white shadow-[0_18px_34px_-16px_rgba(244,91,154,0.95)] transition-transform hover:bg-her/90 active:scale-[0.98]"
            >
              Get Started <ArrowRight className="size-[18px]" aria-hidden />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-13 items-center gap-2 rounded-full border border-white bg-white/85 px-7 text-base font-extrabold text-ink shadow-[0_18px_34px_-24px_rgba(118,81,165,0.6)] transition-colors hover:bg-white active:scale-[0.98]"
            >
              Log In
            </Link>
          </motion.div>

          <motion.ul variants={fadeUp} custom={0.32} className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-purple">
            <li className="inline-flex items-center gap-1.5">
              <Lock className="size-4 text-her" aria-hidden /> Private by default
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Heart className="size-4 text-her" fill="currentColor" aria-hidden /> Made for two
            </li>
            <li className="inline-flex items-center gap-1.5">
              <HeartHandshake className="size-4 text-her" aria-hidden /> Grow at your own pace
            </li>
          </motion.ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 26, rotate: 1.6 }}
          animate={{ opacity: 1, y: 0, rotate: 1.2 }}
          transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-0 mx-auto w-full max-w-xl lg:max-w-none"
        >
          <div className="relative overflow-hidden rounded-[2rem] border-[6px] border-white bg-lav-soft shadow-[0_44px_90px_-44px_rgba(118,81,165,0.65)]">
            <Image
              src="/images/hero-couple.webp"
              alt="Illustration of a couple sitting on a flower-covered hill watching a pastel sunset together, with a sleeping kitten beside them"
              width={1344}
              height={756}
              priority
              className="h-auto w-full object-cover"
            />
          </div>

          <Heart
            className="absolute -top-5 -left-4 size-9 rotate-[-16deg] text-her animate-float-soft"
            fill="#f9b7d4"
            strokeWidth={1.5}
            aria-hidden
          />
          <Heart
            className="absolute top-10 -right-3 size-6 rotate-[14deg] text-purple/50 animate-float-soft [animation-delay:1.2s]"
            fill="#e9ddfb"
            strokeWidth={1.5}
            aria-hidden
          />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.55 }}
            className="absolute -bottom-6 left-3 flex items-center gap-3 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-[0_24px_50px_-24px_rgba(118,81,165,0.65)] sm:left-6"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-her-soft text-her-deep">
              <Heart className="size-5" fill="currentColor" aria-hidden />
            </span>
            <span>
              <span className="block text-sm font-extrabold text-ink">Your dreams, side by side</span>
              <span className="block font-hand text-lg leading-tight text-purple">one little step at a time</span>
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
