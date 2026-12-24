import type { PartnerPronouns, PartnerState } from '@/lib/types'

type ChosenPronouns = Exclude<PartnerPronouns, ''>

export const PARTNER_PRONOUN_OPTIONS: { value: ChosenPronouns; label: string }[] = [
  { value: 'she/her', label: 'She / Her' },
  { value: 'he/him', label: 'He / Him' },
  { value: 'they/them', label: 'They / Them' },
]

const POSSESSIVE: Record<ChosenPronouns, string> = {
  'she/her': 'Her',
  'he/him': 'His',
  'they/them': 'Their',
}

export function partnerPronounLabel(pronouns: PartnerPronouns | undefined): string | null {
  if (!pronouns) return null
  return PARTNER_PRONOUN_OPTIONS.find((option) => option.value === pronouns)?.label ?? null
}

export function partnerPossessive(pronouns: PartnerPronouns | undefined): string | null {
  if (!pronouns) return null
  return POSSESSIVE[pronouns] ?? null
}

export function partnerGoalsTitle(partner: Pick<PartnerState, 'pronouns' | 'nickname' | 'name'>): string {
  const possessive = partnerPossessive(partner.pronouns)
  if (possessive) return `${possessive} Goals`

  const name = partner.nickname.trim() || partner.name.trim()
  return name ? `${name}’s Goals` : 'Partner’s Goals'
}
