import { useTranslation } from 'react-i18next';
import { AddAppointmentOptions } from '@srg-fv/srg-fv-contract/addAppointmentOptions';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Stack from '@mui/material/Stack';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { TFunction } from 'i18next';
import * as z from 'zod';
import { Button } from '../../shared/buttons/Button';
import { FormTexField } from '../../shared/FormTextField';

type Props = Readonly<{
  open: boolean;
  handleClose: () => void;
  // Resolves to false if saving failed, the entries are kept then
  handleConfirm: (body: AddAppointmentOptions) => Promise<boolean>;
}>;

type AddAppointmentInput = z.infer<
  ReturnType<typeof createAddAppointmentSchema>
>;

// Same limit as on the server
const maxLength = 50;

function createAddAppointmentSchema(t: TFunction) {
  const requiredText = (feedback: string) =>
    z
      .string()
      .trim()
      .min(1, t(feedback))
      .max(maxLength, t('maxLengthFeedback', { max: maxLength }));

  return (
    z
      .object({
        date: z.string().min(1, t('dateFeedback')),
        time: z.string().min(1, t('timeFeedback')),
        appointmentName: requiredText('appointmentNameFeedback'),
        location: requiredText('locationFeedback'),
      })
      // Past appointments are not listed
      .refine(
        ({ date, time }) =>
          !date || !time || new Date(`${date} ${time}`) > new Date(),
        { error: t('futureFeedback'), path: ['date'] },
      )
  );
}

const defaultValues: AddAppointmentInput = {
  date: '',
  time: '',
  appointmentName: '',
  location: '',
};

export function AddAppointmentModal({
  open,
  handleClose,
  handleConfirm,
}: Props) {
  const { t } = useTranslation();

  const { register, control, handleSubmit, reset, formState } =
    useForm<AddAppointmentInput>({
      defaultValues: defaultValues,
      resolver: zodResolver(createAddAppointmentSchema(t)),
    });

  const onSubmit = async (data: AddAppointmentInput) => {
    const isSaved = await handleConfirm({
      timestamp: new Date(`${data.date} ${data.time}`)
        .toISOString()
        .slice(0, 19)
        .replace('T', ' '),
      name: data.appointmentName,
      location: data.location,
    });
    if (isSaved) reset(defaultValues);
  };

  const close = () => {
    handleClose();
    reset(defaultValues);
  };

  return (
    <>
      <Dialog open={open} onClose={close} fullWidth={true}>
        <DialogTitle>{t('addAppointment')}</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Stack direction='column' spacing={2}>
              <Controller
                name='date'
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
              <Controller
                name='time'
                control={control}
                render={(field) => (
                  <FormTexField
                    {...register(field.field.name)}
                    fieldName={field.field.name}
                    fieldState={field.fieldState}
                    type='time'
                  />
                )}
              />
              <Controller
                name='appointmentName'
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
                name='location'
                control={control}
                render={(field) => (
                  <FormTexField
                    {...register(field.field.name)}
                    fieldName={field.field.name}
                    fieldState={field.fieldState}
                  />
                )}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button variant='contained' color='secondary' onClick={close}>
              {t('close')}
            </Button>
            <Button
              type='submit'
              variant='contained'
              color='primary'
              disabled={formState.isSubmitting}>
              {t('add')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
