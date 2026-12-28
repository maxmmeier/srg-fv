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
import { createApplySchema, toMembershipData } from './membershipSchema';

type ApplyInput = z.infer<ReturnType<typeof createApplySchema>>;

type Props = Readonly<{
  submit: () => void;
}>;

export function ApplyForm({ submit }: Props) {
  const { t } = useTranslation();
  const [error, setError] = useState<string | null>(null);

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

  const { register, control, handleSubmit, reset, watch, setValue, formState } =
    useForm<ApplyInput>({
      defaultValues: defaultValues,
      resolver: zodResolver(createApplySchema(t)),
    });

  const showSepa = watch('isMemberNotAccountHolder', true);

  const onSubmit = useCallback(async (data: ApplyInput) => {
    const result: ApplyMembershipOptions = {
      ...toMembershipData(data),
      memberSignature: data.memberSignature,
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
