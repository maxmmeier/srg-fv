import { isValid as isValidIban } from 'iban';
import { z } from 'zod';
import { formatIban } from '../helper/iban';
import { isDrawableSignature } from '../helper/signature';

// 50 characters is the size of the database columns
const optionalText = z.string().trim().max(50).optional().nullable();
const requiredText = z.string().trim().min(1).max(50);

const signatureSchema = z
  .string()
  .refine(isDrawableSignature, { error: 'not a valid JPEG signature' });

// The app sends the date as "2000-12-31 00:00:00"
const dateOfBirthSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2} 00:00:00$/)
  .transform((value) => value.slice(0, 10))
  .pipe(z.iso.date())
  .refine(
    (value) => {
      const latest = new Date();
      latest.setFullYear(latest.getFullYear() - 10);

      return value >= '1900-01-01' && new Date(value) < latest;
    },
    { error: 'not a plausible date of birth' },
  );

const accountHolderFields = [
  'lastNameSepa',
  'firstNameSepa',
  'streetSepa',
  'zipSepa',
  'citySepa',
] as const;

const membershipFields = {
  lastName: requiredText,
  firstName: requiredText,
  email: z.string().trim().pipe(z.email().max(50)),
  dateOfBirth: dateOfBirthSchema,
  street: requiredText,
  zip: z
    .string()
    .trim()
    .regex(/^\d{5}$/),
  city: requiredText,
  isMemberNotAccountHolder: z.boolean(),
  lastNameSepa: optionalText,
  firstNameSepa: optionalText,
  streetSepa: optionalText,
  zipSepa: optionalText,
  citySepa: optionalText,
  bank: requiredText,
  bic: requiredText,
  iban: z
    .string()
    .max(50)
    .refine((value) => isValidIban(value), { error: 'not a valid IBAN' })
    .transform(formatIban),
  mandate: requiredText,
};

type AccountHolder = { isMemberNotAccountHolder: boolean } & {
  [field in (typeof accountHolderFields)[number]]?: string | null;
};

function checkAccountHolder(data: AccountHolder, context: z.RefinementCtx) {
  if (!data.isMemberNotAccountHolder) return;

  for (const field of accountHolderFields) {
    if (!data[field]) {
      context.addIssue({
        code: 'custom',
        path: [field],
        message: 'required for a different account holder',
      });
    }
  }
}

export const applyMembershipOptionsSchema = z
  .object({
    ...membershipFields,
    memberSignature: signatureSchema,
    sepaSignature: signatureSchema,
  })
  .superRefine(checkAccountHolder);

// For admins, who can neither enter nor edit the signatures
export const membershipDataSchema = z
  .object(membershipFields)
  .superRefine(checkAccountHolder);

export const updateMembershipSchema = z
  .object({
    ...membershipFields,
    // True if the admin was warned that saving deletes the signatures
    mayDeleteSignatures: z.boolean().default(false),
  })
  .superRefine(checkAccountHolder);

const tokenSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/);

// For links that were sent by email
export const tokenOptionsSchema = z.object({ token: tokenSchema });

export const signMembershipOptionsSchema = z.object({
  token: tokenSchema,
  memberSignature: signatureSchema,
  sepaSignature: signatureSchema,
});

export const getMembershipPdfOptionsSchema = z.object({
  id: z.number(),
});
