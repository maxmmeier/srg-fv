import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import axios from 'axios';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { Button } from '../../shared/buttons/Button';

type Status = 'open' | 'sending' | 'success' | 'invalid' | 'failed';

// Needs a click on purpose: mail scanners open links automatically
export function ConfirmEmail() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<Status>(token ? 'open' : 'invalid');

  async function confirm() {
    setStatus('sending');
    try {
      await axios.post(
        import.meta.env.VITE_BACKEND_URL + 'membership/confirm',
        { token },
      );
      setStatus('success');
    } catch (error) {
      const code = axios.isAxiosError(error) ? error.response?.status : null;
      setStatus(code === 400 || code === 404 ? 'invalid' : 'failed');
    }
  }

  if (status === 'success') {
    return <Alert severity='success'>{t('confirmEmailSuccess')}</Alert>;
  }

  if (status === 'invalid') {
    return <Alert severity='error'>{t('confirmEmailInvalid')}</Alert>;
  }

  return (
    <>
      <Typography sx={{ marginBottom: 2 }}>{t('confirmEmailIntro')}</Typography>
      {status === 'failed' && (
        <Alert severity='error' sx={{ marginBottom: 2 }}>
          {t('confirmEmailFailed')}
        </Alert>
      )}
      <Button
        variant='contained'
        color='primary'
        disabled={status === 'sending'}
        onClick={confirm}>
        {t('confirmEmail')}
      </Button>
    </>
  );
}
