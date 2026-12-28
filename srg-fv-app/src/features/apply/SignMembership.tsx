import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import * as z from 'zod';
import { Button } from '../../shared/buttons/Button';
import { FormSignature } from '../../shared/FormSignature';
import { associationDetails } from '../legal/associationDetails';
import { MembershipData } from './membershipSchema';

type Status = 'loading' | 'loadFailed' | 'open' | 'success' | 'invalid';

type SignatureInput = { memberSignature: string; sepaSignature: string };

function isInvalidLink(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 404;
}

// For members who were added by an admin, they get the link by email
export function SignMembership() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<Status>(token ? 'loading' : 'invalid');
  const [member, setMember] = useState<MembershipData | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  const signature = z.string().min(1, t('signatureFeedback'));
  const { register, control, handleSubmit, setValue, formState } =
    useForm<SignatureInput>({
      defaultValues: { memberSignature: '', sepaSignature: '' },
      resolver: zodResolver(
        z.object({ memberSignature: signature, sepaSignature: signature }),
      ),
    });

  useEffect(() => {
    if (!token) return;

    axios
      .post(import.meta.env.VITE_BACKEND_URL + 'membership/signature/view', {
        token,
      })
      .then((res) => {
        setMember(res.data as MembershipData);
        setStatus('open');
      })
      .catch((error) => {
        const isInvalid =
          isInvalidLink(error) ||
          // The token in the link is incomplete
          (axios.isAxiosError(error) && error.response?.status === 400);
        setStatus(isInvalid ? 'invalid' : 'loadFailed');
      });
  }, [token]);

  const onSubmit = async (data: SignatureInput) => {
    setHasFailed(false);
    try {
      await axios.post(
        import.meta.env.VITE_BACKEND_URL + 'membership/signature',
        { token, ...data },
      );
      setStatus('success');
    } catch (error) {
      if (isInvalidLink(error)) setStatus('invalid');
      else setHasFailed(true);
    }
  };

  const { email } = associationDetails;

  if (status === 'success') {
    return <Alert severity='success'>{t('signMembershipSuccess')}</Alert>;
  }
  if (status === 'invalid') {
    return (
      <Alert severity='error'>{t('signMembershipInvalid', { email })}</Alert>
    );
  }
  if (status === 'loadFailed') {
    return <Alert severity='error'>{t('signMembershipLoadFailed')}</Alert>;
  }
  if (!member) return null;

  const value = (label: string, text: string | null | undefined) => (
    <Grid size={{ xs: 12, md: 6 }}>
      <Typography variant='body2' color='textSecondary'>
        {t(label)}
      </Typography>
      <Typography sx={{ overflowWrap: 'anywhere' }}>{text}</Typography>
    </Grid>
  );

  const signatureField = (name: keyof SignatureInput) => (
    <Grid size={{ xs: 12 }}>
      <Controller
        name={name}
        control={control}
        render={({ fieldState }) => (
          <FormSignature
            {...register(name)}
            fieldName={name}
            fieldState={fieldState}
            // Removes the hint to sign as soon as there is a signature
            setValue={(image: string) =>
              setValue(name, image, { shouldValidate: formState.isSubmitted })
            }
          />
        )}
      />
    </Grid>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <Alert severity='info' sx={{ marginBottom: 2 }}>
            {t('signMembershipIntro', { email })}
          </Alert>
          <Typography>{t('applyForMembershipIntro')}</Typography>
        </Grid>

        {value('lastName', member.lastName)}
        {value('firstName', member.firstName)}
        {value('email', member.email)}
        {value(
          'dateOfBirth',
          new Date(member.dateOfBirth).toLocaleDateString('de-DE', {
            timeZone: 'UTC',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          }),
        )}
        {value('street', member.street)}
        {value('city', `${member.zip} ${member.city}`)}
        {signatureField('memberSignature')}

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

        {member.isMemberNotAccountHolder && (
          <>
            {value(
              'accountHolder',
              `${member.firstNameSepa} ${member.lastNameSepa}`,
            )}
            {value(
              'street',
              `${member.streetSepa}, ${member.zipSepa} ${member.citySepa}`,
            )}
          </>
        )}
        {value('bank', member.bank)}
        {value('bic', member.bic)}
        {value('iban', member.iban)}
        {value('mandate', member.mandate)}
        {signatureField('sepaSignature')}
      </Grid>

      {hasFailed && (
        <Alert severity='error' sx={{ marginTop: 2 }}>
          {t('signMembershipFailed')}
        </Alert>
      )}

      <Button
        variant='contained'
        color='primary'
        type='submit'
        disabled={formState.isSubmitting}
        sx={{ float: 'right', marginTop: 2 }}>
        {t('signMembershipSubmit')}
      </Button>
    </form>
  );
}
