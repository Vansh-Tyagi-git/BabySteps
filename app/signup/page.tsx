'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, Check, Eye, EyeOff, Heart, Loader2, Lock, Mail, User } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { AuthLayout, authCardClass, authInputClass } from '@/components/auth/AuthLayout'
import { primaryButton } from '@/components/shared/ui'
import { signupWithBackend } from '@/lib/api'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'
import { signupSchema, type SignupValues } from '@/lib/validations'

export default function SignupPage() {
  const router = useRouter()
  const { applyBackendAuth, toast } = useApp()
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const form = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', acceptTerms: true },
  })
  const password = form.watch('password') ?? ''
  const rules = [
    { label: '8+ characters', met: password.length >= 8 },
    { label: 'One letter', met: /[A-Za-z]/.test(password) },
    { label: 'One number', met: /[0-9]/.test(password) },
  ]

  const onSubmit = async (values: SignupValues) => {
    form.clearErrors('root')
    setSubmitting(true)
    try {
      const auth = await signupWithBackend(values.name, values.email, values.password)
      const result = applyBackendAuth(auth)
      const firstName = auth.user.nickname || values.name.trim().split(' ')[0]
      toast(`Welcome to babysteps, ${firstName}!`, 'success')
      router.push(result.redirect ?? '/connect')
    } catch (err) {
      setSubmitting(false)
      form.setError('root', {
        message: err instanceof Error ? err.message : 'Something went wrong. Please try again.',
      })
    }
  }

  const errors = form.formState.errors

  return (
    <AuthLayout>
      <div className={authCardClass}>
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 font-hand text-2xl text-her-deep">
            <Heart className="size-5 -rotate-12 text-her" fill="currentColor" aria-hidden />
            Your little universe starts here
          </span>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-ink text-balance sm:text-3xl">Create your account</h1>
          <p className="mt-2 text-sm text-muted-foreground text-pretty">One account for you. Connect a partner whenever you are ready.</p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="signup-name" className="mb-1.5 block text-sm font-extrabold text-ink">
              Full name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-purple/70" aria-hidden />
              <input
                id="signup-name"
                autoComplete="name"
                {...form.register('name')}
                placeholder="e.g. Vansh Sharma"
                className={authInputClass}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'signup-name-error' : undefined}
              />
            </div>
            {errors.name && (
              <p id="signup-name-error" className="mt-1.5 text-xs font-semibold text-destructive">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="signup-email" className="mb-1.5 block text-sm font-extrabold text-ink">
              Email address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-purple/70" aria-hidden />
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                {...form.register('email')}
                placeholder="you@example.com"
                className={authInputClass}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'signup-email-error' : undefined}
              />
            </div>
            {errors.email && (
              <p id="signup-email-error" className="mt-1.5 text-xs font-semibold text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="signup-password" className="mb-1.5 block text-sm font-extrabold text-ink">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-purple/70" aria-hidden />
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                {...form.register('password')}
                placeholder="Create a password"
                className={cn(authInputClass, 'pr-12')}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'signup-password-error' : undefined}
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
            <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Password requirements">
              {rules.map((rule) => (
                <li
                  key={rule.label}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold',
                    rule.met ? 'bg-us-soft text-us-deep' : 'bg-muted text-muted-foreground',
                  )}
                >
                  <Check className="size-3" aria-hidden /> {rule.label}
                </li>
              ))}
            </ul>
            {errors.password && (
              <p id="signup-password-error" className="mt-1.5 text-xs font-semibold text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="signup-confirm" className="mb-1.5 block text-sm font-extrabold text-ink">
              Confirm password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-purple/70" aria-hidden />
              <input
                id="signup-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                {...form.register('confirmPassword')}
                placeholder="Type it once more"
                className={authInputClass}
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={errors.confirmPassword ? 'signup-confirm-error' : undefined}
              />
            </div>
            {errors.confirmPassword && (
              <p id="signup-confirm-error" className="mt-1.5 text-xs font-semibold text-destructive">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <div>
            <label className="flex cursor-pointer items-start gap-2.5 text-sm font-bold text-ink">
              <input type="checkbox" {...form.register('acceptTerms')} className="mt-0.5 size-4.5 rounded accent-[#f45b9a]" aria-invalid={Boolean(errors.acceptTerms)} />
              <span>
                I agree to the <span className="font-extrabold text-her-deep underline decoration-her/40 underline-offset-2">Terms</span> and{' '}
                <span className="font-extrabold text-her-deep underline decoration-her/40 underline-offset-2">Privacy Policy</span>.
              </span>
            </label>
            {errors.acceptTerms && <p className="mt-1.5 text-xs font-semibold text-destructive">{errors.acceptTerms.message}</p>}
          </div>

          {errors.root && (
            <p role="alert" className="rounded-xl bg-destructive/10 px-3.5 py-2.5 text-xs font-bold text-destructive">
              {errors.root.message}
            </p>
          )}

          <button type="submit" disabled={submitting} className={cn(primaryButton, 'h-12 w-full text-base')}>
            {submitting ? (
              <>
                <Loader2 className="size-5 animate-spin" aria-hidden /> Creating your space…
              </>
            ) : (
              <>
                Create Account <ArrowRight className="size-[18px]" aria-hidden />
              </>
            )}
          </button>
        </form>

        <p className="mt-4 rounded-xl bg-lav-soft px-3.5 py-2.5 text-center text-[11px] leading-relaxed font-semibold text-purple-deep">
          Demo note: this account is stored in your browser only. No email is sent and no real authentication has happened yet.
        </p>

        <p className="mt-4 text-center text-sm font-bold text-ink/75">
          Already have an account?{' '}
          <Link href="/login" className="font-extrabold text-her-deep hover:underline">
            Log In
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
