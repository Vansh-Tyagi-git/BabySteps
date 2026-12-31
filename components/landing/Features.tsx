'use client'

import { motion } from 'framer-motion'
import {
  ArrowRight,
  Camera,
  Check,
  Flower2,
  Gift,
  Heart,
  HeartHandshake,
  Mail,
  PartyPopper,
  Sparkles,
  Swords,
  Timer,
  Trophy,
  Users,
  Wand2,
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

const reveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
}

const littleThings = [
  { label: 'Dream Jar', icon: Gift },
  { label: 'Future Letters', icon: Mail },
  { label: 'Promise Wall', icon: HeartHandshake },
  { label: 'Memory Lane', icon: Camera },
  { label: 'Focus Together', icon: Timer },
  { label: 'Virtual Garden', icon: Flower2 },
  { label: 'Surprise Mode', icon: Wand2 },
]

export function Features() {
  return (
    <>
      {/* A peek inside */}
      <section id="preview" className="scroll-mt-24 pb-16 sm:pb-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <motion.div {...reveal} className="relative overflow-hidden rounded-[2rem] border-[6px] border-white bg-lav-soft shadow-[0_40px_80px_-48px_rgba(118,81,165,0.7)]">
            <Image
              src="/images/dashboard-banner.webp"
              alt="A couple sitting on a cloud under a starry lavender sky in the babysteps dashboard banner"
              width={1493}
              height={640}
              className="h-auto w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#fff9f4]/85 via-[#fff9f4]/35 to-transparent sm:from-[#fff9f4]/80 sm:via-transparent" />
            <div className="absolute inset-y-0 left-0 flex max-w-[60%] flex-col justify-center gap-2 p-5 sm:max-w-[55%] sm:p-8 lg:p-10">
              <p className="text-[10px] font-extrabold tracking-[0.18em] text-her-deep uppercase sm:text-xs">A peek inside</p>
              <p className="font-hand text-2xl leading-tight text-purple-deep sm:text-4xl lg:text-[2.6rem]">
                Little steps. Big dreams. Us.
              </p>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-extrabold text-ink shadow-sm sm:text-xs">
                <Sparkles className="size-3.5 text-her" aria-hidden /> Keep going! You&apos;re doing great together.
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-24 bg-background py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <motion.div {...reveal} className="max-w-2xl">
            <p className="font-hand text-2xl text-her-deep">A little tour</p>
            <h2 className="mt-1 text-3xl font-black tracking-tight text-ink text-balance sm:text-4xl">
              Everything you need to grow — side by side.
            </h2>
            <p className="mt-3 text-base text-ink/70 text-pretty">
              Five little spaces that hold your dreams, your partner&apos;s dreams, and the future you are building together.
            </p>
          </motion.div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {/* Your Goals */}
            <motion.article {...reveal} className="flex flex-col rounded-3xl border border-white bg-mine-soft/80 p-6">
              <span className="grid size-12 place-items-center rounded-2xl bg-white/85 text-mine-deep">
                <Sparkles className="size-6" aria-hidden />
              </span>
              <h3 className="mt-4 text-xl font-black text-ink">Your Goals</h3>
              <p className="mt-1 text-sm font-bold text-mine-deep">Build your personal future.</p>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">
                Dream big in your own lane — study, career, fitness, money, hobbies.{" "}
                {" "}Break each dream into milestones and watch the little bars fill up.
              </p>
              <ul className="mt-4 space-y-1.5 text-sm font-semibold text-ink/80">
                {['Categories, deadlines & priorities', 'Milestones & private notes', 'Private or shared — you choose'].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-mine-deep" aria-hidden /> {item}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-extrabold text-mine-deep hover:underline">
                Start your first dream <ArrowRight className="size-4" aria-hidden />
              </Link>
            </motion.article>

            {/* Their Goals */}
            <motion.article {...reveal} transition={{ ...reveal.transition, delay: 0.06 }} className="flex flex-col rounded-3xl border border-white bg-her-soft/80 p-6">
              <span className="grid size-12 place-items-center rounded-2xl bg-white/85 text-her-deep">
                <HeartHandshake className="size-6" aria-hidden />
              </span>
              <h3 className="mt-4 text-xl font-black text-ink">Their Goals</h3>
              <p className="mt-1 text-sm font-bold text-her-deep">Support your partner&apos;s dreams.</p>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">
                A cozy window into what your partner is working on — only the goals they have chosen to share. Their private notes stay private, always.
              </p>
              <ul className="mt-4 space-y-1.5 text-sm font-semibold text-ink/80">
                {['Shared goals & progress updates', 'Send encouragement & hearts', 'Private things stay private'].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-her-deep" aria-hidden /> {item}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-extrabold text-her-deep hover:underline">
                Cheer each other on <ArrowRight className="size-4" aria-hidden />
              </Link>
            </motion.article>

            {/* Our Goals */}
            <motion.article {...reveal} transition={{ ...reveal.transition, delay: 0.12 }} className="flex flex-col rounded-3xl border border-white bg-us-soft/85 p-6">
              <span className="grid size-12 place-items-center rounded-2xl bg-white/85 text-us-deep">
                <Users className="size-6" aria-hidden />
              </span>
              <h3 className="mt-4 text-xl font-black text-ink">Our Goals</h3>
              <p className="mt-1 text-sm font-bold text-us-deep">Plan a future together.</p>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">
                Dream trips, a first home, a savings target. Joint milestones, combined progress and little updates from both of you.
              </p>
              <ul className="mt-4 space-y-1.5 text-sm font-semibold text-ink/80">
                {['Joint milestones & contributions', 'Updates & comments for two', 'Celebrate when it hits 100%'].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-us-deep" aria-hidden /> {item}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-extrabold text-us-deep hover:underline">
                Plan together <ArrowRight className="size-4" aria-hidden />
              </Link>
            </motion.article>

            {/* Bet Arena */}
            <motion.article {...reveal} className="flex flex-col gap-5 rounded-3xl border border-white bg-gradient-to-br from-lav-soft via-white to-her-soft/70 p-6 sm:col-span-2 sm:flex-row sm:items-center">
              <div className="flex-1">
                <span className="grid size-12 place-items-center rounded-2xl bg-white/85 text-purple-deep">
                  <Swords className="size-6" aria-hidden />
                </span>
                <h3 className="mt-4 text-xl font-black text-ink">Bet Arena</h3>
                <p className="mt-1 text-sm font-bold text-purple-deep">Challenge each other with fun rewards.</p>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-ink/70">
                  Friendly dares between partners. Accept, decline or negotiate the terms — then track it together. Only kind rewards, mutually agreed, never money or punishment.
                </p>
                <Link href="/signup" className="mt-4 inline-flex w-fit items-center gap-1.5 text-sm font-extrabold text-purple-deep hover:underline">
                  Enter the arena <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
              <div className="w-full shrink-0 rounded-2xl border border-white bg-white/90 p-4 shadow-[0_20px_44px_-30px_rgba(118,81,165,0.7)] sm:max-w-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-ink">
                    <Swords className="size-3.5 text-her" aria-hidden /> A tiny bet
                  </span>
                  <span className="rounded-full bg-us-soft px-2 py-0.5 text-[10px] font-extrabold text-us-deep">Active</span>
                </div>
                <p className="mt-2.5 text-sm leading-snug font-extrabold text-ink text-pretty">
                  “If you finish your DSA course this month, I&apos;ll plan our next date!”
                </p>
                <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-her-soft px-3 py-2 text-xs font-bold text-her-deep">
                  <Gift className="size-3.5" aria-hidden /> Reward: your pick of everything
                </p>
              </div>
            </motion.article>

            {/* Celebrate Together */}
            <motion.article {...reveal} transition={{ ...reveal.transition, delay: 0.08 }} className="flex flex-col rounded-3xl border border-white bg-gradient-to-br from-mine-soft via-white to-lav-soft p-6">
              <span className="grid size-12 place-items-center rounded-2xl bg-white/85 text-mine-deep">
                <PartyPopper className="size-6" aria-hidden />
              </span>
              <h3 className="mt-4 text-xl font-black text-ink">Celebrate Together</h3>
              <p className="mt-1 text-sm font-bold text-mine-deep">Turn small wins into big memories.</p>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">
                XP, streaks and badges for showing up — for yourself and for each other. A growing garden, a memory lane, and a weekly review to look back on.
              </p>
              <div className="mt-4 flex items-center gap-2">
                {[Trophy, Heart, Sparkles].map((Icon, index) => (
                  <span
                    key={index}
                    className="grid size-10 place-items-center rounded-full bg-white text-her-deep shadow-sm ring-1 ring-her-soft"
                    aria-hidden
                  >
                    <Icon className="size-4.5" />
                  </span>
                ))}
                <span className="font-hand text-xl text-purple">little wins, big memories</span>
              </div>
              <Link href="/signup" className="mt-auto inline-flex w-fit items-center gap-1.5 pt-5 text-sm font-extrabold text-mine-deep hover:underline">
                Celebrate with someone <ArrowRight className="size-4" aria-hidden />
              </Link>
            </motion.article>
          </div>
        </div>
      </section>

      {/* Little things */}
      <section id="little-things" className="scroll-mt-24 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <motion.div {...reveal} className="rounded-[2rem] border border-white bg-white/70 px-6 py-8 text-center shadow-[0_30px_70px_-50px_rgba(118,81,165,0.7)] sm:px-10">
            <p className="font-hand text-2xl text-her-deep">And all the little things…</p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-ink text-balance sm:text-3xl">
              A dream jar, future letters, a garden that grows with you.
            </h2>
            <ul className="mt-6 flex flex-wrap justify-center gap-2.5">
              {littleThings.map((thing) => (
                <li
                  key={thing.label}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-sm font-extrabold text-ink"
                >
                  <thing.icon className="size-4 text-her" aria-hidden /> {thing.label}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-20 sm:pb-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <motion.div {...reveal} className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-her-soft via-lav to-mine-soft px-6 py-12 text-center sm:px-12">
            <Heart className="absolute -top-4 -left-3 size-24 rotate-[-14deg] text-white/60" fill="currentColor" aria-hidden />
            <Heart className="absolute -right-4 -bottom-5 size-28 rotate-[12deg] text-white/50" fill="currentColor" aria-hidden />
            <p className="relative font-hand text-2xl text-purple-deep">Ready when you are</p>
            <h2 className="relative mx-auto mt-1 max-w-xl text-3xl font-black tracking-tight text-ink text-balance sm:text-4xl">
              Take your first little step today.
            </h2>
            <p className="relative mx-auto mt-3 max-w-lg text-sm text-ink/70 text-pretty sm:text-base">
              Create your account, write down one dream, and invite your favourite person when you are ready. No pressure — you can do this solo too.
            </p>
            <div className="relative mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/signup"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-her px-7 text-base font-extrabold text-white shadow-[0_18px_34px_-16px_rgba(244,91,154,0.95)] transition-transform hover:bg-her/90 active:scale-[0.98]"
              >
                Get Started <ArrowRight className="size-[18px]" aria-hidden />
              </Link>
              <Link
                href="/login"
                className="inline-flex h-12 items-center rounded-full border border-white bg-white/85 px-7 text-base font-extrabold text-ink transition-colors hover:bg-white active:scale-[0.98]"
              >
                I already have an account
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  )
}
