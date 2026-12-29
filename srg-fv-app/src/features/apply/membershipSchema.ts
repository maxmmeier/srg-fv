import { ApplyMembershipOptions } from '@srg-fv/srg-fv-contract/applyMembershipOptions';
import { TFunction } from 'i18next';
import * as z from 'zod';
import { formatIban, validateIban } from './Iban';

// Same limit as on the server
const maxLength = 50;

const accountHolderFeedback = {
  lastNameSepa: 'lastNameFeedback',
  firstNameSepa: 'firstNameFeedback',
  streetSepa: 'streetFeedback',
  zipSepa: 'zipFeedback',
  citySepa: 'cityFeedback',
} as const;

const accountHolderFields = Object.keys(
  accountHolderFeedback,
) as (keyof typeof accountHolderFeedback)[];

// Everything except the signatures, which cannot be edited later
export type MembershipData = Omit<
  ApplyMembershipOptions,
  'memberSignature' | 'sepaSignature'
>;

export type MembershipInput = z.infer<
  z.ZodObject<ReturnType<typeof createFields>>
>;

function createFields(t: TFunction) {
  const tooLong = t('maxLengthFeedback', { max: maxLength });
  const requiredText = (feedback: string) =>
    z.string().trim().min(1, t(feedback)).max(maxLength, tooLong);

  return {
    lastName: requiredText('lastNameFeedback'),
    firstName: requiredText('firstNameFeedback'),
    email: z
      .string()
      .trim()
      .pipe(z.email(t('emailFeedback')).max(maxLength, tooLong)),
    dateOfBirth: z.iso.date(t('dateOfBirthFeedback')),
    street: requiredText('streetFeedback'),
    zip: z
      .string()
      .trim()
      .regex(/^\d{5}$/, t('zipFeedback')),
    city: requiredText('cityFeedback'),
    isMemberNotAccountHolder: z.boolean(),
    lastNameSepa: z.string().trim(),
    firstNameSepa: z.string().trim(),
    streetSepa: z.string().trim(),
    zipSepa: z.string().trim(),
    citySepa: z.string().trim(),
    bank: requiredText('bankFeedback'),
    bic: requiredText('bicFeedback'),
    iban: z.string().min(1, t('ibanFeedback')),
    mandate: requiredText('mandateFeedback'),
  };
}

// Rules that zod cannot check on a single field
function createCheck(t: TFunction) {
  return (data: MembershipInput, context: z.RefinementCtx) => {
    const addIssue = (field: keyof MembershipInput, message: string) =>
      context.addIssue({ code: 'custom', path: [field], message });

    // Without a different account holder these fields are hidden
    if (data.isMemberNotAccountHolder) {
      for (const field of accountHolderFields) {
        if (data[field].length === 0) {
          addIssue(field, t(accountHolderFeedback[field]));
        } else if (data[field].length > maxLength) {
          addIssue(field, t('maxLengthFeedback', { max: maxLength }));
        }
      }
    }

    if (!validateIban(data.iban)) addIssue('iban', t('ibanInvalidFeedback'));

    const latest = new Date();
    latest.setFullYear(latest.getFullYear() - 10);

    // Same lower bound as on the server, catches years like 0085
    if (
      data.dateOfBirth < '1900-01-01' ||
      !(new Date(data.dateOfBirth) < latest)
    ) {
      addIssue('dateOfBirth', t('dateOfBirthFeedback'));
    }
  };
}

export function createMembershipSchema(t: TFunction) {
  return z.object(createFields(t)).superRefine(createCheck(t));
}

export function createApplySchema(t: TFunction) {
  return z
    .object({
      ...createFields(t),
      memberSignature: z.string().min(1, t('signatureFeedback')),
      sepaSignature: z.string().min(1, t('signatureFeedback')),
    })
    .superRefine(createCheck(t));
}

// Converts the form input to what the server expects
export function toMembershipData(data: MembershipInput): MembershipData {
  const accountHolder = data.isMemberNotAccountHolder ? data : undefined;

  return {
    lastName: data.lastName,
    firstName: data.firstName,
    email: data.email,
    dateOfBirth: new Date(data.dateOfBirth)
      .toISOString()
      .slice(0, 19)
      .replace('T', ' '),
    street: data.street,
    zip: data.zip,
    city: data.city,
    isMemberNotAccountHolder: data.isMemberNotAccountHolder,
    lastNameSepa: accountHolder?.lastNameSepa,
    firstNameSepa: accountHolder?.firstNameSepa,
    streetSepa: accountHolder?.streetSepa,
    zipSepa: accountHolder?.zipSepa,
    citySepa: accountHolder?.citySepa,
    bank: data.bank,
    bic: data.bic,
    iban: formatIban(data.iban),
    mandate: data.mandate,
  };
}
