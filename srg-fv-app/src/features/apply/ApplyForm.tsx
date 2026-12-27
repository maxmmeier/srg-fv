import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ApplyMembershipOptions } from '@srg-fv/srg-fv-contract/applyMembershipOptions';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { FormTexField } from '../../shared/FormTextField';
import Grid from '@mui/material/Grid';
import { FormSignature } from '../../shared/FormSignature';
import { FormCheckbox } from '../../shared/FormCheckbox';
import { Button } from '../../shared/buttons/Button';
import * as z from 'zod';
import { formatIban, validateIban } from './Iban';

// Same limit as on the server
const maxLength = 50;

const accountHolderFields = [
  'lastNameSepa',
  'firstNameSepa',
  'streetSepa',
  'zipSepa',
  'citySepa',
] as const;

type Props = Readonly<{
  submit: () => void;
}>;

export function ApplyForm({ submit }: Props) {
  const { t } = useTranslation();
  const [error, setError] = useState<string | null>(null);

  type ApplyInput = z.infer<typeof ApplySchema>;

  const defaultValues: ApplyInput = {
    lastName: '',
    firstName: '',
    email: '',
    dateOfBirth: '',
    street: '',
    zip: '',
    city: '',
    memberSignature: '',
    isMemberNotAccountHolder: false,
    lastNameSepa: '',
    firstNameSepa: '',
    streetSepa: '',
    zipSepa: '',
    citySepa: '',
    bank: '',
    bic: '',
    iban: '',
    mandate: '',
    sepaSignature: '',
  };

  const tooLong = t('maxLengthFeedback', { max: maxLength });
  const requiredText = (feedback: string) =>
    z.string().trim().min(1, t(feedback)).max(maxLength, tooLong);

  const ApplySchema = z
    .object({
      lastName: requiredText('lastNameFeedback'),
      firstName: requiredText('firstNameFeedback'),
      email: z.email(t('emailFeedback')).max(maxLength, tooLong),
      dateOfBirth: z.iso.date(t('dateOfBirthFeedback')),
      street: requiredText('streetFeedback'),
      zip: z.string().regex(/^\d{5}$/, t('zipFeedback')),
      city: requiredText('cityFeedback'),
      memberSignature: z.string().min(1, t('signatureFeedback')),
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
      sepaSignature: z.string().min(1, t('signatureFeedback')),
    })
    .refine(
      (data) => !data.isMemberNotAccountHolder || data.lastNameSepa.length > 0,
      {
        error: t('lastNameFeedback'),
        path: ['lastNameSepa'],
      },
    )
    .refine(
      (data) => !data.isMemberNotAccountHolder || data.firstNameSepa.length > 0,
      {
        error: t('firstNameFeedback'),
        path: ['firstNameSepa'],
      },
    )
    .refine(
      (data) => !data.isMemberNotAccountHolder || data.streetSepa.length > 0,
      {
        error: t('streetFeedback'),
        path: ['streetSepa'],
      },
    )
    .refine(
      (data) => !data.isMemberNotAccountHolder || data.zipSepa.length > 0,
      {
        error: t('zipFeedback'),
        path: ['zipSepa'],
      },
    )
    .refine(
      (data) => !data.isMemberNotAccountHolder || data.citySepa.length > 0,
      {
        error: t('cityFeedback'),
        path: ['citySepa'],
      },
    )
    .superRefine((data, context) => {
      // Without a different account holder these fields are hidden
      if (!data.isMemberNotAccountHolder) return;

      for (const field of accountHolderFields) {
        if (data[field].length > maxLength) {
          context.addIssue({ code: 'custom', path: [field], message: tooLong });
        }
      }
    })
    .refine((data) => validateIban(data.iban), {
      error: t('ibanInvalidFeedback'),
      path: ['iban'],
    })
    .refine(
      (data) =>
        // Same lower bound as on the server, catches years like 0085
        data.dateOfBirth >= '1900-01-01' &&
        new Date(data.dateOfBirth) <
          new Date(new Date().setFullYear(new Date().getFullYear() - 10)),
      {
        error: t('dateOfBirthFeedback'),
        path: ['dateOfBirth'],
      },
    );

  const { register, control, handleSubmit, reset, watch, setValue, formState } =
    useForm<ApplyInput>({
      defaultValues: defaultValues,
      resolver: zodResolver(ApplySchema),
    });

  const showSepa = watch('isMemberNotAccountHolder', true);

  const onSubmit = useCallback(async (data: ApplyInput) => {
    const accountHolder = data.isMemberNotAccountHolder ? data : undefined;
    const result: ApplyMembershipOptions = {
      lastName: data.lastName,
      firstName: data.firstName,
      email: data.email,
      dateOfBirth: new Date(`${data.dateOfBirth}`)
        .toISOString()
        .slice(0, 19)
        .replace('T', ' '),
      street: data.street,
      zip: data.zip,
      city: data.city,
      memberSignature: data.memberSignature,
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
      sepaSignature: data.sepaSignature,
    };

    setError(null);
    try {
      await axios.post(
        import.meta.env.VITE_BACKEND_URL + 'membership/apply',
        result,
      );
    } catch (error) {
      const isLimited =
        axios.isAxiosError(error) && error.response?.status === 429;
      setError(isLimited ? 'applyTooMany' : 'applyFailed');
      return;
    }
    reset(defaultValues);
    submit();
  }, []);

  return (
    <form onSubmit={handleSubmit(onSubmit, (data) => console.warn(data))}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <Typography>{t('applyForMembershipIntro')}</Typography>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name='lastName'
            control={control}
            render={(field) => (
              <FormTexField
                {...register(field.field.name)}
                fieldName={field.field.name}
                fieldState={field.fieldState}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name='firstName'
            control={control}
            render={(field) => (
              <FormTexField
                {...register(field.field.name)}
                fieldName={field.field.name}
                fieldState={field.fieldState}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name='email'
            control={control}
            render={(field) => (
              <FormTexField
                {...register(field.field.name)}
                fieldName={field.field.name}
                fieldState={field.fieldState}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name='dateOfBirth'
            control={control}
            render={(field) => (
              <FormTexField
                {...register(field.field.name)}
                fieldName={field.field.name}
                fieldState={field.fieldState}
                type='date'
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name='street'
            control={control}
            render={(field) => (
              <FormTexField
                {...register(field.field.name)}
                fieldName={field.field.name}
                fieldState={field.fieldState}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Controller
            name='zip'
            control={control}
            render={(field) => (
              <FormTexField
                {...register(field.field.name)}
                fieldName={field.field.name}
                fieldState={field.fieldState}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Controller
            name='city'
            control={control}
            render={(field) => (
              <FormTexField
                {...register(field.field.name)}
                fieldName={field.field.name}
                fieldState={field.fieldState}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 12 }}>
          <Controller
            name='memberSignature'
            control={control}
            render={(field) => (
              <FormSignature
                {...register(field.field.name)}
                fieldName={field.field.name}
                fieldState={field.fieldState}
                setValue={(value: string) => setValue(field.field.name, value)}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Typography variant='h6' sx={{ marginBottom: 1 }}>
            {t('Sepa')}
          </Typography>

          <Typography>{t('SepaIntro')}</Typography>
          <Typography variant='subtitle1'>{t('SepaNotice')}</Typography>
          <Typography variant='subtitle2' sx={{ fontWeight: 'bold' }}>
            {t('SepaInfos')}
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, md: 12 }}>
          <Controller
            name='isMemberNotAccountHolder'
            control={control}
            render={(field) => (
              <FormCheckbox
                {...register(field.field.name)}
                fieldName={field.field.name}
                fieldState={field.fieldState}
              />
            )}
          />
        </Grid>

        {showSepa ? (
          <>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name='lastNameSepa'
                control={control}
                render={(field) => (
                  <FormTexField
                    {...register(field.field.name)}
                    fieldName={field.field.name}
                    fieldState={field.fieldState}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name='firstNameSepa'
                control={control}
                render={(field) => (
                  <FormTexField
                    {...register(field.field.name)}
                    fieldName={field.field.name}
                    fieldState={field.fieldState}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name='streetSepa'
                control={control}
                render={(field) => (
                  <FormTexField
                    {...register(field.field.name)}
                    fieldName={field.field.name}
                    fieldState={field.fieldState}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <Controller
                name='zipSepa'
                control={control}
                render={(field) => (
                  <FormTexField
                    {...register(field.field.name)}
                    fieldName={field.field.name}
                    fieldState={field.fieldState}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <Controller
                name='citySepa'
                control={control}
                render={(field) => (
                  <FormTexField
                    {...register(field.field.name)}
                    fieldName={field.field.name}
                    fieldState={field.fieldState}
                  />
                )}
              />
            </Grid>
          </>
        ) : (
          <></>
        )}

        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name='bank'
            control={control}
            render={(field) => (
              <FormTexField
                {...register(field.field.name)}
                fieldName={field.field.name}
                fieldState={field.fieldState}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name='bic'
            control={control}
            render={(field) => (
              <FormTexField
                {...register(field.field.name)}
                fieldName={field.field.name}
                fieldState={field.fieldState}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name='iban'
            control={control}
            render={(field) => (
              <FormTexField
                {...register(field.field.name)}
                fieldName={field.field.name}
                fieldState={field.fieldState}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name='mandate'
            control={control}
            render={(field) => (
              <FormTexField
                {...register(field.field.name)}
                fieldName={field.field.name}
                fieldState={field.fieldState}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 12 }}>
          <Controller
            name='sepaSignature'
            control={control}
            render={(field) => (
              <FormSignature
                {...register(field.field.name)}
                fieldName={field.field.name}
                fieldState={field.fieldState}
                setValue={(value: string) => setValue(field.field.name, value)}
              />
            )}
          />
        </Grid>
      </Grid>

      {error && (
        <Alert severity='error' sx={{ marginTop: 2 }}>
          {t(error)}
        </Alert>
      )}

      <Button
        variant='contained'
        color='primary'
        type='submit'
        disabled={formState.isSubmitting}
        sx={{ float: 'right', marginTop: 2 }}>
        {t('submit')}
      </Button>
    </form>
  );
}
