'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Eye, EyeOff, Heart, Loader2, Lock, Mail, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { AuthLayout, authCardClass, authInputClass } from '@/components/auth/AuthLayout'
import { primaryButton } from '@/components/shared/ui'
import { loginWithBackend } from '@/lib/api'
import { DEMO_EMAIL, DEMO_PASSWORD } from '@/lib/mock-data'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'
import { loginSchema, resetPasswordSchema, type LoginValues, type ResetPasswordValues } from '@/lib/validations'

export default function LoginPage() {
  const router = useRouter()
  const { applyBackendAuth, demoLogin, state, toast } = useApp()
  const [mode, setMode] = useState<'login' | 'reset'>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [googleNotice, setGoogleNotice] = useState(false)
  const [resetSent, setResetSent] = useState<string | null>(null)

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: true },
  })
  const resetForm = useForm<ResetPasswordValues>({ resolver: zodResolver(resetPasswordSchema), defaultValues: { email: '' } })

  const onLogin = async (values: LoginValues) => {
    form.clearErrors('root')
    setSubmitting(true)
    try {
      const auth = await loginWithBackend(values.email, values.password)
      const result = applyBackendAuth(auth)
      toast('Welcome back! Your little universe is ready.', 'success')
      router.push(result.redirect ?? '/dashboard')
    } catch (err) {
      setSubmitting(false)
      form.setError('root', {
        message: err instanceof Error ? err.message : 'Invalid email or password.',
      })
    }
  }

  const onDemo = () => {
    setSubmitting(true)
    form.clearErrors('root')
    window.setTimeout(() => {
      const result = demoLogin()
      toast(`Signed in as ${state.profile.name} (demo account).`, 'success')
      router.push(result.redirect ?? '/dashboard')
    }, 450)
  }

  const onReset = (values: ResetPasswordValues) => {
    setResetSent(values.email.trim())
  }

  return (
    <AuthLayout>
      <AnimatePresence mode="wait">
        {mode === 'login' ? (
          <motion.div
            key="login"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className={authCardClass}
          >
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 font-hand text-2xl text-her-deep">
                <Heart className="size-5 -rotate-12 text-her" fill="currentColor" aria-hidden />
                Welcome back!
              </span>
              <h1 className="mt-1 text-2xl font-black tracking-tight text-ink text-balance sm:text-3xl">Log in to continue your journey together</h1>
            </div>

            <div className="mt-5 rounded-2xl border border-mine/40 bg-mine-soft/70 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-mine-deep">
                <Sparkles className="size-3.5" aria-hidden /> Want to look around first?
              </p>
              <p className="mt-1 text-xs leading-relaxed font-semibold text-mine-deep/85">
                This is a front-end demo. The sample account is <span className="font-extrabold">{DEMO_EMAIL}</span> with the password{' '}
                <span className="font-extrabold">{DEMO_PASSWORD}</span>.
              </p>
              <button
                type="button"
                onClick={() => {
                  form.setValue('email', DEMO_EMAIL)
                  form.setValue('password', DEMO_PASSWORD)
                }}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-mine-deep shadow-sm transition-colors hover:bg-mine-soft"
              >
                Fill demo details
              </button>
            </div>

            <form onSubmit={form.handleSubmit(onLogin)} className="mt-5 space-y-4" noValidate>
              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-sm font-extrabold text-ink">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-purple/70" aria-hidden />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    {...form.register('email')}
                    placeholder="you@example.com"
                    className={authInputClass}
                    aria-invalid={Boolean(form.formState.errors.email)}
                    aria-describedby={form.formState.errors.email ? 'login-email-error' : undefined}
                  />
                </div>
                {form.formState.errors.email && (
                  <p id="login-email-error" className="mt-1.5 text-xs font-semibold text-destructive">
                    {form.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="login-password" className="mb-1.5 block text-sm font-extrabold text-ink">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-purple/70" aria-hidden />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    {...form.register('password')}
                    placeholder="Your secret password"
                    className={cn(authInputClass, 'pr-12')}
                    aria-invalid={Boolean(form.formState.errors.password)}
                    aria-describedby={form.formState.errors.password ? 'login-password-error' : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((show) => !show)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute top-1/2 right-3 grid size-8 -translate-y-1/2 place-items-center rounded-full text-purple/70 transition-colors hover:bg-lav-soft hover:text-purple-deep"
                  >
                    {showPassword ? <EyeOff className="size-[18px]" aria-hidden /> : <Eye className="size-[18px]" aria-hidden />}
                  </button>
                </div>
                {form.formState.errors.password && (
                  <p id="login-password-error" className="mt-1.5 text-xs font-semibold text-destructive">
                    {form.formState.errors.password.message}
                  </p>
                )}
              </div>

              {form.formState.errors.root && (
                <p role="alert" className="rounded-xl bg-destructive/10 px-3.5 py-2.5 text-xs font-bold text-destructive">
                  {form.formState.errors.root.message}
                </p>
              )}

              <div className="flex items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-ink">
                  <input type="checkbox" {...form.register('remember')} className="size-4.5 rounded accent-[#f45b9a]" />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode('reset')
                    setResetSent(null)
                  }}
                  className="text-sm font-extrabold text-her-deep hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              <button type="submit" disabled={submitting} className={cn(primaryButton, 'h-12 w-full text-base')}>
                {submitting ? (
                  <>
                    <Loader2 className="size-5 animate-spin" aria-hidden /> Opening your universe…
                  </>
                ) : (
                  <>
                    Log In <ArrowRight className="size-[18px]" aria-hidden />
                  </>
                )}
              </button>

              <div className="flex items-center gap-3 py-1">
                <span className="h-px flex-1 bg-border" />
                <span className="text-xs font-bold text-muted-foreground">or</span>
                <span className="h-px flex-1 bg-border" />
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setGoogleNotice(true)}
                  className="flex h-12 w-full items-center justify-center gap-2.5 rounded-full border border-border bg-white text-sm font-extrabold text-ink transition-colors hover:bg-muted"
                >
                  <span className="grid size-5 place-items-center rounded-full bg-gradient-to-br from-[#4285f4] via-[#34a853] to-[#fbbc05] text-[11px] font-black text-white" aria-hidden>
                    G
                  </span>
                  Continue with Google
                  <span className="rounded-full bg-lav-soft px-2 py-0.5 text-[10px] font-extrabold text-purple-deep">Demo</span>
                </button>
                <AnimatePresence>
                  {googleNotice && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden text-center text-xs font-semibold text-muted-foreground"
                    >
                      <span className="mt-2 block">Google sign-in is not connected in this demo. It becomes available once Supabase Auth is configured — for now, use email or the demo account.</span>
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </form>

            <p className="mt-5 text-center text-sm font-bold text-ink/75">
              Don&apos;t have an account?{' '}
              <Link href="/signup" className="inline-flex items-center gap-1 font-extrabold text-her-deep hover:underline">
                Sign Up <Heart className="size-3.5" fill="currentColor" aria-hidden />
              </Link>
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="reset"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className={authCardClass}
          >
            <span className="inline-flex items-center gap-1.5 font-hand text-2xl text-her-deep">
              <Lock className="size-5 text-her" aria-hidden /> Little memory slip?
            </span>
            <h1 className="mt-1 text-2xl font-black tracking-tight text-ink sm:text-3xl">Reset your password</h1>
            <p className="mt-2 text-sm text-muted-foreground text-pretty">
              Enter the email you signed up with and we&apos;ll show you what happens next.
            </p>

            {resetSent ? (
              <div className="mt-6 rounded-2xl border border-us-bar/60 bg-us-soft p-4">
                <p className="text-sm font-extrabold text-us-deep">Reset request noted for {resetSent}</p>
                <p className="mt-1.5 text-xs leading-relaxed font-semibold text-us-deep/85">
                  This is a demo, so no email is actually sent. Once the backend is connected, a secure reset link will be emailed to this address and expire after 30 minutes.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login')
                    setResetSent(null)
                  }}
                  className={cn(primaryButton, 'mt-4 h-11 w-full')}
                >
                  Back to log in
                </button>
              </div>
            ) : (
              <form onSubmit={resetForm.handleSubmit(onReset)} className="mt-6 space-y-4" noValidate>
                <div>
                  <label htmlFor="reset-email" className="mb-1.5 block text-sm font-extrabold text-ink">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-purple/70" aria-hidden />
                    <input
                      id="reset-email"
                      type="email"
                      autoComplete="email"
                      {...resetForm.register('email')}
                      placeholder="you@example.com"
                      className={authInputClass}
                      aria-invalid={Boolean(resetForm.formState.errors.email)}
                    />
                  </div>
                  {resetForm.formState.errors.email && (
                    <p className="mt-1.5 text-xs font-semibold text-destructive">{resetForm.formState.errors.email.message}</p>
                  )}
                </div>
                <button type="submit" className={cn(primaryButton, 'h-12 w-full text-base')}>
                  Send reset link
                </button>
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="w-full rounded-full py-2 text-sm font-extrabold text-purple-deep transition-colors hover:bg-lav-soft"
                >
                  Back to log in
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </AuthLayout>
  )
}
