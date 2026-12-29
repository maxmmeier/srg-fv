import { zodResolver } from '@hookform/resolvers/zod';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import FormHelperText from '@mui/material/FormHelperText';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import 'altcha';
import 'altcha/i18n/de';
import type {} from 'altcha/types/react';
import axios from 'axios';
import { TFunction } from 'i18next';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import * as z from 'zod';
import { Button } from '../../shared/buttons/Button';
import { FormTexField } from '../../shared/FormTextField';

type ContactInput = z.infer<ReturnType<typeof createContactSchema>>;

// Same limits as on the server
function createContactSchema(t: TFunction) {
  const tooLong = (max: number) => t('maxLengthFeedback', { max });

  return z.object({
    contactName: z
      .string()
      .trim()
      .min(1, t('contactNameFeedback'))
      .max(100, tooLong(100)),
    email: z
      .string()
      .trim()
      .pipe(z.email(t('emailFeedback')).max(254, tooLong(254))),
    contactPhone: z
      .string()
      .trim()
      .max(30, tooLong(30))
      .regex(
        /^\(?\+?(?:[\s()/.-]*\d){5,20}[\s()/.-]*$/,
        t('contactPhoneFeedback'),
      ),
    contactMessage: z
      .string()
      .trim()
      .min(1, t('contactMessageFeedback'))
      .max(5000, tooLong(5000)),
    captcha: z.string().min(1, t('captchaFeedback')),
  });
}

const captchaConfiguration = JSON.stringify({
  // Otherwise it records mouse and scroll movements, which we do not need
  humanInteractionSignature: false,
});

// Only shows a button until somebody wants to use the form
export function ContactForm() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        variant='outlined'
        color='inherit'
        aria-expanded={isOpen}
        aria-controls='contact-form'
        endIcon={isOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        onClick={() => setIsOpen(!isOpen)}>
        {t('contactForm')}
      </Button>

      {/* Stays mounted once opened, so closing it does not delete the entries */}
      <Collapse id='contact-form' in={isOpen} mountOnEnter>
        <Box sx={{ paddingTop: 2 }}>
          <ContactFormFields />
        </Box>
      </Collapse>
    </>
  );
}

function ContactFormFields() {
  const { t } = useTranslation();
  const [error, setError] = useState<string | null>(null);
  const [isSent, setIsSent] = useState(false);

  const captcha = useRef<HTMLElementTagNameMap['altcha-widget']>(null);

  const { register, control, handleSubmit, setValue, formState } =
    useForm<ContactInput>({
      defaultValues: {
        contactName: '',
        email: '',
        contactPhone: '',
        contactMessage: '',
        captcha: '',
      },
      resolver: zodResolver(createContactSchema(t)),
    });

  useEffect(() => {
    const widget = captcha.current;

    // Also called when the solution expires, it is empty then
    const updateSolution = (event: Event) => {
      const { state, payload } = (event as CustomEvent).detail;
      const isVerified = state === 'verified';

      setValue('captcha', isVerified ? payload : '', {
        shouldValidate: isVerified,
      });
    };

    widget?.addEventListener('statechange', updateSolution);
    return () => widget?.removeEventListener('statechange', updateSolution);
  }, [setValue]);

  const onSubmit = async (data: ContactInput) => {
    setError(null);
    try {
      await axios.post(import.meta.env.VITE_BACKEND_URL + 'contact', {
        name: data.contactName,
        email: data.email,
        phone: data.contactPhone,
        message: data.contactMessage,
        altcha: data.captcha,
      });
      setIsSent(true);
    } catch (error) {
      const status = axios.isAxiosError(error) ? error.response?.status : null;

      if (status === 429) setError('contactTooMany');
      else if (status === 403) setError('captchaFailed');
      else setError('contactFailed');

      // Every solution can only be used once
      captcha.current?.reset();
    }
  };

  if (isSent) return <Alert severity='success'>{t('contactSuccess')}</Alert>;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack spacing={2} sx={{ maxWidth: 600 }}>
        <Controller
          name='contactName'
          control={control}
          render={(field) => (
            <FormTexField
              {...register(field.field.name)}
              fieldName={field.field.name}
              fieldState={field.fieldState}
            />
          )}
        />
        <Controller
          name='email'
          control={control}
          render={(field) => (
            <FormTexField
              {...register(field.field.name)}
              fieldName={field.field.name}
              fieldState={field.fieldState}
              type='email'
            />
          )}
        />
        <Controller
          name='contactPhone'
          control={control}
          render={(field) => (
            <FormTexField
              {...register(field.field.name)}
              fieldName={field.field.name}
              fieldState={field.fieldState}
              type='tel'
            />
          )}
        />
        <Controller
          name='contactMessage'
          control={control}
          render={(field) => (
            <FormTexField
              {...register(field.field.name)}
              fieldName={field.field.name}
              fieldState={field.fieldState}
              multiline
              minRows={4}
            />
          )}
        />

        <div>
          <altcha-widget
            ref={captcha}
            challenge={import.meta.env.VITE_BACKEND_URL + 'contact/captcha'}
            configuration={captchaConfiguration}
            language='de'
          />
          {formState.errors.captcha && (
            <FormHelperText error>
              {formState.errors.captcha.message}
            </FormHelperText>
          )}
        </div>

        <Typography variant='body2'>
          {t('contactPrivacy')}{' '}
          <Link component={RouterLink} to='/datenschutz' color='inherit'>
            {t('privacy')}
          </Link>
        </Typography>

        {error && <Alert severity='error'>{t(error)}</Alert>}

        <Button
          variant='contained'
          color='primary'
          type='submit'
          disabled={formState.isSubmitting}
          sx={{ alignSelf: 'flex-end' }}>
          {t('send')}
        </Button>
      </Stack>
    </form>
  );
}
