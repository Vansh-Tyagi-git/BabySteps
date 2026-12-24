import { z } from 'zod'
import { PARTNER_PRONOUNS } from '@/lib/types'

export const emailField = z
  .string()
  .trim()
  .min(1, 'Please enter your email address')
  .email('That email doesn’t look right. Try name@example.com')

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(6, 'Password must be at least 6 characters'),
  remember: z.boolean().optional(),
})
export type LoginValues = z.infer<typeof loginSchema>

export const signupSchema = z
  .object({
    name: z.string().trim().min(2, 'Please tell us your name'),
    email: emailField,
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    acceptTerms: z.literal(true, { message: 'Please accept the Terms and Privacy Policy' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords don’t match yet',
    path: ['confirmPassword'],
  })
export type SignupValues = z.infer<typeof signupSchema>

export const resetPasswordSchema = z.object({ email: emailField })
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>

export const connectPartnerSchema = z.object({
  partnerEmail: emailField,
  nickname: z
    .string()
    .trim()
    .min(2, 'Give your partner a cute name (2+ characters)')
    .max(24, 'Keep nicknames short and sweet (24 characters max)'),
  pronouns: z.enum(PARTNER_PRONOUNS),
})
export type ConnectPartnerValues = z.infer<typeof connectPartnerSchema>

export const GOAL_CATEGORIES = [
  'education',
  'career',
  'fitness',
  'finance',
  'travel',
  'personal',
  'relationships',
  'hobbies',
  'custom',
] as const

export const goalSchema = z.object({
  title: z.string().trim().min(3, 'Give your goal a clear title').max(80, 'Keep the title under 80 characters'),
  description: z.string().trim().max(400, 'Keep it under 400 characters').optional().default(''),
  category: z.enum(GOAL_CATEGORIES),
  deadline: z.string().min(1, 'Pick a target date'),
  priority: z.enum(['low', 'medium', 'high']),
  visibility: z.enum(['private', 'shared']),
  milestones: z
    .array(z.object({ title: z.string().trim() }))
    .max(12, 'Up to 12 milestones')
    .optional()
    .default([]),
})
export type GoalValues = z.infer<typeof goalSchema>

export const taskSchema = z.object({
  title: z.string().trim().min(2, 'What do you want to get done?').max(90, 'Keep it under 90 characters'),
  priority: z.enum(['low', 'medium', 'high']),
  dueDate: z.string().min(1, 'Pick a date'),
  category: z.string().trim().max(30).optional().default('Personal'),
  recurring: z.enum(['none', 'daily', 'weekly']),
  reminder: z.string().optional().default(''),
  subtasks: z.array(z.object({ title: z.string().trim().min(1) })).max(10).optional().default([]),
})
export type TaskValues = z.infer<typeof taskSchema>

export const betSchema = z.object({
  title: z.string().trim().min(3, 'Name your challenge').max(80),
  description: z.string().trim().max(300).optional().default(''),
  challenger: z.enum(['me', 'partner']),
  target: z.enum(['me', 'partner']),
  deadline: z.string().min(1, 'Pick a deadline'),
  reward: z.string().trim().min(2, 'Agree on a friendly reward'),
  proofRequired: z.boolean().optional().default(false),
  proofNote: z.string().trim().max(200).optional().default(''),
  notes: z.string().trim().max(200).optional().default(''),
})
export type BetValues = z.infer<typeof betSchema>

export const eventSchema = z.object({
  title: z.string().trim().min(2, 'Add a title').max(60),
  date: z.string().min(1, 'Pick a date'),
  time: z.string().optional().default(''),
  type: z.enum(['mine', 'partner', 'shared', 'date']),
  note: z.string().trim().max(160).optional().default(''),
})
export type EventValues = z.infer<typeof eventSchema>

export const passwordChangeSchema = z
  .object({
    current: z.string().min(1, 'Enter your current password'),
    next: z
      .string()
      .min(8, 'Use at least 8 characters')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirm: z.string().min(1, 'Confirm your new password'),
  })
  .refine((data) => data.next === data.confirm, {
    message: 'New passwords don’t match',
    path: ['confirm'],
  })
export type PasswordChangeValues = z.infer<typeof passwordChangeSchema>
