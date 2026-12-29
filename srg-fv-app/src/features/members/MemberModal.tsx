import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import { HTMLInputTypeAttribute } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Button } from '../../shared/buttons/Button';
import { FormCheckbox } from '../../shared/FormCheckbox';
import { FormTexField } from '../../shared/FormTextField';
import {
  createMembershipSchema,
  MembershipData,
  MembershipInput,
  toMembershipData,
} from '../apply/membershipSchema';
import { hasMandateChanged, hasSignedDataChanged } from './mandate';
import { SignatureStatus } from './types';

type Props = Readonly<{
  title: string;
  // Left out for a new member
  member?: MembershipData;
  signatureStatus?: SignatureStatus;
  // The last save was rejected because the member has signed in the meantime
  hasSignedMeanwhile?: boolean;
  handleClose: () => void;
  // Resolves once the request is done, the entries are kept if it failed
  handleConfirm: (
    member: MembershipData,
    // True if the user was warned about it
    mayDeleteSignatures: boolean,
  ) => Promise<void>;
}>;

type TextFieldName = Exclude<keyof MembershipInput, 'isMemberNotAccountHolder'>;

export function MemberModal({
  title,
  member,
  signatureStatus = 'missing',
  hasSignedMeanwhile = false,
  handleClose,
  handleConfirm,
}: Props) {
  const { t } = useTranslation();

  const { register, control, handleSubmit, watch, formState } =
    useForm<MembershipInput>({
      defaultValues: {
        lastName: member?.lastName ?? '',
        firstName: member?.firstName ?? '',
        email: member?.email ?? '',
        dateOfBirth: member?.dateOfBirth ?? '',
        street: member?.street ?? '',
        zip: member?.zip ?? '',
        city: member?.city ?? '',
        isMemberNotAccountHolder: member?.isMemberNotAccountHolder ?? false,
        lastNameSepa: member?.lastNameSepa ?? '',
        firstNameSepa: member?.firstNameSepa ?? '',
        streetSepa: member?.streetSepa ?? '',
        zipSepa: member?.zipSepa ?? '',
        citySepa: member?.citySepa ?? '',
        bank: member?.bank ?? '',
        bic: member?.bic ?? '',
        iban: member?.iban ?? '',
        mandate: member?.mandate ?? '',
      },
      resolver: zodResolver(createMembershipSchema(t)),
    });

  const current = watch();
  const showSepa = current.isMemberNotAccountHolder;
  const losesSignatures =
    signatureStatus === 'signed' &&
    member !== undefined &&
    hasMandateChanged(member, current);
  const cancelsRequest =
    signatureStatus === 'requested' &&
    member !== undefined &&
    hasSignedDataChanged(member, current);

  // Otherwise the result of the save could close the modal of another member
  const close = () => {
    if (!formState.isSubmitting) handleClose();
  };

  const textField = (
    name: TextFieldName,
    size: 'half' | 'quarter' = 'half',
    type?: HTMLInputTypeAttribute,
  ) => (
    <Grid size={size === 'half' ? { xs: 12, md: 6 } : { xs: 6, md: 3 }}>
      <Controller
        name={name}
        control={control}
        render={({ fieldState }) => (
          <FormTexField
            {...register(name)}
            fieldName={name}
            fieldState={fieldState}
            type={type}
          />
        )}
      />
    </Grid>
  );

  return (
    <Dialog open onClose={close} fullWidth maxWidth='md'>
      <DialogTitle>{title}</DialogTitle>
      <form
        onSubmit={handleSubmit((data) =>
          handleConfirm(toMembershipData(data), losesSignatures),
        )}>
        <DialogContent>
          <Grid container spacing={2}>
            {textField('lastName')}
            {textField('firstName')}
            {textField('email')}
            {textField('dateOfBirth', 'half', 'date')}
            {textField('street')}
            {textField('zip', 'quarter')}
            {textField('city', 'quarter')}

            <Grid size={{ xs: 12 }}>
              <Controller
                name='isMemberNotAccountHolder'
                control={control}
                render={({ field, fieldState }) => (
                  <FormCheckbox
                    {...register(field.name)}
                    fieldName={field.name}
                    fieldState={fieldState}
                    checked={field.value}
                  />
                )}
              />
            </Grid>

            {showSepa && (
              <>
                {textField('lastNameSepa')}
                {textField('firstNameSepa')}
                {textField('streetSepa')}
                {textField('zipSepa', 'quarter')}
                {textField('citySepa', 'quarter')}
              </>
            )}

            {textField('bank')}
            {textField('bic')}
            {textField('iban')}
            {textField('mandate')}
          </Grid>

          {losesSignatures && (
            <Alert severity='warning' sx={{ marginTop: 2 }}>
              {hasSignedMeanwhile && <p>{t('signedMeanwhileWarning')}</p>}
              {t('signaturesDeletedWarning')}
            </Alert>
          )}
          {cancelsRequest && (
            <Alert severity='warning' sx={{ marginTop: 2 }}>
              {t('signatureRequestCancelledWarning')}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            variant='contained'
            color='secondary'
            disabled={formState.isSubmitting}
            onClick={close}>
            {t('close')}
          </Button>
          <Button
            type='submit'
            variant='contained'
            color='primary'
            disabled={formState.isSubmitting}>
            {t('save')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
